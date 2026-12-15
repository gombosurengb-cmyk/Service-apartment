import { useState } from 'react';
import { Check, Copy, Download, ExternalLink } from 'lucide-react';
import type { ApartmentTier, DistrictName, UBServicedListing } from '../data/ubMarketData';
import { formatExactMoney } from './MarketCharts';

interface DataFeedsPanelProps {
  listings: UBServicedListing[];
  currency: 'USD' | 'MNT';
  fxRate: number;
}

export function DataFeedsPanel({ listings, currency, fxRate }: DataFeedsPanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [calcDistrict, setCalcDistrict] = useState<DistrictName>('Сүхбаатар');
  const [calcTier, setCalcTier] = useState<ApartmentTier>('Executive');
  const [stayMonths, setStayMonths] = useState<number>(6);
  const [includeParking, setIncludeParking] = useState<boolean>(true);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const jsonUrl = `${origin}/api/market-data.json`;
  const csvUrl = `${origin}/api/market-data.csv`;
  const fxApiUrl = `${origin}/api/exchange-rate`;
  const sheetsFormula = `=IMPORTDATA("${csvUrl}")`;

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Matching benchmark for calculator
  const matching = listings.filter(
    (l) => l.district === calcDistrict && l.tier === calcTier
  );
  const fallbackMatching = listings.filter((l) => l.tier === calcTier);
  const pool = matching.length > 0 ? matching : fallbackMatching;
  const avgMonthlyUsd =
    pool.length > 0
      ? Math.round(pool.reduce((s, x) => s + x.monthlyUsd, 0) / pool.length)
      : 2200;

  // Long-stay discount curve (3+ months: -5%, 6+ months: -10%, 12+ months: -15%)
  const discountPct = stayMonths >= 12 ? 15 : stayMonths >= 6 ? 10 : stayMonths >= 3 ? 5 : 0;
  const effectiveMonthlyUsd = Math.round(avgMonthlyUsd * (1 - discountPct / 100));
  const parkingUsd = includeParking ? 120 : 0;
  const totalStayUsd = (effectiveMonthlyUsd + parkingUsd) * stayMonths;

  // Comparison: Equivalent 4-5 star Hotel monthly cost (~nightly * 30 * 0.85)
  const hotelEquivalentMonthly = Math.round(avgMonthlyUsd * 1.48);
  const totalSavingsVsHotel = (hotelEquivalentMonthly - (effectiveMonthlyUsd + parkingUsd)) * stayMonths;

  return (
    <div className="space-y-6">
      {/* Live API & Spreadsheet Endpoints */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Шууд өгөгдөл татах API ба Excel / Google Sheets холбоос
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Доорх шууд холбоосыг ашиглан өгөгдлийг Excel, Google Sheets, Power BI болон дотоод системдээ автоматаар татаж холбоно уу
            </p>
          </div>
          <a
            href="/api/market-data.csv"
            download="ub_serviced_apartments_research.csv"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            CSV файл татах
          </a>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
          {[
            {
              key: 'json',
              title: 'Live JSON Market Feed (REST API)',
              desc: 'Бүх дүүрэг, үнийн ангилал болон бодит ханшийн мэдээллийг JSON бүтцээр шууд татна (?district=...&tier=... шүүлтүүр дэмжинэ)',
              value: jsonUrl,
              href: '/api/market-data.json',
            },
            {
              key: 'csv',
              title: 'Live CSV Data Feed (UTF-8)',
              desc: 'Excel болон мэдээллийн санд шууд импорт хийхэд бэлэн хүснэгтийн суваг',
              value: csvUrl,
              href: '/api/market-data.csv',
            },
            {
              key: 'sheets',
              title: 'Google Sheets шууд холболтын томьёо',
              desc: 'Google Sheets-ийн A1 нүдэнд хуулж тавихад хүснэгт автоматаар дүүрнэ',
              value: sheetsFormula,
            },
            {
              key: 'fx',
              title: 'Live USD/MNT Ханшийн Endpoint',
              desc: 'Тухайн өдрийн ам.доллар болон төгрөгийн бодит хөрвүүлэлтийн API',
              value: fxApiUrl,
              href: '/api/exchange-rate',
            },
          ].map((row) => (
            <div
              key={row.key}
              className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-slate-900">{row.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{row.desc}</div>
                <div className="mt-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded font-mono text-xs text-slate-800 overflow-x-auto whitespace-nowrap">
                  {row.value}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => copyText(row.key, row.value)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-200 text-slate-700 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  {copiedKey === row.key ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Хуулсан
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Хуулах
                    </>
                  )}
                </button>
                {row.href && (
                  <a
                    href={row.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    Шалгах
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Corporate Long-Stay Budget Estimator */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="mb-5">
          <h3 className="text-base font-semibold text-slate-900">
            Байрлах хугацаа ба Корпорейт төсвийн тооцоолуур
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Урт хугацааны хөнгөлөлт болон зочид буудлын жишиг үнэтэй харьцуулсан тооцоолол
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Дүүрэг сонгох
              </label>
              <select
                value={calcDistrict}
                onChange={(e) => setCalcDistrict(e.target.value as DistrictName)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-700"
              >
                <option value="Сүхбаатар">Сүхбаатар (Хотын төв CBD)</option>
                <option value="Хан-Уул">Хан-Уул (Зайсан / Ривер Гарден)</option>
                <option value="Баянзүрх">Баянзүрх (Кемпински / Парк)</option>
                <option value="Чингэлтэй">Чингэлтэй (Самбуугийн гудамж)</option>
                <option value="Баянгол">Баянгол (Энхтайваны өргөн чөлөө баруун)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Зэрэглэл
              </label>
              <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-md">
                {(['Luxury', 'Executive', 'Mid-Tier', 'Budget'] as ApartmentTier[]).map(
                  (t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setCalcTier(t)}
                      className={`py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                        calcTier === t
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-700">Түрээслэх хугацаа</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {stayMonths} сар ({discountPct}% урт хугацааны хөнгөлөлт)
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={24}
                value={stayMonths}
                onChange={(e) => setStayMonths(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={includeParking}
                onChange={(e) => setIncludeParking(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
              />
              <span>Дулаан зогсоол нэмэх (+$120/сар)</span>
            </label>
          </div>

          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-md p-6 flex flex-col justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-5 border-b border-slate-200">
              <div>
                <div className="text-xs text-slate-500">Сарын цэвэр зардал (хөнгөлөлттэй)</div>
                <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                  {formatExactMoney(effectiveMonthlyUsd + parkingUsd, currency, fxRate)}
                </div>
                <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                  Суурь үнэ: {formatExactMoney(avgMonthlyUsd, currency, fxRate)} · -{discountPct}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">
                  Нийт гэрээний дүн ({stayMonths} сар)
                </div>
                <div className="text-2xl font-bold text-blue-700 font-mono tabular-nums mt-1">
                  {formatExactMoney(totalStayUsd, currency, fxRate)}
                </div>
                <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                  Ханш: 1 USD = {fxRate.toLocaleString('en-US')} MNT
                </div>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="text-slate-600">
                Ижил түвшний зочид буудлын өрөөтэй харьцуулбал:
              </span>
              <span className="font-mono tabular-nums font-semibold text-emerald-700">
                Нийт {formatExactMoney(totalSavingsVsHotel, currency, fxRate)} хэмнэнэ
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
