import { CategoryKey, Order, Product } from '../types';

export const STORE_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDrfl0wzizP6w7fCNAiHKuRvT7XdgsfqNuQ5XTA8u28BG7rQNrropMmPAITjw_q1NFnvqM6pBZ4fS5xPBi43HIj4pCNgWCMIDLmOLeSclvAB_gUgnk3SHKPifQF2e2R8hJ6Z135UAODat2Ix_LEMj58OnNjgFYCJG1n9nheHEDf-QGBUY0fuMH8CTRz27uG3YO4WrtmmGU5TQAFb4nUIpL4w6759QCoYt6PRvzOJ43pdmmAZ-lXbiB1xzmv';

export const IMG_DINNERWARE =
  'https://lh3.googleusercontent.com/aida/ALJJyrDZV1pJzRUDzlabZCa50YtEMnpVLlR4TfHx9qimkSWcNR9yBwcqKIhgljUKlRLrcZTf8g0m2jaCIYopRTewuz3IG6CQqlotHkIdGhZrIfbKaVuEgvKNuj8SVWdZpM0Sx7nVaA0YdupC2pjkRrdekEbxS7k3VFeQyQbiISLCZ6bSOV-Isy9TuXdx2tMaVKOi58vy3sdtfMg45L36XAZ9PKAEyERNQOYOa4EwPfUEsZsT_dtxoTftQi7l0Q';

export const IMG_CRYSTAL =
  'https://lh3.googleusercontent.com/aida/ALJJyrBi0loG_ZneAr3Pfbkd24Vc_xswbN3h-UBhnm2jwSmI1NHAWaeIolxet8oM0RIgU9VH3E9OAWxT0NBoQ1BtNm5n6r-WWEFbRAAmlOl1bAnVNA1bBEUGz44a3EA70FLhhOeGb9te2kEhn8_KcRjAsWdGjMxU_kwwAZKlq0azhMS6mJmNxt1-l--JZ4up0qZZ_uGeFMib_Nb0_4XTk_eN_Owo6axIfUgmTbl79zCI7ZnW-q1YpxCSBS2lXKf7Fw';

export const IMG_KITCHEN =
  'https://lh3.googleusercontent.com/aida/ALJJyrCp1DK8lAuxzpxeKc5ypdUpAI6Ycsyqvd1QNmaXh7Vn11v4qhG5vHrQpsl46HaYkqi5gSgePaXO0wQ0dUhsW6lw5FDZLr_e8zkEm3Fi-3QHCpGsoA67_wEHGYmf2OrAxhVeiVe7dSIIy_MdrUXjWpDsf6CnuS-z7U_BwhKB38SLFqY-TNL0yZpLv3Kpzm_dnqme0rmlQaxyVHLLe13uZASUz1xHcCNL45CSLvU_jfCBIbU1EPwoKb-E';

export const IMG_APPLIANCES =
  'https://lh3.googleusercontent.com/aida/ALJJyrBUAcF9W4VM5vSQc5h7j74C4_2WTGilXGB9xNdJJxJWQTt7boH60XxI8jGewFQCwcLwKVb5HZvt9CxAgwwWXDjGiU9wL2FIO4OJlgHvo-Gq7mbIBnIO-h6Vc38DJPonynMTSevVhHUnPS31wimsV05hF3FjtY-UH76agtz06gn2XiQUY_KPm2Bk9N_ZKJ_O9lDPSiRSzQXMhTbsmb6anBouhF-xkmdarbtTMyM_e3mX2ga1KGRY0jkHi0c';

export const IMG_COOKWARE =
  'https://lh3.googleusercontent.com/aida/ALJJyrA8cwJjWlC5thij7cQFsrZ810t8GVYve4HZD3yCFKLSS-rcIAPFAbbqC9DsK2FhNp32obS8GCL4TpPF6DM8E3eZ4fq_7PYAHiWbPcX0x6X8YCQj11L6suQ_QQf2W_A7otUD49Zyey0YrmT_3D_tI3pLDc9GXqbdsUCsGGGjhsmC_CPLA_KarWSGpImlvaadrMPwMe1KKgCWSy8--QZUcMhoRbhWmzuwWUb0EczPeQWjdGcyIahAA_wj9qxV';

export interface CategoryDefinition {
  key: CategoryKey;
  title: string;
  modalTitle: string;
  startsFrom: number;
  image: string;
  subs: string[];
}

export const CATEGORIES: CategoryDefinition[] = [
  {
    key: 'dinnerware',
    title: 'أطقم عشاء',
    modalTitle: 'أطقم عشاء',
    startsFrom: 120,
    image: IMG_DINNERWARE,
    subs: ['الكل', 'أطقم 12 قطعة', 'أطقم 24 قطعة', 'صحون تقديم'],
  },
  {
    key: 'crystal',
    title: 'كريستال',
    modalTitle: 'كريستال وضيافة',
    startsFrom: 65,
    image: IMG_CRYSTAL,
    subs: ['الكل', 'كؤوس وأباريق', 'أطقم شاي وقهوة', 'صحون كريستال'],
  },
  {
    key: 'kitchen',
    title: 'أدوات مطبخ',
    modalTitle: 'أدوات مطبخ',
    startsFrom: 35,
    image: IMG_KITCHEN,
    subs: ['الكل', 'طناجر وقدور', 'أدوات طبخ', 'حافظات'],
  },
  {
    key: 'appliances',
    title: 'أجهزة منزلية',
    modalTitle: 'أجهزة منزلية',
    startsFrom: 85,
    image: IMG_APPLIANCES,
    subs: ['الكل', 'غلايات', 'خلاطات', 'محمصات'],
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-dinnerware-12',
    name: 'طقم سفرة سيراميك أبيض',
    categoryKey: 'dinnerware',
    categoryLabel: 'أطقم عشاء',
    subCategory: 'أطقم 12 قطعة',
    description: '12 قطعة • تصميم عصري',
    price: 145,
    discountPercent: 0,
    stock: 6,
    unitLabel: 'أطقم',
    image: IMG_DINNERWARE,
    featured: true,
  },
  {
    id: 'prod-crystal-jug',
    name: 'طقم كؤوس وإبريق كريستال',
    categoryKey: 'crystal',
    categoryLabel: 'كريستال',
    subCategory: 'كؤوس وأباريق',
    description: 'كريستال • 7 قطع ضيافة',
    price: 195,
    discountPercent: 0,
    stock: 5,
    unitLabel: 'أطقم',
    image: IMG_CRYSTAL,
    featured: true,
  },
  {
    id: 'prod-granite-pot',
    name: 'طنجرة جرانيت بغطاء زجاجي',
    categoryKey: 'kitchen',
    categoryLabel: 'أدوات مطبخ',
    subCategory: 'طناجر وقدور',
    description: 'مقاس 24 سم • غير لاصقة',
    price: 110,
    discountPercent: 0,
    stock: 4,
    unitLabel: 'قطع',
    image: IMG_COOKWARE,
    featured: true,
  },
  {
    id: 'prod-kettle-steel',
    name: 'غلاية كهربائية ستانلس ستيل',
    categoryKey: 'appliances',
    categoryLabel: 'أجهزة منزلية',
    subCategory: 'غلايات',
    description: 'سعة 1.7 لتر • 2200 واط',
    price: 85,
    discountPercent: 0,
    stock: 9,
    unitLabel: 'قطع',
    image: IMG_APPLIANCES,
    featured: false,
  },
  {
    id: 'prod-dinnerware-24',
    name: 'طقم عشاء بورسلين فاخر (24 قطعة)',
    categoryKey: 'dinnerware',
    categoryLabel: 'أطقم عشاء',
    subCategory: 'أطقم 24 قطعة',
    description: '24 قطعة • حواف ذهبية',
    price: 280,
    discountPercent: 0,
    stock: 3,
    unitLabel: 'أطقم',
    image: IMG_DINNERWARE,
    featured: false,
  },
  {
    id: 'prod-crystal-cups',
    name: 'طقم فناجين ضيافة كريستال مزخرف',
    categoryKey: 'crystal',
    categoryLabel: 'كريستال',
    subCategory: 'أطقم شاي وقهوة',
    description: '12 قطعة • ضيافة فاخرة',
    price: 120,
    discountPercent: 0,
    stock: 7,
    unitLabel: 'أطقم',
    image: IMG_CRYSTAL,
    featured: false,
  },
  {
    id: 'prod-kitchen-spoons',
    name: 'طقم ملاعق ومغارف ستانلس (7 قطع)',
    categoryKey: 'kitchen',
    categoryLabel: 'أدوات مطبخ',
    subCategory: 'أدوات طبخ',
    description: 'ستانلس ستيل مقاوم للحرارة',
    price: 65,
    discountPercent: 0,
    stock: 11,
    unitLabel: 'أطقم',
    image: IMG_KITCHEN,
    featured: false,
  },
];

export const INITIAL_CART = [
  { productId: 'prod-dinnerware-12', quantity: 1 },
  { productId: 'prod-kettle-steel', quantity: 2 },
  { productId: 'prod-granite-pot', quantity: 1 },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: '4082',
    createdAtLabel: 'منذ دقيقتين',
    status: 'pending_verification',
    items: [
      {
        productId: 'prod-dinnerware-12',
        name: 'طقم سفرة سيراميك أبيض',
        unitPrice: 145,
        quantity: 1,
        stockAtOrder: 6,
        unitLabel: 'أطقم',
        image: IMG_DINNERWARE,
        verified: true,
      },
      {
        productId: 'prod-kettle-steel',
        name: 'غلاية كهربائية ستانلس ستيل',
        unitPrice: 85,
        quantity: 2,
        stockAtOrder: 9,
        unitLabel: 'قطع',
        image: IMG_APPLIANCES,
        verified: true,
      },
      {
        productId: 'prod-granite-pot',
        name: 'طنجرة جرانيت بغطاء زجاجي',
        unitPrice: 110,
        quantity: 1,
        stockAtOrder: 4,
        unitLabel: 'قطع',
        image: IMG_COOKWARE,
        verified: true,
      },
    ],
    deliveryFee: 15,
    subtotal: 425,
    total: 440,
    holdSecondsLeft: 15 * 60,
    customerName: 'أحمد علي المصراتي',
    deliveryAddress: 'حي الأندلس، شارع عمر المختار، مبنى 14',
    recipientPhone: '+218 91 842 9103',
    paymentMethod: 'cod',
    driverName: 'خالد الترهوني',
    driverPhone: '092 514 7780',
    etaMinutes: 20,
  },
  {
    id: '4079',
    createdAtLabel: 'منذ 12 دقيقة',
    status: 'ready_to_prepare',
    items: [
      {
        productId: 'prod-dinnerware-12',
        name: 'طقم سفرة سيراميك أبيض',
        unitPrice: 149,
        quantity: 1,
        stockAtOrder: 6,
        unitLabel: 'أطقم',
        image: IMG_DINNERWARE,
        verified: true,
      },
    ],
    deliveryFee: 15,
    subtotal: 149,
    total: 164,
    holdSecondsLeft: 14 * 60 + 45,
    customerName: 'سالم محمد الورفلي',
    deliveryAddress: 'حي الياسمين، شارع أنس بن مالك، مبنى 14',
    recipientPhone: '+218 92 842 9103',
    paymentMethod: 'cod',
    driverName: 'خالد الترهوني',
    driverPhone: '092 514 7780',
    etaMinutes: 20,
  },
];

export function getEffectivePrice(product: Product): number {
  const discount = Math.max(0, Math.min(90, product.discountPercent || 0));
  return Number((product.price * (1 - discount / 100)).toFixed(2));
}
