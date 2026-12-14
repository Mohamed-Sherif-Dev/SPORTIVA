CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_user_id UUID,
  p_items JSONB,
  p_shipping_name TEXT,
  p_shipping_phone TEXT,
  p_shipping_email TEXT,
  p_shipping_country TEXT,
  p_shipping_governorate TEXT,
  p_shipping_city TEXT,
  p_shipping_address TEXT,
  p_notes TEXT,
  p_coupon_code TEXT,
  p_payment_method public.payment_method,
  p_idempotency_key TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing_order RECORD;
  v_item RECORD;
  v_variant RECORD;
  v_subtotal NUMERIC(12, 2) := 0;
  v_discount NUMERIC(12, 2) := 0;
  v_shipping_fee NUMERIC(12, 2) := 0;
  v_total NUMERIC(12, 2) := 0;
  v_coupon RECORD;
  v_coupon_id UUID := NULL;
  v_normalized_coupon TEXT := NULL;
  v_order_id UUID;
  v_order_number TEXT;
  v_unit_price NUMERIC(12, 2);
  v_line_total NUMERIC(12, 2);
  v_available_qty INTEGER;
  v_variant_label TEXT;
BEGIN
  -- 1. Idempotency check to prevent duplicate submissions
  IF p_idempotency_key IS NOT NULL AND LENGTH(TRIM(p_idempotency_key)) > 0 THEN
    SELECT id, order_number, subtotal, discount_amount, shipping_fee, total_amount
    INTO v_existing_order
    FROM public.orders
    WHERE idempotency_key = p_idempotency_key;

    IF FOUND THEN
      RETURN jsonb_build_object(
        'order_id', v_existing_order.id,
        'order_number', v_existing_order.order_number,
        'subtotal', v_existing_order.subtotal,
        'discount_amount', v_existing_order.discount_amount,
        'shipping_fee', v_existing_order.shipping_fee,
        'total_amount', v_existing_order.total_amount,
        'idempotent_hit', TRUE
      );
    END IF;
  END IF;

  -- 2. Validate items payload
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one item.';
  END IF;

  -- 3. Lock inventory rows in deterministic order to avoid deadlocks and compute subtotal
  FOR v_item IN
    SELECT
      (elem ->> 'variant_id')::UUID AS variant_id,
      (elem ->> 'quantity')::INTEGER AS quantity
    FROM jsonb_array_elements(p_items) AS elem
    ORDER BY (elem ->> 'variant_id')::UUID
  LOOP
    IF v_item.quantity IS NULL OR v_item.quantity <= 0 THEN
      RAISE EXCEPTION 'Invalid quantity for variant %', v_item.variant_id;
    END IF;

    SELECT
      pv.id AS variant_id,
      pv.product_id,
      pv.sku,
      pv.size,
      pv.color_name_en,
      pv.price_override,
      pv.is_active AS variant_active,
      p.name_ar,
      p.name_en,
      p.base_price,
      p.discount_price,
      p.is_active AS product_active,
      inv.quantity AS stock_qty,
      inv.reserved_quantity
    INTO v_variant
    FROM public.product_variants pv
    JOIN public.products p ON p.id = pv.product_id
    JOIN public.inventory inv ON inv.variant_id = pv.id
    WHERE pv.id = v_item.variant_id
    FOR UPDATE OF inv;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product variant % not found.', v_item.variant_id;
    END IF;

    IF NOT v_variant.product_active OR NOT v_variant.variant_active THEN
      RAISE EXCEPTION 'Product % is currently unavailable.', v_variant.name_en;
    END IF;

    v_available_qty := v_variant.stock_qty - v_variant.reserved_quantity;
    IF v_available_qty < v_item.quantity THEN
      RAISE EXCEPTION 'Insufficient stock for SKU % (available: %, requested: %).',
        v_variant.sku, v_available_qty, v_item.quantity;
    END IF;

    v_unit_price := COALESCE(v_variant.price_override, v_variant.discount_price, v_variant.base_price);
    v_line_total := ROUND(v_unit_price * v_item.quantity, 2);
    v_subtotal := v_subtotal + v_line_total;
  END LOOP;

  -- 4. Validate and apply coupon if provided
  IF p_coupon_code IS NOT NULL AND LENGTH(TRIM(p_coupon_code)) > 0 THEN
    v_normalized_coupon := UPPER(TRIM(p_coupon_code));

    SELECT *
    INTO v_coupon
    FROM public.coupons
    WHERE code = v_normalized_coupon
    FOR UPDATE;

    IF NOT FOUND OR NOT v_coupon.is_active THEN
      RAISE EXCEPTION 'Invalid or inactive coupon code.';
    END IF;

    IF v_coupon.starts_at > NOW() THEN
      RAISE EXCEPTION 'Coupon is not active yet.';
    END IF;

    IF v_coupon.expires_at IS NOT NULL AND v_coupon.expires_at <= NOW() THEN
      RAISE EXCEPTION 'Coupon has expired.';
    END IF;

    IF v_coupon.usage_limit IS NOT NULL AND v_coupon.usage_count >= v_coupon.usage_limit THEN
      RAISE EXCEPTION 'Coupon usage limit reached.';
    END IF;

    IF v_subtotal < v_coupon.min_order_amount THEN
      RAISE EXCEPTION 'Order subtotal does not meet the minimum amount for this coupon.';
    END IF;

    v_coupon_id := v_coupon.id;

    IF v_coupon.discount_type = 'percentage' THEN
      v_discount := ROUND(v_subtotal * (v_coupon.discount_value / 100.0), 2);
      IF v_coupon.max_discount_amount IS NOT NULL AND v_discount > v_coupon.max_discount_amount THEN
        v_discount := v_coupon.max_discount_amount;
      END IF;
    ELSE
      v_discount := LEAST(v_coupon.discount_value, v_subtotal);
    END IF;
  END IF;

  -- 5. Server-side shipping fee calculation (Egypt rules; free over 2000 EGP)
  IF (v_subtotal - v_discount) >= 2000 THEN
    v_shipping_fee := 0;
  ELSIF LOWER(TRIM(p_shipping_governorate)) IN ('cairo', 'giza', 'القاهرة', 'الجيزة') THEN
    v_shipping_fee := 75;
  ELSE
    v_shipping_fee := 100;
  END IF;

  v_total := GREATEST(0, ROUND(v_subtotal - v_discount + v_shipping_fee, 2));

  -- 6. Generate order number and create order
  v_order_number := 'SPT-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(nextval('public.order_number_seq')::TEXT, 6, '0');

  INSERT INTO public.orders (
    order_number,
    user_id,
    status,
    currency,
    subtotal,
    discount_amount,
    shipping_fee,
    total_amount,
    coupon_id,
    coupon_code,
    shipping_name,
    shipping_phone,
    shipping_email,
    shipping_country,
    shipping_governorate,
    shipping_city,
    shipping_address,
    notes,
    idempotency_key
  )
  VALUES (
    v_order_number,
    p_user_id,
    'pending',
    'EGP',
    v_subtotal,
    v_discount,
    v_shipping_fee,
    v_total,
    v_coupon_id,
    v_normalized_coupon,
    TRIM(p_shipping_name),
    TRIM(p_shipping_phone),
    NULLIF(TRIM(COALESCE(p_shipping_email, '')), ''),
    COALESCE(NULLIF(TRIM(p_shipping_country), ''), 'EG'),
    TRIM(p_shipping_governorate),
    TRIM(p_shipping_city),
    TRIM(p_shipping_address),
    NULLIF(TRIM(COALESCE(p_notes, '')), ''),
    NULLIF(TRIM(COALESCE(p_idempotency_key, '')), '')
  )
  RETURNING id INTO v_order_id;

  -- 7. Insert order items and deduct inventory
  FOR v_item IN
    SELECT
      (elem ->> 'variant_id')::UUID AS variant_id,
      (elem ->> 'quantity')::INTEGER AS quantity
    FROM jsonb_array_elements(p_items) AS elem
  LOOP
    SELECT
      pv.id AS variant_id,
      pv.product_id,
      pv.sku,
      pv.size,
      pv.color_name_en,
      pv.price_override,
      p.name_ar,
      p.name_en,
      p.base_price,
      p.discount_price
    INTO v_variant
    FROM public.product_variants pv
    JOIN public.products p ON p.id = pv.product_id
    WHERE pv.id = v_item.variant_id;

    v_unit_price := COALESCE(v_variant.price_override, v_variant.discount_price, v_variant.base_price);
    v_line_total := ROUND(v_unit_price * v_item.quantity, 2);
    v_variant_label := TRIM(BOTH ' / ' FROM COALESCE(v_variant.size, '') || ' / ' || COALESCE(v_variant.color_name_en, ''));

    INSERT INTO public.order_items (
      order_id,
      product_id,
      variant_id,
      product_name_ar,
      product_name_en,
      variant_label,
      sku,
      unit_price,
      quantity,
      line_total
    )
    VALUES (
      v_order_id,
      v_variant.product_id,
      v_variant.variant_id,
      v_variant.name_ar,
      v_variant.name_en,
      NULLIF(v_variant_label, ''),
      v_variant.sku,
      v_unit_price,
      v_item.quantity,
      v_line_total
    );

    UPDATE public.inventory
    SET quantity = quantity - v_item.quantity
    WHERE variant_id = v_item.variant_id;

    UPDATE public.products
    SET popularity_score = popularity_score + v_item.quantity
    WHERE id = v_variant.product_id;
  END LOOP;

  -- 8. Record coupon redemption if used
  IF v_coupon_id IS NOT NULL THEN
    INSERT INTO public.coupon_redemptions (coupon_id, order_id, user_id, discount_applied)
    VALUES (v_coupon_id, v_order_id, p_user_id, v_discount);

    UPDATE public.coupons
    SET usage_count = usage_count + 1
    WHERE id = v_coupon_id;
  END IF;

  -- 9. Create initial payment record
  INSERT INTO public.payments (order_id, method, status, amount, currency)
  VALUES (v_order_id, p_payment_method, 'pending', v_total, 'EGP');

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'discount_amount', v_discount,
    'shipping_fee', v_shipping_fee,
    'total_amount', v_total,
    'idempotent_hit', FALSE
  );
END;
$$;