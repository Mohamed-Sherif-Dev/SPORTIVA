-- 1. Seed Categories (5 main categories)
INSERT INTO public.categories (slug, name_ar, name_en, description_ar, description_en, display_order, is_active)
VALUES
  ('sportswear', 'الملابس الرياضية', 'Sportswear', 'ملابس تمرين وجري بخامات عالية التهوية', 'Breathable performance apparel for training and running', 1, TRUE),
  ('athletic-shoes', 'الأحذية الرياضية', 'Athletic Shoes', 'أحذية جري وتدريب بثبات وامتصاص صدمات عالٍ', 'Running and training footwear with responsive cushioning', 2, TRUE),
  ('gym-equipment', 'معدات الجيم', 'Gym Equipment', 'أوزان، دامبلز، ومستلزمات التمرين المنزلي', 'Dumbbells, kettlebells, and home gym essentials', 3, TRUE),
  ('sports-accessories', 'الإكسسوارات الرياضية', 'Sports Accessories', 'حقائب، زجاجات مياه، وقفازات تدريب', 'Gym bags, bottles, wraps, and training gloves', 4, TRUE),
  ('sports-nutrition', 'المكملات الرياضية', 'Sports Nutrition', 'واي بروتين، كرياتين، ومشروبات الطاقة', 'Whey protein, creatine, and clean performance fuel', 5, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- 2. Seed Brands
INSERT INTO public.brands (slug, name, is_active)
VALUES
  ('sportiva-pro', 'SPORTIVA Pro', TRUE),
  ('apex-fit', 'Apex Fit', TRUE),
  ('ironcore', 'IronCore', TRUE),
  ('nitrofuel', 'NitroFuel', TRUE)
ON CONFLICT (slug) DO NOTHING;

-- 3. Seed Products, Variants, and Inventory
DO $$
DECLARE
  v_cat_wear UUID := (SELECT id FROM public.categories WHERE slug = 'sportswear');
  v_cat_shoes UUID := (SELECT id FROM public.categories WHERE slug = 'athletic-shoes');
  v_cat_gym UUID := (SELECT id FROM public.categories WHERE slug = 'gym-equipment');
  v_cat_acc UUID := (SELECT id FROM public.categories WHERE slug = 'sports-accessories');
  v_cat_nut UUID := (SELECT id FROM public.categories WHERE slug = 'sports-nutrition');

  v_brand_sportiva UUID := (SELECT id FROM public.brands WHERE slug = 'sportiva-pro');
  v_brand_apex UUID := (SELECT id FROM public.brands WHERE slug = 'apex-fit');
  v_brand_iron UUID := (SELECT id FROM public.brands WHERE slug = 'ironcore');
  v_brand_nitro UUID := (SELECT id FROM public.brands WHERE slug = 'nitrofuel');

  v_prod_id UUID;
  v_var_id UUID;
BEGIN
  -- Product 1: Sportswear Tee
  INSERT INTO public.products (category_id, brand_id, slug, name_ar, name_en, short_description_ar, short_description_en, description_ar, description_en, specifications, base_price, discount_price, is_featured, popularity_score)
  VALUES (
    v_cat_wear, v_brand_sportiva, 'aero-dry-training-tee',
    'تيشيرت تمرين Aero-Dry', 'Aero-Dry Training Tee',
    'تيشيرت رياضي خفيف الوزن سريع الجفاف', 'Lightweight moisture-wicking training tee',
    'مصمم بتقنية التهوية السريعة للحفاظ على جفاف الجسم أثناء التمارين المكثفة.',
    'Engineered with quick-dry mesh panels to keep you cool during high-intensity sessions.',
    '{"Material": "92% Polyester, 8% Elastane", "Fit": "Athletic Slim"}'::jsonb,
    750, 599, TRUE, 120
  )
  ON CONFLICT (slug) DO NOTHING
  RETURNING id INTO v_prod_id;

  IF v_prod_id IS NOT NULL THEN
    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'SPT-TEE-BLK-M', 'M', 'أسود', 'Black', '#0F1115') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 25);

    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'SPT-TEE-BLK-L', 'L', 'أسود', 'Black', '#0F1115') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 18);

    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'SPT-TEE-LIM-L', 'L', 'ليموني', 'Electric Lime', '#B8F200') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 4);
  END IF;

  -- Product 2: Compression Shorts
  INSERT INTO public.products (category_id, brand_id, slug, name_ar, name_en, short_description_ar, short_description_en, description_ar, description_en, specifications, base_price, discount_price, is_featured, popularity_score)
  VALUES (
    v_cat_wear, v_brand_apex, 'pro-flex-training-shorts',
    'شورت تمرين Pro-Flex', 'Pro-Flex Training Shorts',
    'شورت مرن بجيوب بسحاب للتمارين والجري', '4-way stretch training shorts with zip pockets',
    'حرية حركة كاملة مع خياطة متينة وجيوب جانبية آمنة للهاتف والمفاتيح.',
    'Full range of motion with reinforced seams and secure zippered side pockets.',
    '{"Material": "88% Nylon, 12% Spandex", "Inseam": "7 inch"}'::jsonb,
    890, NULL, TRUE, 95
  )
  ON CONFLICT (slug) DO NOTHING
  RETURNING id INTO v_prod_id;

  IF v_prod_id IS NOT NULL THEN
    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'APX-SHRT-GRY-M', 'M', 'رمادي داكن', 'Charcoal', '#2D3139') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 15);

    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'APX-SHRT-GRY-XL', 'XL', 'رمادي داكن', 'Charcoal', '#2D3139') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 10);
  END IF;

  -- Product 3: Running Shoes
  INSERT INTO public.products (category_id, brand_id, slug, name_ar, name_en, short_description_ar, short_description_en, description_ar, description_en, specifications, base_price, discount_price, is_featured, popularity_score)
  VALUES (
    v_cat_shoes, v_brand_sportiva, 'velocity-knit-runner',
    'حذاء جري Velocity Knit', 'Velocity Knit Runner',
    'حذاء جري خفيف بنعل ممتص للصدمات', 'Responsive cushioned running shoe',
    'نعل وسط مزدوج الكثافة مع جزء علوي شبكي يمنحك ثباتاً وراحة لمسافات طويلة.',
    'Dual-density midsole foam paired with a breathable engineered knit upper.',
    '{"Drop": "8mm", "Weight": "245g", "Surface": "Road & Treadmill"}'::jsonb,
    3200, 2750, TRUE, 180
  )
  ON CONFLICT (slug) DO NOTHING
  RETURNING id INTO v_prod_id;

  IF v_prod_id IS NOT NULL THEN
    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'SPT-SHOE-WHT-42', '42', 'أبيض / ليموني', 'White / Lime', '#F4F5F7') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 12);

    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'SPT-SHOE-WHT-43', '43', 'أبيض / ليموني', 'White / Lime', '#F4F5F7') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 9);

    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'SPT-SHOE-BLK-44', '44', 'أسود', 'Black', '#0F1115') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 6);
  END IF;

  -- Product 4: Cross-Training Shoes
  INSERT INTO public.products (category_id, brand_id, slug, name_ar, name_en, short_description_ar, short_description_en, description_ar, description_en, specifications, base_price, discount_price, is_featured, popularity_score)
  VALUES (
    v_cat_shoes, v_brand_apex, 'titan-metcon-trainer',
    'حذاء تدريب Titan Metcon', 'Titan Metcon Trainer',
    'ثبات مثالي لتمارين رفع الأثقال والـ HIIT', 'Flat-heel stability for lifting and HIIT',
    'كعب عريض ومسطح يمنحك توازناً ممتازاً أثناء السكوات والتمارين المتفجرة.',
    'Wide flat heel platform built for heavy lifts and lateral agility drills.',
    '{"Outsole": "High-traction Rubber", "Support": "Heel Clip"}'::jsonb,
    3600, NULL, FALSE, 85
  )
  ON CONFLICT (slug) DO NOTHING
  RETURNING id INTO v_prod_id;

  IF v_prod_id IS NOT NULL THEN
    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'APX-MET-BLK-42', '42', 'أسود', 'Black', '#0F1115') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 8);
  END IF;

  -- Product 5: Hex Dumbbell Pair
  INSERT INTO public.products (category_id, brand_id, slug, name_ar, name_en, short_description_ar, short_description_en, description_ar, description_en, specifications, base_price, discount_price, is_featured, popularity_score)
  VALUES (
    v_cat_gym, v_brand_iron, 'rubber-hex-dumbbell-pair',
    'زوج دامبلز سداسي مطاطي', 'Rubber Hex Dumbbell Pair',
    'دامبلز سداسي مغلف بالمطاط لحماية الأرضية', 'Floor-safe rubber coated hex dumbbells',
    'تصميم سداسي يمنع التدحرج مع مقبض فولاذي مخرش لقبضة محكمة.',
    'Anti-roll hexagonal heads with knurled chrome steel handles.',
    '{"Coating": "Virgin Rubber", "Handle": "Chrome Steel"}'::jsonb,
    1850, 1650, TRUE, 150
  )
  ON CONFLICT (slug) DO NOTHING
  RETURNING id INTO v_prod_id;

  IF v_prod_id IS NOT NULL THEN
    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex, price_override)
    VALUES (v_prod_id, 'IRN-HEX-10KG', '10kg Pair', 'أسود', 'Black', '#0F1115', 1650) RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 14);

    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex, price_override)
    VALUES (v_prod_id, 'IRN-HEX-15KG', '15kg Pair', 'أسود', 'Black', '#0F1115', 2350) RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 7);
  END IF;

  -- Product 6: Resistance Bands Set
  INSERT INTO public.products (category_id, brand_id, slug, name_ar, name_en, short_description_ar, short_description_en, description_ar, description_en, specifications, base_price, discount_price, is_featured, popularity_score)
  VALUES (
    v_cat_gym, v_brand_iron, 'pro-resistance-bands-kit',
    'طقم أحبال مقاومة احترافي', 'Pro Resistance Bands Kit',
    '5 مستويات مقاومة مع مقابض ومثبت باب', '5-level latex bands with handles and door anchor',
    'مثالي للتمارين المنزلية والإحماء وتقوية جميع عضلات الجسم.',
    'Complete home resistance kit for strength training, mobility, and warm-ups.',
    '{"Levels": "5 Bands (10-50 lbs)", "Material": "Natural Latex"}'::jsonb,
    680, 540, FALSE, 110
  )
  ON CONFLICT (slug) DO NOTHING
  RETURNING id INTO v_prod_id;

  IF v_prod_id IS NOT NULL THEN
    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'IRN-BAND-KIT', 'One Size', 'متعدد الألوان', 'Multi', '#B8F200') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 30);
  END IF;

  -- Product 7: Gym Duffel Bag
  INSERT INTO public.products (category_id, brand_id, slug, name_ar, name_en, short_description_ar, short_description_en, description_ar, description_en, specifications, base_price, discount_price, is_featured, popularity_score)
  VALUES (
    v_cat_acc, v_brand_sportiva, 'endurance-gym-duffel-40l',
    'حقيبة جيم Endurance 40 لتر', 'Endurance 40L Gym Duffel',
    'حقيبة رياضية مقاومة للماء مع جيب منفصل للأحذية', 'Water-resistant duffel with ventilated shoe compartment',
    'مساحة واسعة 40 لتر مع حزام كتف مبطن وقسم مخصص للأحذية والملابس المبللة.',
    'Spacious 40L capacity featuring a ventilated shoe tunnel and padded shoulder strap.',
    '{"Capacity": "40L", "Fabric": "600D Water-Resistant Polyester"}'::jsonb,
    1250, 990, TRUE, 105
  )
  ON CONFLICT (slug) DO NOTHING
  RETURNING id INTO v_prod_id;

  IF v_prod_id IS NOT NULL THEN
    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'SPT-BAG-BLK', '40L', 'أسود', 'Black', '#0F1115') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 20);
  END IF;

  -- Product 8: Lifting Gloves
  INSERT INTO public.products (category_id, brand_id, slug, name_ar, name_en, short_description_ar, short_description_en, description_ar, description_en, specifications, base_price, discount_price, is_featured, popularity_score)
  VALUES (
    v_cat_acc, v_brand_iron, 'grip-max-lifting-gloves',
    'قفازات رفع أثقال Grip Max', 'Grip Max Lifting Gloves',
    'قفازات مبطنة مع دعامة للمعصم', 'Padded palm training gloves with wrist wrap',
    'تحمي راحة اليد من الاحتكاك وتوفر ثباتاً إضافياً للمعصم أثناء الأوزان الثقيلة.',
    'Reinforced leather-textured palm with integrated wrist support strap.',
    '{"Padding": "High-density Foam", "Closure": "Hook & Loop"}'::jsonb,
    420, NULL, FALSE, 75
  )
  ON CONFLICT (slug) DO NOTHING
  RETURNING id INTO v_prod_id;

  IF v_prod_id IS NOT NULL THEN
    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'IRN-GLV-M', 'M', 'أسود', 'Black', '#0F1115') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 16);

    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'IRN-GLV-L', 'L', 'أسود', 'Black', '#0F1115') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 12);
  END IF;

  -- Product 9: Whey Protein
  INSERT INTO public.products (category_id, brand_id, slug, name_ar, name_en, short_description_ar, short_description_en, description_ar, description_en, specifications, base_price, discount_price, is_featured, popularity_score)
  VALUES (
    v_cat_nut, v_brand_nitro, 'gold-whey-isolate-2kg',
    'واي بروتين أيزوليت 2 كجم', 'Gold Whey Isolate 2kg',
    '27 جم بروتين صافي لكل سكوب سريع الامتصاص', '27g pure protein per scoop, fast absorption',
    'بروتين مصل اللبن المعزول نقي بنسبة عالية لدعم الاستشفاء وبناء العضلات.',
    'Ultra-filtered whey protein isolate delivering 27g protein and 5.5g BCAAs per serving.',
    '{"Servings": "66", "Protein": "27g / scoop", "Flavor": "Double Chocolate"}'::jsonb,
    3850, 3490, TRUE, 165
  )
  ON CONFLICT (slug) DO NOTHING
  RETURNING id INTO v_prod_id;

  IF v_prod_id IS NOT NULL THEN
    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'NTR-WHEY-2KG-CHC', '2kg', 'شوكولاتة', 'Chocolate', '#4E342E') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 11);
  END IF;

  -- Product 10: Creatine Monohydrate
  INSERT INTO public.products (category_id, brand_id, slug, name_ar, name_en, short_description_ar, short_description_en, description_ar, description_en, specifications, base_price, discount_price, is_featured, popularity_score)
  VALUES (
    v_cat_nut, v_brand_nitro, 'micronized-creatine-300g',
    'كرياتين مونوهيدرات ميكرونايزد 300 جم', 'Micronized Creatine 300g',
    'كرياتين نقي 100% لزيادة القوة والأداء', '100% pure micronized creatine monohydrate',
    'يدعم إنتاج الطاقة السريعة ATP لزيادة الأوزان والأداء في التمارين عالية الشدة.',
    'Supports ATP regeneration, strength output, and muscular endurance.',
    '{"Servings": "60", "Dose": "5g pure creatine", "Flavor": "Unflavored"}'::jsonb,
    1150, NULL, FALSE, 140
  )
  ON CONFLICT (slug) DO NOTHING
  RETURNING id INTO v_prod_id;

  IF v_prod_id IS NOT NULL THEN
    INSERT INTO public.product_variants (product_id, sku, size, color_name_ar, color_name_en, color_hex)
    VALUES (v_prod_id, 'NTR-CRE-300G', '300g', 'بدون نكهة', 'Unflavored', '#E5E7EB') RETURNING id INTO v_var_id;
    INSERT INTO public.inventory (variant_id, quantity) VALUES (v_var_id, 22);
  END IF;
END $$;