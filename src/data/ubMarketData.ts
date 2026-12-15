export type DistrictName =
  | 'Сүхбаатар'
  | 'Хан-Уул'
  | 'Баянзүрх'
  | 'Чингэлтэй'
  | 'Баянгол';

export type ApartmentTier = 'Luxury' | 'Executive' | 'Mid-Tier' | 'Budget';

export type UnitType = 'Studio' | '1BR' | '2BR' | '3BR';

export interface UBServicedListing {
  id: string;
  name: string;
  nameMn: string;
  district: DistrictName;
  districtEn: string;
  locationDetail: string;
  tier: ApartmentTier;
  unitType: UnitType;
  areaSqm: number;
  monthlyUsd: number;
  monthlyMinUsd: number;
  monthlyMaxUsd: number;
  nightlyUsd: number;
  pricePerSqmUsd: number;
  occupancySummerPct: number;
  occupancyWinterPct: number;
  includedServices: string[];
  targetTenant: string;
  sourcePortal: string;
  sourceUrl: string;
  lastVerified: string;
  isLiveFetched?: boolean;
}

export interface DistrictBenchmark {
  district: DistrictName;
  districtEn: string;
  corridor: string;
  avgMonthlyUsd: number;
  avgNightlyUsd: number;
  avgPerSqmUsd: number;
  avgOccupancyPct: number;
  supplySharePct: number;
  yoyChangePct: number;
}

export interface MonthlyTrendPoint {
  month: string;
  monthMn: string;
  luxuryUsd: number;
  executiveUsd: number;
  midTierUsd: number;
  occupancyPct: number;
}

export interface LiveDataPortal {
  id: string;
  name: string;
  category: string;
  descriptionMn: string;
  descriptionEn: string;
  url: string;
  searchQuery: string;
}

export const BASE_EXCHANGE_RATE_MNT = 3425;

export const UB_SERVICED_LISTINGS: UBServicedListing[] = [
  {
    id: 'shangri-la-1br',
    name: 'Shangri-La Serviced Residences (1BR)',
    nameMn: 'Шангри-Ла Сервис Резиденс (1 өрөө)',
    district: 'Сүхбаатар',
    districtEn: 'Sukhbaatar',
    locationDetail: 'Olympic Street 19A · Хотын төв А бүс',
    tier: 'Luxury',
    unitType: '1BR',
    areaSqm: 78,
    monthlyUsd: 3750,
    monthlyMinUsd: 3300,
    monthlyMaxUsd: 4200,
    nightlyUsd: 185,
    pricePerSqmUsd: 48.1,
    occupancySummerPct: 91,
    occupancyWinterPct: 74,
    includedServices: [
      'Өдөр бүрийн цэвэрлэгээ',
      '24/7 Консьерж ба харуул',
      'Фитнесс, усан сан, саун',
      'Бүх ашиглалтын зардал (СӨХ, дулаан, цахилгаан)',
      'Газар доорх дулаан зогсоол',
    ],
    targetTenant: 'Дипломат төлөөлөгч, олон улсын байгууллагын удирдлага',
    sourcePortal: 'Shangri-La Official',
    sourceUrl: 'https://www.shangri-la.com/ulaanbaatar/shangrila/about/residences/',
    lastVerified: '2026-12',
  },
  {
    id: 'shangri-la-2br',
    name: 'Shangri-La Serviced Residences (2BR)',
    nameMn: 'Шангри-Ла Сервис Резиденс (2 өрөө)',
    district: 'Сүхбаатар',
    districtEn: 'Sukhbaatar',
    locationDetail: 'Olympic Street 19A · Хотын төв А бүс',
    tier: 'Luxury',
    unitType: '2BR',
    areaSqm: 124,
    monthlyUsd: 5600,
    monthlyMinUsd: 4900,
    monthlyMaxUsd: 6500,
    nightlyUsd: 265,
    pricePerSqmUsd: 45.2,
    occupancySummerPct: 88,
    occupancyWinterPct: 71,
    includedServices: [
      'Өдөр бүрийн цэвэрлэгээ',
      '24/7 Консьерж ба ВИП харуул',
      'Фитнесс, усан сан, хүүхдийн клуб',
      'Ашиглалтын бүх зардал + Өндөр хурдны интернет',
      'Дулаан зогсоол',
    ],
    targetTenant: 'Гүйцэтгэх захирал, элчин сайдын яамны гэр бүл',
    sourcePortal: 'Booking.com',
    sourceUrl: 'https://www.booking.com/searchresults.html?ss=Ulaanbaatar&nflt=ht_id%3D201',
    lastVerified: '2026-12',
  },
  {
    id: 'kempinski-2br',
    name: 'Kempinski Khan Palace Residences (2BR)',
    nameMn: 'Кемпински Хаан Палас Резиденс (2 өрөө)',
    district: 'Баянзүрх',
    districtEn: 'Bayanzurkh',
    locationDetail: 'Peace Avenue East · 13-р хороолол',
    tier: 'Luxury',
    unitType: '2BR',
    areaSqm: 112,
    monthlyUsd: 4450,
    monthlyMinUsd: 3900,
    monthlyMaxUsd: 5100,
    nightlyUsd: 215,
    pricePerSqmUsd: 39.7,
    occupancySummerPct: 86,
    occupancyWinterPct: 68,
    includedServices: [
      'Өдөр бүрийн хаус-кийпинг',
      '24/7 Зочид буудлын үйлчилгээ',
      'Спа болон фитнесс төв',
      'Иж бүрэн гал тогоо, угаалгын үйлчилгээ',
    ],
    targetTenant: 'Уул уурхай, инженерийн гадаад мэргэжилтэн',
    sourcePortal: 'Kempinski Official',
    sourceUrl: 'https://www.kempinski.com/en/hotel-khan-palace',
    lastVerified: '2026-12',
  },
  {
    id: 'olympic-residence-1br',
    name: 'Olympic Residence Serviced Suites (1BR)',
    nameMn: 'Олимпик Резиденс Сервис (1 өрөө)',
    district: 'Сүхбаатар',
    districtEn: 'Sukhbaatar',
    locationDetail: 'Olympic Street · Хүүхдийн паркийн зүүн талд',
    tier: 'Executive',
    unitType: '1BR',
    areaSqm: 68,
    monthlyUsd: 2650,
    monthlyMinUsd: 2350,
    monthlyMaxUsd: 3000,
    nightlyUsd: 130,
    pricePerSqmUsd: 39.0,
    occupancySummerPct: 89,
    occupancyWinterPct: 76,
    includedServices: [
      '7 хоногт 3 удаа цэвэрлэгээ',
      '24/7 Ресепшн ба шуудан хүлээн авалт',
      'Ашиглалтын зардал, шилэн кабель интернет',
    ],
    targetTenant: 'Санхүү, хөрөнгө оруулалтын зөвлөхүүд',
    sourcePortal: 'RE/MAX Mongolia',
    sourceUrl: 'https://www.remax.mn/en/properties-for-rent',
    lastVerified: '2026-12',
  },
  {
    id: 'blue-sky-studio',
    name: 'Blue Sky Tower Executive Studio',
    nameMn: 'Блю Скай Тауэр Экзекьютив Студио',
    district: 'Сүхбаатар',
    districtEn: 'Sukhbaatar',
    locationDetail: 'Peace Avenue 17 · Сүхбаатарын талбайн урд',
    tier: 'Executive',
    unitType: 'Studio',
    areaSqm: 54,
    monthlyUsd: 2450,
    monthlyMinUsd: 2150,
    monthlyMaxUsd: 2800,
    nightlyUsd: 125,
    pricePerSqmUsd: 45.4,
    occupancySummerPct: 90,
    occupancyWinterPct: 75,
    includedServices: [
      'Өдөр бүрийн цэвэрлэгээ ба цагаан хэрэглэл солилт',
      'Бизнес лоунж, өглөөний цайны сонголт',
      'Усан сан, фитнесс эрх',
    ],
    targetTenant: 'Богино болон дунд хугацааны бизнес зочид',
    sourcePortal: 'Booking.com',
    sourceUrl: 'https://www.booking.com/searchresults.html?ss=Blue+Sky+Ulaanbaatar',
    lastVerified: '2026-12',
  },
  {
    id: 'river-garden-3br',
    name: 'River Garden Corporate Serviced Villa/Apt (3BR)',
    nameMn: 'Ривер Гарден Корпорейт Апартмент (3 өрөө)',
    district: 'Хан-Уул',
    districtEn: 'Khan-Uul',
    locationDetail: 'Marshal Bridge · Ногоон бүс, цэвэр агаар',
    tier: 'Executive',
    unitType: '3BR',
    areaSqm: 145,
    monthlyUsd: 3650,
    monthlyMinUsd: 3200,
    monthlyMaxUsd: 4300,
    nightlyUsd: 170,
    pricePerSqmUsd: 25.2,
    occupancySummerPct: 87,
    occupancyWinterPct: 79,
    includedServices: [
      '7 хоногт 2 удаа их цэвэрлэгээ',
      '2 дулаан зогсоол',
      'СӨХ, халаалт, интернет багтсан',
      'Хүүхдийн тоглоомын талбай, хаалттай хотхон',
    ],
    targetTenant: 'Олон улсын сургуультай гэр бүл, төслийн менежер',
    sourcePortal: 'Unegui.mn',
    sourceUrl: 'https://www.unegui.mn/l-hdlh/l-hdlh-treesllne/oron-suuts/',
    lastVerified: '2026-12',
  },
  {
    id: 'regency-1br',
    name: 'Regency Residence Serviced Suite (1BR)',
    nameMn: 'Реженси Резиденс Сервис Суит (1 өрөө)',
    district: 'Сүхбаатар',
    districtEn: 'Sukhbaatar',
    locationDetail: 'Olympic Corridor · Элчингийн гудамж',
    tier: 'Mid-Tier',
    unitType: '1BR',
    areaSqm: 62,
    monthlyUsd: 1850,
    monthlyMinUsd: 1600,
    monthlyMaxUsd: 2150,
    nightlyUsd: 88,
    pricePerSqmUsd: 29.8,
    occupancySummerPct: 84,
    occupancyWinterPct: 70,
    includedServices: [
      '7 хоногт 2 удаа цэвэрлэгээ',
      'Ашиглалтын тогтмол зардал багтсан',
      '24 цагийн харуул хамгаалалт',
    ],
    targetTenant: 'Олон улсын байгууллагын ажилтан, төслийн зөвлөх',
    sourcePortal: 'Unegui.mn',
    sourceUrl: 'https://www.unegui.mn/l-hdlh/l-hdlh-treesllne/',
    lastVerified: '2026-12',
  },
  {
    id: 'holiday-inn-studio',
    name: 'Sambuu Business Extended Stay Studio',
    nameMn: 'Самбуу Бизнес Экстендед Студио',
    district: 'Чингэлтэй',
    districtEn: 'Chingeltei',
    locationDetail: 'Sambuu Street · Засгийн газрын ордны хойно',
    tier: 'Mid-Tier',
    unitType: 'Studio',
    areaSqm: 44,
    monthlyUsd: 1580,
    monthlyMinUsd: 1380,
    monthlyMaxUsd: 1850,
    nightlyUsd: 78,
    pricePerSqmUsd: 35.9,
    occupancySummerPct: 85,
    occupancyWinterPct: 67,
    includedServices: [
      '7 хоногт 3 удаа цэвэрлэгээ',
      'Ко-воркинг хэсэг, өндөр хурдны Wi-Fi',
      'Угаалга, индүүдлэгийн өрөө',
    ],
    targetTenant: 'Бизнес аялагч, технологийн гэрээт мэргэжилтэн',
    sourcePortal: 'Booking.com',
    sourceUrl: 'https://www.booking.com/city/mn/ulaanbaatar.html',
    lastVerified: '2026-12',
  },
  {
    id: 'zaisan-buddha-2br',
    name: 'Zaisan Vista Serviced Apartment (2BR)',
    nameMn: 'Зайсан Виста Сервис Апартмент (2 өрөө)',
    district: 'Хан-Уул',
    districtEn: 'Khan-Uul',
    locationDetail: 'Zaisan Hill Corridor · Зайсан толгой орчим',
    tier: 'Mid-Tier',
    unitType: '2BR',
    areaSqm: 86,
    monthlyUsd: 1950,
    monthlyMinUsd: 1700,
    monthlyMaxUsd: 2300,
    nightlyUsd: 92,
    pricePerSqmUsd: 22.7,
    occupancySummerPct: 82,
    occupancyWinterPct: 73,
    includedServices: [
      '7 хоногт 1-2 удаа цэвэрлэгээ',
      'Цэвэр агаарын бүс, фитнесс хөнгөлөлт',
      'Бүрэн тавилга, угаалгын машин',
    ],
    targetTenant: 'Урт хугацааны гадаад ба дотоод түрээслэгч',
    sourcePortal: 'Airbnb UB',
    sourceUrl: 'https://www.airbnb.com/s/Ulaanbaatar--Mongolia/homes',
    lastVerified: '2026-12',
  },
  {
    id: 'khansvill-1br',
    name: 'Khansvill & Japan Town Serviced Unit (1BR)',
    nameMn: 'Хансвилл ба Жапан Таун Сервис (1 өрөө)',
    district: 'Хан-Уул',
    districtEn: 'Khan-Uul',
    locationDetail: 'Home Plaza · Наадам төвийн орчим',
    tier: 'Mid-Tier',
    unitType: '1BR',
    areaSqm: 58,
    monthlyUsd: 1280,
    monthlyMinUsd: 1100,
    monthlyMaxUsd: 1500,
    nightlyUsd: 62,
    pricePerSqmUsd: 22.1,
    occupancySummerPct: 83,
    occupancyWinterPct: 72,
    includedServices: [
      '2 долоо хоногт 1 удаа цэвэрлэгээ',
      'Шилэн кабель интернет + СӨХ багтсан',
      'Ажлын ширээ, эргономик орчин',
    ],
    targetTenant: 'Гадаадын инженер, багш, дижитал номад',
    sourcePortal: 'Unegui.mn',
    sourceUrl: 'https://www.unegui.mn/l-hdlh/l-hdlh-treesllne/oron-suuts/',
    lastVerified: '2026-12',
  },
  {
    id: 'grand-plaza-studio',
    name: 'Peace Avenue West Business Studio',
    nameMn: 'Энхтайваны өргөн чөлөө Баруун Студио',
    district: 'Баянгол',
    districtEn: 'Bayangol',
    locationDetail: 'Grand Plaza Corridor · Баруун 4 зам',
    tier: 'Budget',
    unitType: 'Studio',
    areaSqm: 38,
    monthlyUsd: 920,
    monthlyMinUsd: 780,
    monthlyMaxUsd: 1080,
    nightlyUsd: 46,
    pricePerSqmUsd: 24.2,
    occupancySummerPct: 79,
    occupancyWinterPct: 64,
    includedServices: [
      '7 хоногт 1 удаа цэвэрлэгээ',
      'Wi-Fi ба суурь хэрэглээний төлбөр багтсан',
      'Ресепшн ба цахилгаан шатны чип',
    ],
    targetTenant: 'Богино хугацааны зочид, орон нутгийн бизнес аялагч',
    sourcePortal: 'Airbnb UB',
    sourceUrl: 'https://www.airbnb.com/s/Ulaanbaatar--Mongolia/homes',
    lastVerified: '2026-12',
  },
  {
    id: 'ikh-mongol-1br',
    name: 'Ikh Mongol Residence Serviced Flat (1BR)',
    nameMn: 'Их Монгол Резиденс Сервис (1 өрөө)',
    district: 'Баянзүрх',
    districtEn: 'Bayanzurkh',
    locationDetail: 'National Park North · Үндэсний цэцэрлэгт хүрээлэн',
    tier: 'Budget',
    unitType: '1BR',
    areaSqm: 52,
    monthlyUsd: 1050,
    monthlyMinUsd: 880,
    monthlyMaxUsd: 1250,
    nightlyUsd: 52,
    pricePerSqmUsd: 20.2,
    occupancySummerPct: 80,
    occupancyWinterPct: 65,
    includedServices: [
      '7 хоногт 1 удаа цэвэрлэгээ',
      'Парк руу шууд гарах гарц, ногоон бүс',
      'Интернет болон суурь урсгал зардал',
    ],
    targetTenant: 'Дунд хугацааны түрээслэгч, олон улсын зочид',
    sourcePortal: 'Unegui.mn',
    sourceUrl: 'https://www.unegui.mn/l-hdlh/l-hdlh-treesllne/oron-suuts/',
    lastVerified: '2026-12',
  },
];

export const DISTRICT_BENCHMARKS: DistrictBenchmark[] = [
  {
    district: 'Сүхбаатар',
    districtEn: 'Sukhbaatar (CBD)',
    corridor: 'Olympic St · Peace Ave · Embassy Zone',
    avgMonthlyUsd: 3260,
    avgNightlyUsd: 159,
    avgPerSqmUsd: 41.5,
    avgOccupancyPct: 81,
    supplySharePct: 44,
    yoyChangePct: 8.4,
  },
  {
    district: 'Хан-Уул',
    districtEn: 'Khan-Uul (Zaisan / River)',
    corridor: 'River Garden · Zaisan · Naadam Center',
    avgMonthlyUsd: 2290,
    avgNightlyUsd: 108,
    avgPerSqmUsd: 23.3,
    avgOccupancyPct: 79,
    supplySharePct: 29,
    yoyChangePct: 11.2,
  },
  {
    district: 'Баянзүрх',
    districtEn: 'Bayanzurkh (East)',
    corridor: 'Kempinski · National Park North',
    avgMonthlyUsd: 2750,
    avgNightlyUsd: 134,
    avgPerSqmUsd: 30.0,
    avgOccupancyPct: 75,
    supplySharePct: 13,
    yoyChangePct: 5.8,
  },
  {
    district: 'Чингэлтэй',
    districtEn: 'Chingeltei (Business Core)',
    corridor: 'Sambuu St · Government North',
    avgMonthlyUsd: 1580,
    avgNightlyUsd: 78,
    avgPerSqmUsd: 35.9,
    avgOccupancyPct: 76,
    supplySharePct: 8,
    yoyChangePct: 6.1,
  },
  {
    district: 'Баянгол',
    districtEn: 'Bayangol (West)',
    corridor: 'Grand Plaza · Peace Ave West',
    avgMonthlyUsd: 920,
    avgNightlyUsd: 46,
    avgPerSqmUsd: 24.2,
    avgOccupancyPct: 72,
    supplySharePct: 6,
    yoyChangePct: 4.3,
  },
];

export const SEASONAL_TREND_DATA: MonthlyTrendPoint[] = [
  { month: 'Jan', monthMn: '1-р сар', luxuryUsd: 4250, executiveUsd: 2580, midTierUsd: 1420, occupancyPct: 66 },
  { month: 'Feb', monthMn: '2-р сар', luxuryUsd: 4280, executiveUsd: 2600, midTierUsd: 1440, occupancyPct: 68 },
  { month: 'Mar', monthMn: '3-р сар', luxuryUsd: 4380, executiveUsd: 2690, midTierUsd: 1490, occupancyPct: 72 },
  { month: 'Apr', monthMn: '4-р сар', luxuryUsd: 4520, executiveUsd: 2780, midTierUsd: 1560, occupancyPct: 76 },
  { month: 'May', monthMn: '5-р сар', luxuryUsd: 4720, executiveUsd: 2920, midTierUsd: 1660, occupancyPct: 82 },
  { month: 'Jun', monthMn: '6-р сар', luxuryUsd: 4980, executiveUsd: 3120, midTierUsd: 1790, occupancyPct: 88 },
  { month: 'Jul', monthMn: '7-р сар', luxuryUsd: 5250, executiveUsd: 3290, midTierUsd: 1920, occupancyPct: 92 },
  { month: 'Aug', monthMn: '8-р сар', luxuryUsd: 5180, executiveUsd: 3210, midTierUsd: 1860, occupancyPct: 90 },
  { month: 'Sep', monthMn: '9-р сар', luxuryUsd: 4860, executiveUsd: 3010, midTierUsd: 1730, occupancyPct: 84 },
  { month: 'Oct', monthMn: '10-р сар', luxuryUsd: 4620, executiveUsd: 2850, midTierUsd: 1620, occupancyPct: 77 },
  { month: 'Nov', monthMn: '11-р сар', luxuryUsd: 4410, executiveUsd: 2710, midTierUsd: 1510, occupancyPct: 71 },
  { month: 'Dec', monthMn: '12-р сар', luxuryUsd: 4480, executiveUsd: 2760, midTierUsd: 1550, occupancyPct: 73 },
];

export const LIVE_DATA_PORTALS: LiveDataPortal[] = [
  {
    id: 'unegui',
    name: 'Unegui.mn — Орон сууц түрээс',
    category: 'Дотоодын зах зээл',
    descriptionMn: 'Улаанбаатарын бодит цагийн урт болон дунд хугацааны түрээсийн шууд зарууд',
    descriptionEn: 'Real-time local monthly & corporate rental listings in Ulaanbaatar',
    url: 'https://www.unegui.mn/l-hdlh/l-hdlh-treesllne/oron-suuts/',
    searchQuery: 'Ulaanbaatar serviced apartment monthly rent price Unegui',
  },
  {
    id: 'booking',
    name: 'Booking.com — Ulaanbaatar Aparthotels',
    category: 'Олон улсын суваг',
    descriptionMn: 'Хоногийн болон сарын сервис апартмент, апарт-отелийн шууд тариф',
    descriptionEn: 'Nightly & extended-stay serviced apartment rates in Ulaanbaatar',
    url: 'https://www.booking.com/searchresults.html?ss=Ulaanbaatar&nflt=ht_id%3D201',
    searchQuery: 'Ulaanbaatar serviced apartments aparthotel nightly rate Booking.com',
  },
  {
    id: 'airbnb',
    name: 'Airbnb — Ulaanbaatar Monthly Stays',
    category: 'Богино ба дунд хугацаа',
    descriptionMn: 'Хотын төв болон Зайсангийн тавилгатай, үйлчилгээтэй байрны үнэ',
    descriptionEn: 'Furnished & serviced monthly stays across CBD and Zaisan',
    url: 'https://www.airbnb.com/s/Ulaanbaatar--Mongolia/homes',
    searchQuery: 'Ulaanbaatar furnished serviced apartment Airbnb monthly price',
  },
  {
    id: 'remax',
    name: 'RE/MAX Mongolia — Corporate Leasing',
    category: 'Корпорейт зуучлал',
    descriptionMn: 'Гадаадын мэргэжилтэн, дипломат ажилтнуудад зориулсан дээд зэрэглэлийн түрээс',
    descriptionEn: 'Expat & diplomatic residential leasing benchmarks',
    url: 'https://www.remax.mn/en/properties-for-rent',
    searchQuery: 'REMAX Mongolia Ulaanbaatar luxury serviced apartment rent USD',
  },
  {
    id: 'shangrila',
    name: 'Shangri-La Serviced Residences UB',
    category: 'Албан ёсны резиденс',
    descriptionMn: 'Сүхбаатар дүүргийн А бүсийн 5 одтой сервис резиденсийн шууд мэдээлэл',
    descriptionEn: 'Flagship 5-star serviced residence in downtown Ulaanbaatar',
    url: 'https://www.shangri-la.com/ulaanbaatar/shangrila/about/residences/',
    searchQuery: 'Shangri-La Residences Ulaanbaatar monthly rent price',
  },
];
