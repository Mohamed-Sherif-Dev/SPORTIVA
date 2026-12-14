import type { Locale } from "./config";

export interface Dictionary {
  brand: {
    name: string;
    tagline: string;
  };
  announcement: {
    freeShipping: string;
    codAvailable: string;
  };
  nav: {
    home: string;
    shop: string;
    categories: string;
    newArrivals: string;
    bestSellers: string;
    searchPlaceholder: string;
    cart: string;
    wishlist: string;
    account: string;
    admin: string;
    login: string;
    register: string;
    logout: string;
    menu: string;
    close: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    stat1Label: string;
    stat1Value: string;
    stat2Label: string;
    stat2Value: string;
    stat3Label: string;
    stat3Value: string;
  };
  home: {
    featuredCategories: string;
    featuredCategoriesSub: string;
    bestSellers: string;
    bestSellersSub: string;
    newArrivals: string;
    newArrivalsSub: string;
    viewAll: string;
    promoEyebrow: string;
    promoTitle: string;
    promoSubtitle: string;
    promoCta: string;
    whyTitle: string;
    why1Title: string;
    why1Desc: string;
    why2Title: string;
    why2Desc: string;
    why3Title: string;
    why3Desc: string;
    why4Title: string;
    why4Desc: string;
    newsletterTitle: string;
    newsletterSub: string;
    newsletterPlaceholder: string;
    newsletterCta: string;
    newsletterSuccess: string;
  };
  shop: {
    title: string;
    subtitle: string;
    filters: string;
    clearFilters: string;
    category: string;
    brand: string;
    priceRange: string;
    minPrice: string;
    maxPrice: string;
    size: string;
    color: string;
    inStockOnly: string;
    sortBy: string;
    sortNewest: string;
    sortPopular: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    noProductsTitle: string;
    noProductsSub: string;
    resultsCount: string;
  };
  product: {
    addToCart: string;
    addedToCart: string;
    addToWishlist: string;
    removeFromWishlist: string;
    outOfStock: string;
    inStock: string;
    lowStock: string;
    selectSize: string;
    selectColor: string;
    quantity: string;
    description: string;
    specifications: string;
    reviews: string;
    relatedProducts: string;
    saleBadge: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptySub: string;
    continueShopping: string;
    subtotal: string;
    discount: string;
    shipping: string;
    shippingFree: string;
    shippingCalculated: string;
    total: string;
    checkout: string;
    remove: string;
    couponPlaceholder: string;
    applyCoupon: string;
  };
  checkout: {
    title: string;
    shippingDetails: string;
    fullName: string;
    phone: string;
    emailOptional: string;
    governorate: string;
    city: string;
    address: string;
    notes: string;
    paymentMethod: string;
    codTitle: string;
    codDesc: string;
    onlineSoon: string;
    placeOrder: string;
    placingOrder: string;
    orderSummary: string;
    successTitle: string;
    successSub: string;
    orderNumber: string;
  };
  auth: {
    loginTitle: string;
    loginSub: string;
    registerTitle: string;
    registerSub: string;
    forgotTitle: string;
    forgotSub: string;
    email: string;
    password: string;
    fullName: string;
    submitLogin: string;
    submitRegister: string;
    submitForgot: string;
    noAccount: string;
    haveAccount: string;
    forgotPassword: string;
  };
  footer: {
    about: string;
    shopLinks: string;
    supportLinks: string;
    legalLinks: string;
    contactUs: string;
    shippingPolicy: string;
    returnPolicy: string;
    privacyPolicy: string;
    terms: string;
    rights: string;
  };
  common: {
    loading: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    back: string;
    errorGeneric: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  ar: {
    brand: {
      name: "SPORTIVA",
      tagline: "أداء رياضي بلا حدود",
    },
    announcement: {
      freeShipping: "شحن مجاني للطلبات فوق 2000 ج.م في جميع أنحاء مصر",
      codAvailable: "الدفع عند الاستلام متاح لجميع المحافظات",
    },
    nav: {
      home: "الرئيسية",
      shop: "المتجر",
      categories: "التصنيفات",
      newArrivals: "وصل حديثاً",
      bestSellers: "الأكثر مبيعاً",
      searchPlaceholder: "ابحث عن ملابس، أحذية، معدات...",
      cart: "السلة",
      wishlist: "المفضلة",
      account: "حسابي",
      admin: "لوحة الإدارة",
      login: "تسجيل الدخول",
      register: "حساب جديد",
      logout: "تسجيل الخروج",
      menu: "القائمة",
      close: "إغلاق",
    },
    hero: {
      eyebrow: "مجموعة الأداء العالي 2026",
      title: "صُمم للقوة. مهيأ لكل تمرين.",
      subtitle:
        "اكتشف أحدث الملابس الرياضية، أحذية الجري الاحترافية، ومعدات الجيم المصممة لتمنحك أقصى ثبات وراحة في كل حركة.",
      primaryCta: "تسوق الآن",
      secondaryCta: "اكتشف مجموعتنا",
      stat1Label: "منتج رياضي أصلي",
      stat1Value: "+250",
      stat2Label: "توصيل سريع لمحافظات مصر",
      stat2Value: "27 محافظة",
      stat3Label: "ضمان جودة واستبدال",
      stat3Value: "14 يوم",
    },
    home: {
      featuredCategories: "تصفح حسب الفئة",
      featuredCategoriesSub: "كل ما تحتاجه لتمرينك اليومي في مكان واحد",
      bestSellers: "الأكثر مبيعاً",
      bestSellersSub: "المنتجات المفضلة لدى الرياضيين في مصر",
      newArrivals: "وصل حديثاً",
      newArrivalsSub: "أحدث الإصدارات الرياضية هذا الموسم",
      viewAll: "عرض الكل",
      promoEyebrow: "عرض خاص لفترة محدودة",
      promoTitle: "ارتقِ بتمرينك المنزلي مع باقة معدات الجيم الاحترافية",
      promoSubtitle:
        "أوزان، أحبال مقاومة، ومستلزمات تمرين عالية التحمل بضمان حقيقي وشحن سريع.",
      promoCta: "استكشف معدات الجيم",
      whyTitle: "لماذا تختار SPORTIVA؟",
      why1Title: "خامات أداء احترافية",
      why1Desc: "أقمشة تسمح بالتهوية ومعدات مصممة لأقصى درجات التحمل.",
      why2Title: "دفع آمن عند الاستلام",
      why2Desc: "ادفع نقداً عند استلام طلبك وفحصه في جميع المحافظات.",
      why3Title: "شحن سريع داخل مصر",
      why3Desc: "توصيل خلال 2 إلى 4 أيام عمل للقاهرة والجيزة وباقي المحافظات.",
      why4Title: "استبدال مرن خلال 14 يوم",
      why4Desc: "تغيير المقاس أو استبدال المنتج بسهولة تامة.",
      newsletterTitle: "انضم إلى مجتمع SPORTIVA",
      newsletterSub: "احصل على أحدث العروض الحصرية وإصدارات المنتجات أولاً بأول.",
      newsletterPlaceholder: "أدخل بريدك الإلكتروني",
      newsletterCta: "اشترك الآن",
      newsletterSuccess: "تم اشتراكك في النشرة البريدية بنجاح!",
    },
    shop: {
      title: "جميع المنتجات",
      subtitle: "تصفح التشكيلة الكاملة من الملابس والأحذية والمعدات الرياضية",
      filters: "تصفية النتائج",
      clearFilters: "مسح الكل",
      category: "الفئة",
      brand: "العلامة التجارية",
      priceRange: "نطاق السعر",
      minPrice: "الحد الأدنى",
      maxPrice: "الحد الأقصى",
      size: "المقاس",
      color: "اللون",
      inStockOnly: "المتوفر فقط",
      sortBy: "ترتيب حسب",
      sortNewest: "الأحدث",
      sortPopular: "الأكثر شعبية",
      sortPriceAsc: "السعر: من الأقل للأعلى",
      sortPriceDesc: "السعر: من الأعلى للأقل",
      noProductsTitle: "لا توجد منتجات مطابقة لبحثك",
      noProductsSub: "جرّب تعديل الفلاتر أو مسحها لعرض جميع المنتجات المتاحة.",
      resultsCount: "منتج",
    },
    product: {
      addToCart: "أضف إلى السلة",
      addedToCart: "تمت الإضافة إلى السلة",
      addToWishlist: "أضف إلى المفضلة",
      removeFromWishlist: "إزالة من المفضلة",
      outOfStock: "نفد المخزون",
      inStock: "متوفر في المخزون",
      lowStock: "كمية محدودة متبقية",
      selectSize: "اختر المقاس",
      selectColor: "اختر اللون",
      quantity: "الكمية",
      description: "وصف المنتج",
      specifications: "المواصفات",
      reviews: "تقييمات العملاء",
      relatedProducts: "منتجات ذات صلة",
      saleBadge: "خصم",
    },
    cart: {
      title: "سلة التسوق",
      emptyTitle: "سلة التسوق فارغة",
      emptySub: "أضف منتجاتك الرياضية المفضلة لتبدأ رحلتك.",
      continueShopping: "تصفح المتجر",
      subtotal: "المجموع الفرعي",
      discount: "الخصم",
      shipping: "الشحن",
      shippingFree: "مجاني",
      shippingCalculated: "يُحسب عند الدفع",
      total: "الإجمالي",
      checkout: "إتمام الطلب",
      remove: "حذف",
      couponPlaceholder: "كود الخصم",
      applyCoupon: "تطبيق",
    },
    checkout: {
      title: "إتمام الطلب",
      shippingDetails: "بيانات الشحن والتوصيل",
      fullName: "الاسم الكامل",
      phone: "رقم الهاتف المصري",
      emailOptional: "البريد الإلكتروني (اختياري)",
      governorate: "المحافظة",
      city: "المدينة / المنطقة",
      address: "العنوان التفصيلي",
      notes: "ملاحظات إضافية للطلب",
      paymentMethod: "طريقة الدفع",
      codTitle: "الدفع عند الاستلام (COD)",
      codDesc: "ادفع نقداً لمندوب التوصيل عند استلام طلبك.",
      onlineSoon: "الدفع الإلكتروني بالبطاقة (قريباً)",
      placeOrder: "تأكيد الطلب",
      placingOrder: "جاري تأكيد الطلب...",
      orderSummary: "ملخص الطلب",
      successTitle: "تم استلام طلبك بنجاح!",
      successSub: "شكراً لتسوقك من SPORTIVA. سنقوم بتجهيز طلبك والتواصل معك قريباً.",
      orderNumber: "رقم الطلب",
    },
    auth: {
      loginTitle: "تسجيل الدخول",
      loginSub: "ادخل إلى حسابك لمتابعة طلباتك والمفضلة",
      registerTitle: "إنشاء حساب جديد",
      registerSub: "انضم إلى SPORTIVA واحصل على تجربة تسوق أسرع",
      forgotTitle: "استعادة كلمة المرور",
      forgotSub: "أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة التعيين",
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      fullName: "الاسم الكامل",
      submitLogin: "دخول",
      submitRegister: "إنشاء الحساب",
      submitForgot: "إرسال رابط الاستعادة",
      noAccount: "ليس لديك حساب؟",
      haveAccount: "لديك حساب بالفعل؟",
      forgotPassword: "نسيت كلمة المرور؟",
    },
    footer: {
      about:
        "وجهتك الأولى للملابس الرياضية، الأحذية، معدات الجيم، والمكملات الغذائية الأصلية في مصر.",
      shopLinks: "التسوق",
      supportLinks: "خدمة العملاء",
      legalLinks: "السياسات",
      contactUs: "تواصل معنا",
      shippingPolicy: "سياسة الشحن",
      returnPolicy: "سياسة الاستبدال والاسترجاع",
      privacyPolicy: "سياسة الخصوصية",
      terms: "الشروط والأحكام",
      rights: "جميع الحقوق محفوظة لـ SPORTIVA",
    },
    common: {
      loading: "جاري التحميل...",
      save: "حفظ",
      cancel: "إلغاء",
      delete: "حذف",
      edit: "تعديل",
      back: "رجوع",
      errorGeneric: "حدث خطأ غير متوقع، يرجى المحاولة مرة أخرى.",
    },
  },
  en: {
    brand: {
      name: "SPORTIVA",
      tagline: "Unstoppable Athletic Performance",
    },
    announcement: {
      freeShipping: "Free shipping on orders over 2,000 EGP across Egypt",
      codAvailable: "Cash on Delivery available for all governorates",
    },
    nav: {
      home: "Home",
      shop: "Shop",
      categories: "Categories",
      newArrivals: "New Arrivals",
      bestSellers: "Best Sellers",
      searchPlaceholder: "Search sportswear, shoes, gear...",
      cart: "Cart",
      wishlist: "Wishlist",
      account: "Account",
      admin: "Admin",
      login: "Sign In",
      register: "Sign Up",
      logout: "Sign Out",
      menu: "Menu",
      close: "Close",
    },
    hero: {
      eyebrow: "2026 PERFORMANCE COLLECTION",
      title: "Engineered for Power. Built for Every Rep.",
      subtitle:
        "Discover high-performance sportswear, precision running footwear, and heavy-duty gym equipment crafted for athletes and everyday movers.",
      primaryCta: "Shop Now",
      secondaryCta: "Explore Collection",
      stat1Label: "Authentic Gear",
      stat1Value: "250+",
      stat2Label: "Nationwide Delivery",
      stat2Value: "27 Governorates",
      stat3Label: "Easy Exchange",
      stat3Value: "14 Days",
    },
    home: {
      featuredCategories: "Shop by Category",
      featuredCategoriesSub: "Everything your training routine demands",
      bestSellers: "Best Sellers",
      bestSellersSub: "Top-rated gear trusted by athletes across Egypt",
      newArrivals: "New Arrivals",
      newArrivalsSub: "Fresh drops engineered for this season",
      viewAll: "View All",
      promoEyebrow: "LIMITED SEASONAL DROP",
      promoTitle: "Upgrade Your Home Gym with Pro-Grade Equipment",
      promoSubtitle:
        "Durable weights, resistance gear, and training essentials backed by real warranty and fast delivery.",
      promoCta: "Explore Gym Equipment",
      whyTitle: "Why Choose SPORTIVA?",
      why1Title: "Pro Performance Materials",
      why1Desc: "Breathable fabrics and durable gear tested for intense sessions.",
      why2Title: "Cash on Delivery",
      why2Desc: "Pay in cash upon delivery across all Egyptian governorates.",
      why3Title: "Fast Egypt Shipping",
      why3Desc: "Reliable 2–4 business day delivery to Cairo, Giza, and nationwide.",
      why4Title: "14-Day Easy Exchange",
      why4Desc: "Hassle-free size exchanges and customer-first support.",
      newsletterTitle: "Join the SPORTIVA Club",
      newsletterSub: "Get early access to new drops, restocks, and exclusive offers.",
      newsletterPlaceholder: "Enter your email address",
      newsletterCta: "Subscribe",
      newsletterSuccess: "You are subscribed to the SPORTIVA newsletter!",
    },
    shop: {
      title: "All Products",
      subtitle: "Explore our complete lineup of sportswear, footwear, and gear",
      filters: "Filters",
      clearFilters: "Clear All",
      category: "Category",
      brand: "Brand",
      priceRange: "Price Range",
      minPrice: "Min",
      maxPrice: "Max",
      size: "Size",
      color: "Color",
      inStockOnly: "In Stock Only",
      sortBy: "Sort By",
      sortNewest: "Newest",
      sortPopular: "Popularity",
      sortPriceAsc: "Price: Low to High",
      sortPriceDesc: "Price: High to Low",
      noProductsTitle: "No products match your filters",
      noProductsSub: "Try adjusting or clearing your filters to view all available items.",
      resultsCount: "products",
    },
    product: {
      addToCart: "Add to Cart",
      addedToCart: "Added to Cart",
      addToWishlist: "Add to Wishlist",
      removeFromWishlist: "Remove from Wishlist",
      outOfStock: "Out of Stock",
      inStock: "In Stock",
      lowStock: "Low Stock Left",
      selectSize: "Select Size",
      selectColor: "Select Color",
      quantity: "Quantity",
      description: "Description",
      specifications: "Specifications",
      reviews: "Customer Reviews",
      relatedProducts: "Related Products",
      saleBadge: "SALE",
    },
    cart: {
      title: "Shopping Cart",
      emptyTitle: "Your cart is empty",
      emptySub: "Add your favorite athletic gear to get started.",
      continueShopping: "Continue Shopping",
      subtotal: "Subtotal",
      discount: "Discount",
      shipping: "Shipping",
      shippingFree: "Free",
      shippingCalculated: "Calculated at checkout",
      total: "Total",
      checkout: "Proceed to Checkout",
      remove: "Remove",
      couponPlaceholder: "Coupon code",
      applyCoupon: "Apply",
    },
    checkout: {
      title: "Checkout",
      shippingDetails: "Shipping Details",
      fullName: "Full Name",
      phone: "Egyptian Phone Number",
      emailOptional: "Email (Optional)",
      governorate: "Governorate",
      city: "City / Area",
      address: "Detailed Street Address",
      notes: "Order Notes (Optional)",
      paymentMethod: "Payment Method",
      codTitle: "Cash on Delivery (COD)",
      codDesc: "Pay in cash when your order arrives at your doorstep.",
      onlineSoon: "Online Card Payment (Coming Soon)",
      placeOrder: "Place Order",
      placingOrder: "Placing Order...",
      orderSummary: "Order Summary",
      successTitle: "Order Confirmed!",
      successSub: "Thank you for shopping with SPORTIVA. We are preparing your order.",
      orderNumber: "Order Number",
    },
    auth: {
      loginTitle: "Sign In",
      loginSub: "Access your account, orders, and saved wishlist",
      registerTitle: "Create Account",
      registerSub: "Join SPORTIVA for faster checkout and order tracking",
      forgotTitle: "Reset Password",
      forgotSub: "Enter your email and we will send you a reset link",
      email: "Email Address",
      password: "Password",
      fullName: "Full Name",
      submitLogin: "Sign In",
      submitRegister: "Create Account",
      submitForgot: "Send Reset Link",
      noAccount: "Don't have an account?",
      haveAccount: "Already have an account?",
      forgotPassword: "Forgot password?",
    },
    footer: {
      about:
        "Your premier destination for authentic sportswear, athletic footwear, gym equipment, and sports nutrition in Egypt.",
      shopLinks: "Shop",
      supportLinks: "Support",
      legalLinks: "Legal",
      contactUs: "Contact Us",
      shippingPolicy: "Shipping Policy",
      returnPolicy: "Returns & Exchanges",
      privacyPolicy: "Privacy Policy",
      terms: "Terms of Service",
      rights: "All rights reserved to SPORTIVA",
    },
    common: {
      loading: "Loading...",
      save: "Save",
      cancel: "Cancel",
      delete: "Delete",
      edit: "Edit",
      back: "Back",
      errorGeneric: "Something went wrong. Please try again.",
    },
  },
};