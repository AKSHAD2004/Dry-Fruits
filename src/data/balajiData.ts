export type Language = 'en' | 'hi' | 'fr';

export type ProductCategory = 'all' | 'green-golden' | 'brown-black' | 'mix';

export type PolicyKey = 'shipping' | 'privacy' | 'returns' | 'terms';

export interface ProductItem {
  id: string;
  category: Exclude<ProductCategory, 'all'>;
  name: Record<Language, string>;
  badge: Record<Language, string>;
  isHighlightedBadge?: boolean;
  description: Record<Language, string>;
  packSpec: Record<Language, string>;
  imageUrl: string;
  imageAlt: string;
  origin: string;
  shelfLife: string;
  moisture: string;
  packOptions: string[];
  gradeNotes: string;
}

export interface HeroSlide {
  badge: string;
  title: string;
  subtitle: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  quote: string;
}

export interface GalleryItem {
  id: string;
  label: Record<Language, string>;
  detail: Record<Language, string>;
  imageUrl: string;
  imageAlt: string;
}

export interface PolicyContent {
  title: string;
  updated: string;
  paragraphs: string[];
}

export interface InquiryRecord {
  id: string;
  product: string;
  name: string;
  phone: string;
  boxes: string;
  city: string;
  createdAt: string;
}

export const IMAGES = {
  heroVineyard:
    'https://lh3.googleusercontent.com/aida/ALJJyrBjZwDWHmRZIDlVWYoVu6B72bmQfKHS0PjSw2bT2kXf1ykQ6dquYMb5e000zdOE3udYk_Xsf4xgMRhUVX3XduNnX_NZ2rf73QM04AbrZRDZ7pZptKOZxazjqtewrZcSZKrlHEOoMfNAw0g3NcQiG6Oo28sKvyNUh68PacHRSc-QF3LvBsAVwHmmQBjqzzT-WtNKQAoGGIahCcJxePIdMiEq4gXSCi51ZZ715x9tqsTSqAUM6pY8wcbvZY4BtGRmeg',
  warehouse:
    'https://lh3.googleusercontent.com/aida/ALJJyrBqzVB4wgcEjng-cW0Gzn-FOMybRojKqd4Ln6WHIelQxUqOgei-0K9Ek_Bi2lWoNQuq_ZqrZGjLhspOc2obWEE9BJE2fOlrdPGb-zgbYFwqHcVq757-L1Ylvptj9IWe6-K4ozcblP-J6rtLi6rmWC3tva7qmVqt5ka0EbIHJ1AugD_Fj-Ql0dzleuvQaXI46uUy26xDVzFNz8cpHhdksqfVrAz5kCJxRfA_bODyK0QwjcScjVNdLVcLNL4-2XqLjEXodj8',
  greenRaisins:
    'https://lh3.googleusercontent.com/aida/ALJJyrAtvUKpyyJffM9sc-E2zk2c4rjHP0lBnrPrrfxqiddU7zNVJ3aOMFhcjbx0J8NlDHs9yfxl5mT0qAriRu1_eitGGqV4d8ZbW7Gq6_o_BbB9vjjW3mYXwEPXVQpHTBNHGfigPc_yg_lgikwDftPpPtc_j2eyeBaw3eVLfeHPu1eVQirB3zsL5CawT7iXqS3mrULfdKAgMrpdFU2-uOgKlBvqJ4hP9-wDU8c41ZjsgV1dnG-i0AhWgC1GTCCrG7So',
  goldenRaisins:
    'https://lh3.googleusercontent.com/aida/ALJJyrBIOu5tnKO9gOSiv8T5BSzi-_ed62Zqag4LbbtDct5eNIia7EAli3aRY7rVqSf3Ir5ziF8vnEuLNI1Un6BeM_KKGz_lTmosp6yIHEdrVuSZWnoJKD2X4t-44vZhX9lM0WDX0Utf7bm6X7-Dx2t4HdEUu8MU_4eVxFEaD_IgEoS1kPkuSskQp7xxgPmSnme7p1UP2vazBSGgrgxm5D0BFAM0_S3TjK3pnT9zZllVl_cEPRSJ37RCI3kAhYh06xHnShs',
  brownRaisins:
    'https://lh3.googleusercontent.com/aida/ALJJyrA6C_pKhO-UTRAW8166pBxZin9tDxl1PbM6lx1FGZoiQ7zZ_bb9OwbFmYuaZ18ewMsep7w6IVV_oAS3YdLAMgpCSxJ-iJRqDL8MprH7vRs-wdpDxtQsKDOpJowuRappbIFFAW_Peq9sh2dCNp3qB9x2-zp9hOa3eNKWUtJyvE_pKukBl1fqLJdNyIWs8mKboP63yIa3imGWDjQB40wVTAoA7XjAVgA_Nkd4tSKfXjZLJ4wdS9dYeoNN8qXIAXqXJg',
  blackRaisins:
    'https://lh3.googleusercontent.com/aida/ALJJyrCms5bGawhxFjmilVoDoPXEpNXNR3KyOB5SVkm9wuI7VNEkqsLTK1R4ap2LXgZ926xTayNbJtMynI7Oz8rzGtnyTfQ_RB0POs21DfLZeAp4ca8QMrX8c407iXjGtAHwD6fLPMR5RFC7H9YWVhs5Xx-dcyR36IkwnvFWfxDDQNgXLXHk5_8PUuubNCDBwM7iHa2_oTIwYtLteMFhsAy-1hZc57ohKFNelitbXQKYyc2HnSxSAVPfCDAmKZoPQjZ2TQ',
  mixRaisins:
    'https://lh3.googleusercontent.com/aida/ALJJyrCsJqMsr1tG2HDYtmOndOV3uxb2wHJw24zv7DzCsncHqajGRyvFjOkRfU8qjKpXhEjFGDhdLiimn_2I53p-gkGcyfjzlb3GfVNQtvkjv7qKquuyYRakAEd_mKUzQzt0aKAiXFDysEjAt4U3OA7KsgNy2QNYVNmtqmNgDFpFCUeoH3-LM8v9AREGqddTJuKsMg6u-yGUkam2TmSHjJlecnTc31OYMzyl2RXk34PMFgeP36fvHPJ_WEDYCZR-yQ',
  founder:
    'https://lh3.googleusercontent.com/aida/ALJJyrC6T65R7UpDbBUeH1qBuNzSmyeppTShRkdqMHJM6gMj-8052ntyJ6i7Ye8fMeAuM3IYWb_vMvYchBQ0sYhIkGWQzJK8FS4qAZabKlK7koO-JDMTy1SsxlviANQ2p7QZvIDXvX_Blrx_vSH2o4sQ_Lw3thTIyZLv-lul82IfSyc2Bc9UEO2FFjFYpV84kU262phvbk42Xb6kibG-BuTaUb3x99ZlyPhxZ2CukrCMQqfdRk5jEP07lIZhkUjbV-dUjoYf',
};

export const PRODUCTS: ProductItem[] = [
  {
    id: 'green-raisins',
    category: 'green-golden',
    name: { en: 'Green Raisins', hi: 'हरी किशमिश', fr: 'Raisins Verts' },
    badge: { en: 'Grade A', hi: 'ग्रेड A', fr: 'Grade A' },
    description: {
      en: 'Get premium-quality green raisins at wholesale prices—fresh, sweet, and perfect for bulk buyers.',
      hi: 'थोक दामों पर प्रीमियम हरी किशमिश प्राप्त करें—ताजी, मीठी और थोक खरीदारों के लिए उपयुक्त।',
      fr: 'Des raisins verts de qualité supérieure au tarif de gros—frais, doux et parfaits pour les achats en volume.',
    },
    packSpec: {
      en: '15 kg Box · Wholesale',
      hi: '15 किग्रा बॉक्स · थोक',
      fr: 'Carton 15 kg · Gros',
    },
    imageUrl: IMAGES.greenRaisins,
    imageAlt: 'Fresh wholesale green raisins in ceramic bowl',
    origin: 'Sangli & Tasgaon Vineyards, Maharashtra',
    shelfLife: '12 Months (cool, dry storage)',
    moisture: '13% – 15%',
    packOptions: ['15 kg Master Carton', '10 kg Bulk Pack', '5 kg Retail Bag', '1 kg Pouch'],
    gradeNotes: 'Shade-dried Thompson Seedless green kishmish sorted for uniform length, bright pale-green color, and soft chew.',
  },
  {
    id: 'golden-raisins',
    category: 'green-golden',
    name: { en: 'Golden Raisins', hi: 'सुनहरी किशमिश', fr: 'Raisins Dorés' },
    badge: { en: 'Best Seller', hi: 'बेस्ट सेलर', fr: 'Meilleure vente' },
    isHighlightedBadge: true,
    description: {
      en: 'Buy top-quality golden raisins at wholesale rates—sweet, nutritious, and perfect for bulk supply.',
      hi: 'थोक दरों पर उत्तम सुनहरी किशमिश खरीदें—मीठी, पौष्टिक और बड़े ऑर्डर के लिए एकदम सही।',
      fr: 'Achetez des raisins dorés de premier choix au prix de gros—sucrés, nutritifs et idéaux pour l’approvisionnement en gros.',
    },
    packSpec: {
      en: '15 kg Box · Export',
      hi: '15 किग्रा बॉक्स · एक्सपोर्ट',
      fr: 'Carton 15 kg · Export',
    },
    imageUrl: IMAGES.goldenRaisins,
    imageAlt: 'Sun-dried golden raisins in wooden bowl',
    origin: 'Solapur & Pandharpur Belt, Maharashtra',
    shelfLife: '12 Months (cool, dry storage)',
    moisture: '12% – 14%',
    packOptions: ['15 kg Export Carton', '10 kg Bulk Pack', '5 kg Foodservice Bag', '500 g Pack'],
    gradeNotes: 'Plump amber-gold raisins prized by sweet marts, bakeries, and dry fruit gift packers for consistent sheen and sweetness.',
  },
  {
    id: 'brown-raisins',
    category: 'brown-black',
    name: { en: 'Brown Raisin', hi: 'भूरी किशमिश', fr: 'Raisins Bruns' },
    badge: { en: 'Sun-Cured', hi: 'धूप में सूखी', fr: 'Séchés au soleil' },
    description: {
      en: 'Get premium brown raisins at wholesale prices—rich in taste, nutrients, and perfect for bulk buyers.',
      hi: 'थोक दामों पर प्रीमियम भूरी किशमिश—स्वाद और पोषण से भरपूर, थोक व्यापारियों के लिए श्रेष्ठ।',
      fr: 'Raisins bruns de qualité supérieure au tarif de gros—riches en goût, nutritifs et parfaits pour les professionnels.',
    },
    packSpec: {
      en: '15 kg Box · Natural',
      hi: '15 किग्रा बॉक्स · प्राकृतिक',
      fr: 'Carton 15 kg · Naturel',
    },
    imageUrl: IMAGES.brownRaisins,
    imageAlt: 'Natural sun-cured brown raisins',
    origin: 'Solapur District, Maharashtra',
    shelfLife: '12 Months (cool, dry storage)',
    moisture: '13% – 15%',
    packOptions: ['15 kg Master Carton', '10 kg Bulk Pack', '5 kg Sack', '1 kg Pouch'],
    gradeNotes: 'Naturally sun-cured brown kishmish with caramelized honey notes suited to traditional Indian mithai and everyday retail.',
  },
  {
    id: 'black-raisins',
    category: 'brown-black',
    name: { en: 'Black Raisins', hi: 'काली किशमिश', fr: 'Raisins Noirs' },
    badge: { en: 'Seedless', hi: 'बीजरहित', fr: 'Sans pépins' },
    description: {
      en: 'Buy high-quality black raisins at wholesale rates—naturally sweet, nutritious, and ideal for bulk supply.',
      hi: 'थोक दरों पर उच्च गुणवत्ता की काली किशमिश—प्राकृतिक मिठास, पोषण और बल्क सप्लाई के लिए उत्तम।',
      fr: 'Raisins noirs de haute qualité au tarif de gros—naturellement sucrés, nutritifs et parfaits en grand volume.',
    },
    packSpec: {
      en: '15 kg Box · Kali Draksha',
      hi: '15 किग्रा बॉक्स · काली द्राक्ष',
      fr: 'Carton 15 kg · Kali Draksha',
    },
    imageUrl: IMAGES.blackRaisins,
    imageAlt: 'Naturally sweet black raisins in ceramic bowl',
    origin: 'Tasgaon & Sangli, Maharashtra',
    shelfLife: '12 Months (cool, dry storage)',
    moisture: '14% – 16%',
    packOptions: ['15 kg Master Carton', '10 kg Bulk Pack', '5 kg Bag', '1 kg Retail Pack'],
    gradeNotes: 'Deep-hued Kali Draksha harvested ripe and gently dried to retain rich antioxidants, glossy skin, and plump bite.',
  },
  {
    id: 'mix-raisins',
    category: 'mix',
    name: { en: 'Mix Raisins', hi: 'मिक्स किशमिश', fr: 'Mélange de Raisins' },
    badge: { en: 'Bakery & Retail', hi: 'बेकरी व रिटेल', fr: 'Boulangerie & Détail' },
    description: {
      en: 'Get premium mix raisins at wholesale prices—a perfect blend of taste, nutrition, and quality.',
      hi: 'थोक दामों पर प्रीमियम मिक्स किशमिश—स्वाद, पोषण और गुणवत्ता का बेहतरीन संगम।',
      fr: 'Mélange de raisins de qualité supérieure au tarif de gros—équilibre idéal de saveur, nutrition et régularité.',
    },
    packSpec: {
      en: '15 kg Box · Assorted',
      hi: '15 किग्रा बॉक्स · असॉर्टेड',
      fr: 'Carton 15 kg · Assortiment',
    },
    imageUrl: IMAGES.mixRaisins,
    imageAlt: 'Assorted mix of green, golden, brown, and black raisins',
    origin: 'Curated Maharashtra Harvest Blend',
    shelfLife: '12 Months (cool, dry storage)',
    moisture: '13% – 15%',
    packOptions: ['15 kg Master Carton', '10 kg Bakery Blend', '5 kg Retail Bag', '1 kg Pouch'],
    gradeNotes: 'Balanced assortment of green, golden, brown, and black raisins prepared for trail mixes, granola, bakeries, and supermarkets.',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g-green',
    label: { en: 'Green Kishmish', hi: 'हरी किशमिश', fr: 'Kishmish Vert' },
    detail: {
      en: 'Export-grade shade-dried green raisins graded in Solapur.',
      hi: 'सोलापुर में ग्रेड की गई एक्सपोर्ट-ग्रेड हरी किशमिश।',
      fr: 'Raisins verts séchés à l’ombre, triés à Solapur.',
    },
    imageUrl: IMAGES.greenRaisins,
    imageAlt: 'Export grade green raisins',
  },
  {
    id: 'g-golden',
    label: { en: 'Golden Raisins', hi: 'सुनहरी किशमिश', fr: 'Raisins Dorés' },
    detail: {
      en: 'Sun-dried amber golden raisins packed in moisture-locked cartons.',
      hi: 'नमी-सुरक्षित डिब्बों में पैक सुनहरी किशमिश।',
      fr: 'Raisins dorés séchés au soleil en cartons hermétiques.',
    },
    imageUrl: IMAGES.goldenRaisins,
    imageAlt: 'Sun-dried golden raisins',
  },
  {
    id: 'g-black',
    label: { en: 'Black Raisins', hi: 'काली किशमिश', fr: 'Raisins Noirs' },
    detail: {
      en: 'Seedless Kali Draksha sourced from Sangli and Tasgaon growers.',
      hi: 'सांगली और तासगांव के बागानों से प्राप्त बीजरहित काली द्राक्ष।',
      fr: 'Kali Draksha sans pépins provenant de Sangli et Tasgaon.',
    },
    imageUrl: IMAGES.blackRaisins,
    imageAlt: 'Natural black raisins',
  },
  {
    id: 'g-dispatch',
    label: { en: 'Solapur Dispatch', hi: 'सोलापुर डिस्पैच', fr: 'Expédition Solapur' },
    detail: {
      en: 'Hygienic sorting, cleaning, and 1,000+ daily box dispatch line.',
      hi: 'स्वच्छ छंटाई, सफाई और प्रतिदिन 1,000+ बॉक्स डिस्पैच लाइन।',
      fr: 'Ligne de tri hygiénique et expédition de plus de 1 000 cartons par jour.',
    },
    imageUrl: IMAGES.warehouse,
    imageAlt: 'Wholesale sorting and box dispatch',
  },
];

export const REVIEWS: ReviewItem[] = [
  {
    id: 'r1',
    name: 'Ramesh Verma',
    role: 'Wholesale Buyer',
    quote:
      'Balaji Mall se kishmish lena ek bahut accha anubhav raha. Unki kishmish na sirf taaza thi, balki swad mein bhi lajawab thi. Wholesale rate par itni achhi quality milna mushkil hai.',
  },
  {
    id: 'r2',
    name: 'Anjali Mehta',
    role: 'Bulk Distributor',
    quote:
      'I ordered raisins in bulk from Balaji Mall and was genuinely impressed. The quality was excellent — fresh, clean, and naturally sweet. Delivery was on time.',
  },
  {
    id: 'r3',
    name: 'Subhadeep Roy',
    role: 'Retail Partner',
    quote:
      'Balaji Mall theke ami je kishmish kinechilam, ta khub bhalo chhilo. Taaja, mishti ebong clean chhilo. Wholesale rate e ei rokom quality pawa khub rare.',
  },
  {
    id: 'r4',
    name: 'Smita Das',
    role: 'Wholesale Buyer',
    quote:
      'Mu Balaji Mall ru jo kishmish kinili, ta bahut taaja, sundara au swadistha thila. Tankara packaging professional level ra thila. Mu punithare order karibi.',
  },
  {
    id: 'r5',
    name: 'Deepak Sharma',
    role: 'Wholesale Buyer',
    quote:
      'Balaji Mall ki kishmish ekdum premium quality ki thi. Mera pehla order tha lekin delivery time par hui, aur packet kholte hi freshness mehsoos hui.',
  },
  {
    id: 'r6',
    name: 'Nisha Fernandes',
    role: 'Bakery Owner',
    quote:
      'Balaji Mall has become my go-to place for bulk raisins. Their stock is always fresh and consistent in quality, and their support team is responsive and helpful.',
  },
  {
    id: 'r7',
    name: 'Sunita Yadav',
    role: 'Dry Fruit Retailer',
    quote:
      'Main ne pehle kai jagah se kishmish kharidi hai, lekin Balaji Mall ki quality unmatched hai. Natural color, fresh texture aur packaging sab kuch perfect tha.',
  },
  {
    id: 'r8',
    name: 'Vikram Patel',
    role: 'Bulk Dry Fruit Buyer',
    quote:
      'Absolutely satisfied with my purchase from Balaji Mall. Their raisins are top-notch — sweet, chewy, and clean. Prompt delivery and fair wholesale prices.',
  },
];

export const CITIES = [
  'Solapur',
  'Nashik',
  'Tasgaon',
  'Palus',
  'Pandharpur',
  'Sangli',
  'Miraj',
  'Pune',
  'Mumbai',
  'Aurangabad',
];

export const POLICIES: Record<PolicyKey, PolicyContent> = {
  shipping: {
    title: 'Shipping Policy',
    updated: 'Updated January 2025',
    paragraphs: [
      'Balaji Mall dispatches wholesale raisin orders daily from our Solapur warehouse (Om Garjana Chowk, Saiful, Solapur 413004) to destinations across Maharashtra and all Indian states.',
      'Standard 15 kg master cartons are lined with food-grade inner polybags to protect against moisture and transit dust. Orders confirmed before 4:00 PM IST are scheduled for same-day or next-business-day transport booking.',
      'Freight charges and estimated arrival times depend on box volume, destination pin code, and chosen carrier (road transport or courier parcel). Lorry receipt (LR) details are shared directly on WhatsApp upon dispatch.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'Updated January 2025',
    paragraphs: [
      'When you submit a wholesale inquiry or contact our Solapur desk, we collect only your business name, phone or WhatsApp number, preferred product variety, and delivery city to prepare accurate price quotes.',
      'Balaji Mall does not sell, rent, or distribute buyer contact details to third-party advertisers. Contact information is used strictly for order updates, daily rate communications, and invoice coordination.',
      'To request removal or correction of your contact records, email balajimall016@gmail.com or reach our desk at +91 84463 10771.',
    ],
  },
  returns: {
    title: 'Refund & Returns Policy',
    updated: 'Updated January 2025',
    paragraphs: [
      'Every batch of golden, green, brown, and black raisins undergoes visual grading and moisture checks prior to sealing and dispatch.',
      'If a shipment arrives with damaged outer cartons, incorrect variety, or notable transit defects, please share clear unboxing photos and your LR number on WhatsApp within 48 hours of delivery so our team can review and arrange a replacement or credit adjustment.',
      'Because dried fruits are perishable food commodities, opened cartons that have been stored improperly after delivery are not eligible for return.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    updated: 'Updated January 2025',
    paragraphs: [
      'Wholesale raisin pricing fluctuates with seasonal vineyard harvests and mandi arrivals in Solapur, Tasgaon, and Sangli. Shared quotes remain valid for the timeframe stated on the WhatsApp or written proforma.',
      'Bulk orders are typically fulfilled in 15 kg master boxes; custom packaging weights (10 kg, 5 kg, 1 kg, or private-label pouches) require prior confirmation of minimum order quantities.',
      'By placing an inquiry or purchase order with Balaji Mall, buyers agree to confirm delivery address, GST details (if applicable), and transport preferences prior to loading.',
    ],
  },
};

export const UI_COPY: Record<
  Language,
  {
    utilityShipping: string;
    indiaMart: string;
    justDial: string;
    locationShort: string;
    nav: {
      home: string;
      about: string;
      products: string;
      gallery: string;
      contact: string;
    };
    joinWhatsapp: string;
    heroSlides: HeroSlide[];
    requestBulkQuote: string;
    exploreVarieties: string;
    aboutBadge: string;
    aboutTitle: string;
    aboutP1: string;
    aboutP2: string;
    knowMore: string;
    yearsCount: string;
    yearsLabel: string;
    warehouseTitle: string;
    warehouseSubtitle: string;
    productsKicker: string;
    productsTitle: string;
    productsSubtitle: string;
    filters: Record<ProductCategory, string>;
    inquireNow: string;
    customBulkTitle: string;
    customBulkBody: string;
    customBulkCta: string;
    callPrefix: string;
    metrics: {
      customersLabel: string;
      teamLabel: string;
      boxesLabel: string;
    };
    galleryKicker: string;
    galleryTitle: string;
    gallerySubtitle: string;
    reviewsKicker: string;
    reviewsTitle: string;
    verifiedLabel: string;
    founderBadge: string;
    trustedSeal: string;
    founderP1: string;
    founderP2: string;
    footerDesc: string;
    footerQuickLinks: string;
    footerContact: string;
    footerCities: string;
    footerCitiesSub: string;
    policyLabels: Record<PolicyKey, string>;
    copyright: string;
  }
> = {
  en: {
    utilityShipping: 'All India Wholesale Delivery Service',
    indiaMart: 'IndiaMART Verified',
    justDial: 'JustDial Trusted',
    locationShort: 'Solapur, Maharashtra',
    nav: {
      home: 'Home',
      about: 'About Us',
      products: 'Our Products',
      gallery: 'Gallery',
      contact: 'Contact Us',
    },
    joinWhatsapp: 'Join WhatsApp Channel',
    heroSlides: [
      {
        badge: 'Solapur · Pandharpur · Tasgaon · Sangli',
        title: 'Premium Wholesale Raisins Direct from Maharashtra Vineyards',
        subtitle:
          'Trusted by 3,000+ retailers, distributors, and food manufacturers across India for naturally sweet, hygienically packed golden, green, brown, and black raisins.',
      },
      {
        badge: '5 Years of Dry Fruit Excellence',
        title: 'Export-Grade Green & Golden Kishmish in Bulk',
        subtitle:
          'Carefully cleaned, graded, and packed in 15 kg wholesale boxes to preserve natural sweetness, color, and nutritional value.',
      },
      {
        badge: '1,000+ Boxes Delivered Daily',
        title: 'Fast Pan-India Wholesale Dispatch from Solapur',
        subtitle:
          'Reliable transport and competitive wholesale rates for supermarkets, bakeries, sweet marts, and regional distributors.',
      },
    ],
    requestBulkQuote: 'Request Bulk Quote',
    exploreVarieties: 'Explore Varieties',
    aboutBadge: 'About Balaji Mall',
    aboutTitle: 'Raisins Wholesaler from Solapur, Pandharpur, Tasgaon & Sangli',
    aboutP1:
      'Balaji Mall is a leading wholesaler of premium-quality raisins based in Solapur, Maharashtra. With 5 years of experience in the dry fruit industry, we take pride in offering a diverse selection of fresh and naturally processed raisins.',
    aboutP2:
      'We specialize in golden, black, green, and brown raisins sourced from the finest vineyards. Every batch is carefully selected, cleaned, and packed to preserve natural sweetness, texture, and nutritional value—whether you are a retailer, distributor, or food manufacturer.',
    knowMore: 'Know More & View Catalog',
    yearsCount: '5+ Years',
    yearsLabel: 'Industry Excellence',
    warehouseTitle: 'Cleaned & Graded Batches',
    warehouseSubtitle: 'Custom bulk & retail packaging ready for dispatch',
    productsKicker: 'Our Products',
    productsTitle: 'Wholesale Raisin Varieties',
    productsSubtitle:
      'Direct vineyard sourcing with consistent grading, natural sweetness, and pan-India bulk dispatch.',
    filters: {
      all: 'All Varieties',
      'green-golden': 'Green & Golden',
      'brown-black': 'Brown & Black',
      mix: 'Mix Blends',
    },
    inquireNow: 'Inquire Now',
    customBulkTitle: 'Custom Bulk & Distributor Orders',
    customBulkBody:
      'Need 50+ boxes, custom packaging sizes, or daily wholesale rates for bakeries and supermarkets across India?',
    customBulkCta: "Get Today's Wholesale Rate",
    callPrefix: 'Call',
    metrics: {
      customersLabel: 'Satisfied Customers',
      teamLabel: 'Dedicated Team Members',
      boxesLabel: 'Boxes Delivery Daily',
    },
    galleryKicker: 'Gallery',
    galleryTitle: 'Fresh Harvest & Wholesale Dispatch',
    gallerySubtitle:
      'A closer look at our vineyard-sourced raisin grades and hygienic packaging lines in Solapur.',
    reviewsKicker: 'Reviews',
    reviewsTitle: 'Trusted by Buyers Across India',
    verifiedLabel: '5.0 Verified',
    founderBadge: 'Founder & Proprietor',
    trustedSeal: 'Trusted Seal',
    founderP1:
      'Tukaram Survase is the visionary founder and proprietor of Balaji Mall, a prominent wholesale supplier of premium raisins based in Solapur, Maharashtra. Under his leadership, Balaji Mall has established itself as a trusted name in the dry fruits industry, catering to clients across India.',
    founderP2:
      'Balaji Mall offers golden, black, green, and brown varieties in packaging sizes tailored to both individual consumers and bulk buyers, backed by a steadfast commitment to quality and timely nationwide delivery.',
    footerDesc:
      'Leading wholesale supplier of fresh, naturally processed raisins from Solapur, Maharashtra to all of India.',
    footerQuickLinks: 'Quick & Policy Links',
    footerContact: 'Contact Details',
    footerCities: 'Our City Products',
    footerCitiesSub: 'Raisins Wholesaler in Maharashtra:',
    policyLabels: {
      shipping: 'Shipping Policy',
      privacy: 'Privacy Policy',
      returns: 'Refund & Returns Policy',
      terms: 'Terms & Conditions',
    },
    copyright: 'Copyright © 2025 Balaji Mall | Solapur, Maharashtra',
  },
  hi: {
    utilityShipping: 'ऑल इंडिया थोक डिलीवरी सेवा',
    indiaMart: 'IndiaMART सत्यापित',
    justDial: 'JustDial विश्वसनीय',
    locationShort: 'सोलापुर, महाराष्ट्र',
    nav: {
      home: 'होम',
      about: 'हमारे बारे में',
      products: 'हमारे उत्पाद',
      gallery: 'गैलरी',
      contact: 'संपर्क करें',
    },
    joinWhatsapp: 'व्हाट्सएप चैनल जुड़ें',
    heroSlides: [
      {
        badge: 'सोलापुर · पंढरपुर · तासगांव · सांगली',
        title: 'महाराष्ट्र के बागानों से सीधे प्रीमियम थोक किशमिश',
        subtitle:
          'पूरे भारत में 3,000+ रिटेलर्स, डिस्ट्रीब्यूटर्स और फूड निर्माताओं का भरोसा—स्वच्छ पैक की गई सुनहरी, हरी, भूरी और काली किशमिश।',
      },
      {
        badge: 'ड्राई फ्रूट व्यापार में 5 वर्षों का अनुभव',
        title: 'थोक में एक्सपोर्ट-ग्रेड हरी और सुनहरी किशमिश',
        subtitle:
          'प्राकृतिक मिठास, रंग और पोषण बनाए रखने के लिए 15 किग्रा के थोक बॉक्स में स्वच्छता से साफ और पैक की गई।',
      },
      {
        badge: 'प्रतिदिन 1,000+ बॉक्स डिलीवरी',
        title: 'सोलापुर से पूरे भारत में तेज़ थोक डिस्पैच',
        subtitle:
          'सुपरमार्केट, बेकरी, मिठाई दुकानों और क्षेत्रीय वितरकों के लिए भरोसेमंद ट्रांसपोर्ट और प्रतिस्पर्धी थोक दरें।',
      },
    ],
    requestBulkQuote: 'थोक कोटेशन मांगें',
    exploreVarieties: 'किस्में देखें',
    aboutBadge: 'बालाजी मॉल के बारे में',
    aboutTitle: 'सोलापुर, पंढरपुर, तासगांव और सांगली से किशमिश थोक विक्रेता',
    aboutP1:
      'बालाजी मॉल सोलापुर, महाराष्ट्र स्थित प्रीमियम गुणवत्ता की किशमिश का अग्रणी थोक विक्रेता है। ड्राई फ्रूट उद्योग में 5 वर्षों के अनुभव के साथ, हम ताजी और प्राकृतिक रूप से तैयार किशमिश की विविध श्रृंखला प्रदान करते हैं।',
    aboutP2:
      'हम बेहतरीन बागानों से प्राप्त सुनहरी, काली, हरी और भूरी किशमिश में विशेषज्ञ हैं। प्रत्येक बैच को प्राकृतिक मिठास और गुणवत्ता बनाए रखने के लिए सावधानी से चुना, साफ किया और पैक किया जाता है।',
    knowMore: 'अधिक जानें और कैटलॉग देखें',
    yearsCount: '5+ वर्ष',
    yearsLabel: 'व्यावसायिक उत्कृष्टता',
    warehouseTitle: 'साफ और ग्रेड किए गए बैच',
    warehouseSubtitle: 'डिस्पैच के लिए तैयार कस्टम थोक व रिटेल पैकेजिंग',
    productsKicker: 'हमारे उत्पाद',
    productsTitle: 'थोक किशमिश की किस्में',
    productsSubtitle: 'एकसमान ग्रेडिंग, प्राकृतिक मिठास और पूरे भारत में थोक डिस्पैच।',
    filters: {
      all: 'सभी किस्में',
      'green-golden': 'हरी व सुनहरी',
      'brown-black': 'भूरी व काली',
      mix: 'मिक्स ब्लेंड',
    },
    inquireNow: 'पूछताछ करें',
    customBulkTitle: 'कस्टम थोक व डिस्ट्रीब्यूटर ऑर्डर',
    customBulkBody:
      'क्या आपको 50+ बॉक्स, कस्टम पैकेजिंग साइज या बेकरी व सुपरमार्केट के लिए दैनिक थोक भाव चाहिए?',
    customBulkCta: 'आज का थोक भाव प्राप्त करें',
    callPrefix: 'कॉल करें',
    metrics: {
      customersLabel: 'संतुष्ट ग्राहक',
      teamLabel: 'समर्पित टीम सदस्य',
      boxesLabel: 'प्रतिदिन बॉक्स डिलीवरी',
    },
    galleryKicker: 'गैलरी',
    galleryTitle: 'ताजी फसल और थोक डिस्पैच',
    gallerySubtitle: 'सोलापुर में हमारे बागानों से आई किशमिश ग्रेड और स्वच्छ पैकेजिंग लाइन की एक झलक।',
    reviewsKicker: 'समीक्षाएं',
    reviewsTitle: 'पूरे भारत के खरीदारों का भरोसा',
    verifiedLabel: '5.0 सत्यापित',
    founderBadge: 'संस्थापक एवं प्रोपराइटर',
    trustedSeal: 'विश्वसनीय मुहर',
    founderP1:
      'तुकाराम सुरवसे सोलापुर, महाराष्ट्र स्थित प्रीमियम किशमिश के प्रमुख थोक आपूर्तिकर्ता बालाजी मॉल के दूरदर्शी संस्थापक और प्रोपराइटर हैं। उनके नेतृत्व में बालाजी मॉल ड्राई फ्रूट उद्योग में एक भरोसेमंद नाम बन चुका है।',
    founderP2:
      'बालाजी मॉल गुणवत्ता और समय पर देशव्यापी डिलीवरी की प्रतिबद्धता के साथ व्यक्तिगत उपभोक्ताओं और थोक खरीदारों के लिए उपयुक्त पैकेजिंग में सुनहरी, काली, हरी और भूरी किस्में प्रदान करता है।',
    footerDesc:
      'सोलापुर, महाराष्ट्र से पूरे भारत में ताजी, प्राकृतिक रूप से संसाधित किशमिश का अग्रणी थोक आपूर्तिकर्ता।',
    footerQuickLinks: 'त्वरित एवं नीति लिंक',
    footerContact: 'संपर्क विवरण',
    footerCities: 'हमारे शहर उत्पाद',
    footerCitiesSub: 'महाराष्ट्र में किशमिश थोक विक्रेता:',
    policyLabels: {
      shipping: 'शिपिंग नीति',
      privacy: 'गोपनीयता नीति',
      returns: 'रिफंड व रिटर्न नीति',
      terms: 'नियम एवं शर्तें',
    },
    copyright: 'कॉपीराइट © 2025 बालाजी मॉल | सोलापुर, महाराष्ट्र',
  },
  fr: {
    utilityShipping: 'Livraison de Gros dans Toute l’Inde',
    indiaMart: 'Vérifié IndiaMART',
    justDial: 'Certifié JustDial',
    locationShort: 'Solapur, Maharashtra',
    nav: {
      home: 'Accueil',
      about: 'À propos',
      products: 'Produits',
      gallery: 'Galerie',
      contact: 'Contact',
    },
    joinWhatsapp: 'Rejoindre WhatsApp',
    heroSlides: [
      {
        badge: 'Solapur · Pandharpur · Tasgaon · Sangli',
        title: 'Raisins Secs de Gros Directement des Vignobles du Maharashtra',
        subtitle:
          'Plébiscité par plus de 3 000 détaillants, distributeurs et fabricants alimentaires en Inde pour nos raisins dorés, verts, bruns et noirs emballés avec soin.',
      },
      {
        badge: '5 Ans d’Excellence en Fruits Secs',
        title: 'Kishmish Verts et Dorés Qualité Export en Volume',
        subtitle:
          'Nettoyés, calibrés et conditionnés en cartons de 15 kg pour préserver leur douceur naturelle, leur couleur et leur valeur nutritionnelle.',
      },
      {
        badge: 'Plus de 1 000 Cartons Expédiés par Jour',
        title: 'Expédition Rapide en Inde depuis Solapur',
        subtitle:
          'Transport fiable et tarifs de gros compétitifs pour supermarchés, boulangeries, confiseries et distributeurs régionaux.',
      },
    ],
    requestBulkQuote: 'Demander un Devis',
    exploreVarieties: 'Voir les Variétés',
    aboutBadge: 'À propos de Balaji Mall',
    aboutTitle: 'Grossiste en Raisins Secs à Solapur, Pandharpur, Tasgaon et Sangli',
    aboutP1:
      'Balaji Mall est un grossiste majeur de raisins secs de qualité supérieure basé à Solapur, dans le Maharashtra. Forts de 5 années d’expérience, nous proposons une gamme variée de raisins frais et naturellement séchés.',
    aboutP2:
      'Nous sommes spécialisés dans les raisins dorés, noirs, verts et bruns issus des meilleurs vignobles. Chaque lot est soigneusement sélectionné, nettoyé et conditionné pour préserver saveur et texture.',
    knowMore: 'En Savoir Plus & Catalogue',
    yearsCount: '5+ Ans',
    yearsLabel: 'Excellence Sectorielle',
    warehouseTitle: 'Lots Nettoyés et Calibrés',
    warehouseSubtitle: 'Conditionnement gros et détail prêt à l’expédition',
    productsKicker: 'Nos Produits',
    productsTitle: 'Variétés de Raisins de Gros',
    productsSubtitle:
      'Approvisionnement direct auprès des vignobles, calibrage régulier et expédition nationale.',
    filters: {
      all: 'Toutes Variétés',
      'green-golden': 'Verts & Dorés',
      'brown-black': 'Bruns & Noirs',
      mix: 'Mélanges',
    },
    inquireNow: 'Demander',
    customBulkTitle: 'Commandes Distributeurs & Gros Volumes',
    customBulkBody:
      'Besoin de 50+ cartons, de conditionnements sur mesure ou de nos tarifs quotidiens pour boulangeries et supermarchés ?',
    customBulkCta: 'Obtenir le Tarif du Jour',
    callPrefix: 'Appeler',
    metrics: {
      customersLabel: 'Clients Satisfaits',
      teamLabel: 'Membres d’Équipe Dévoués',
      boxesLabel: 'Cartons Livrés par Jour',
    },
    galleryKicker: 'Galerie',
    galleryTitle: 'Récolte Fraîche & Expéditions',
    gallerySubtitle:
      'Un aperçu de nos qualités de raisins issues du vignoble et de nos lignes de conditionnement à Solapur.',
    reviewsKicker: 'Avis Clients',
    reviewsTitle: 'Approuvé par nos Acheteurs en Inde',
    verifiedLabel: '5.0 Vérifié',
    founderBadge: 'Fondateur & Propriétaire',
    trustedSeal: 'Sceau de Confiance',
    founderP1:
      'Tukaram Survase est le fondateur et propriétaire de Balaji Mall, fournisseur de gros reconnu pour ses raisins secs de qualité basé à Solapur, Maharashtra. Sous sa direction, l’entreprise est devenue une référence du secteur.',
    founderP2:
      'Balaji Mall propose des variétés dorées, noires, vertes et brunes dans des formats adaptés aux particuliers comme aux professionnels, avec un engagement constant de qualité et de ponctualité.',
    footerDesc:
      'Fournisseur de gros de raisins frais et naturellement transformés de Solapur vers toute l’Inde.',
    footerQuickLinks: 'Liens Rapides & Politiques',
    footerContact: 'Coordonnées',
    footerCities: 'Villes Desservies',
    footerCitiesSub: 'Grossiste en raisins dans le Maharashtra :',
    policyLabels: {
      shipping: 'Politique d’Expédition',
      privacy: 'Confidentialité',
      returns: 'Retours & Remboursements',
      terms: 'Conditions Générales',
    },
    copyright: 'Copyright © 2025 Balaji Mall | Solapur, Maharashtra',
  },
};
