import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ExternalLink,
  Search,
  X,
  Check,
  Building2,
} from 'lucide-react';
import type {
  ApartmentTier,
  DistrictName,
  UBServicedListing,
  UnitType,
} from '../data/ubMarketData';
import { formatExactMoney } from './MarketCharts';

interface ListingsTableProps {
  listings: UBServicedListing[];
  currency: 'USD' | 'MNT';
  fxRate: number;
  selectedDistrict: DistrictName | 'Бүгд';
  onSelectDistrict: (d: DistrictName | 'Бүгд') => void;
}

type SortField = 'monthlyUsd' | 'nightlyUsd' | 'pricePerSqmUsd' | 'areaSqm';

const DISTRICTS: Array<DistrictName | 'Бүгд'> = [
  'Бүгд',
  'Сүхбаатар',
  'Хан-Уул',
  'Баянзүрх',
  'Чингэлтэй',
  'Баянгол',
];

const TIERS: Array<ApartmentTier | 'Бүгд'> = [
  'Бүгд',
  'Luxury',
  'Executive',
  'Mid-Tier',
  'Budget',
];

const UNITS: Array<UnitType | 'Бүгд'> = ['Бүгд', 'Studio', '1BR', '2BR', '3BR'];

export function ListingsTable({
  listings,
  currency,
  fxRate,
  selectedDistrict,
  onSelectDistrict,
}: ListingsTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTier, setSelectedTier] = useState<ApartmentTier | 'Бүгд'>('Бүгд');
  const [selectedUnit, setSelectedUnit] = useState<UnitType | 'Бүгд'>('Бүгд');
  const [sortField, setSortField] = useState<SortField>('monthlyUsd');
  const [sortAsc, setSortAsc] = useState(false);
  const [activeListing, setActiveListing] = useState<UBServicedListing | null>(null);
  const [imgErrorIds, setImgErrorIds] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings
      .filter((item) => {
        if (selectedDistrict !== 'Бүгд' && item.district !== selectedDistrict) {
          return false;
        }
        if (selectedTier !== 'Бүгд' && item.tier !== selectedTier) {
          return false;
        }
        if (selectedUnit !== 'Бүгд' && item.unitType !== selectedUnit) {
          return false;
        }
        if (q) {
          const hay = `${item.name} ${item.nameMn} ${item.locationDetail} ${item.district} ${item.sourcePortal}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const diff = a[sortField] - b[sortField];
        return sortAsc ? diff : -diff;
      });
  }, [listings, selectedDistrict, selectedTier, selectedUnit, searchQuery, sortField, sortAsc]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const getTierImage = (tier: ApartmentTier) => {
    if (tier === 'Luxury' || tier === 'Executive') {
      return '/src/assets/images/ub_luxury_residence_1797304898714.jpg';
    }
    return '/src/assets/images/ub_studio_suite_1797304900172.jpg';
  };

  return (
    <div className="space-y-4">
      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Резиденс, гудамж эсвэл эх сурвалжаар хайх..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:bg-white transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md overflow-x-auto">
              {TIERS.map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setSelectedTier(tier)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    selectedTier === tier
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
              {UNITS.map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setSelectedUnit(u)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    selectedUnit === u
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* District Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1">
            {DISTRICTS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onSelectDistrict(d)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedDistrict === d
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums">
            Нийт {filtered.length} обьект харагдаж байна
          </div>
        </div>
      </div>

      {/* High-Density Pricing Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-900">
              Шүүлтүүрт тохирох мэдээлэл олдсонгүй
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Дүүрэг болон ангиллын шүүлтүүрийг цэвэрлэж дахин шалгана уу.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedTier('Бүгд');
                setSelectedUnit('Бүгд');
                onSelectDistrict('Бүгд');
              }}
              className="mt-4 px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800 transition-colors"
            >
              Шүүлтүүр цэвэрлэх
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4">Обьект ба Байршил</th>
                  <th className="py-3 px-3 whitespace-nowrap">Ангилал · Өрөө</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('areaSqm')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Талбай
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('monthlyUsd')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Сарын үнэ
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('nightlyUsd')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      Хоногийн үнэ
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('pricePerSqmUsd')}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      1 м² / сар
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Дүүргэлт (Зун/Өвөл)</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Эх сурвалж</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setActiveListing(item)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 min-w-[260px]">
                      <div className="font-semibold text-slate-900 leading-snug">
                        {item.nameMn}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {item.district} дүүрэг · {item.locationDetail}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap text-xs text-slate-600">
                      <span className="font-medium text-slate-900">{item.tier}</span>
                      <span className="mx-1.5 text-slate-300">/</span>
                      <span className="font-mono">{item.unitType}</span>
                      {item.isLiveFetched && (
                        <span className="ml-2 text-blue-700 font-medium">· Шууд</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {item.areaSqm} м²
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      <div className="font-semibold text-slate-900">
                        {formatExactMoney(item.monthlyUsd, currency, fxRate)}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {formatExactMoney(item.monthlyMinUsd, currency, fxRate)}–
                        {formatExactMoney(item.monthlyMaxUsd, currency, fxRate)}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {formatExactMoney(item.nightlyUsd, currency, fxRate)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {formatExactMoney(item.pricePerSqmUsd, currency, fxRate)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {item.occupancySummerPct}% / {item.occupancyWinterPct}%
                    </td>
                    <td
                      className="py-3 px-4 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                      >
                        {item.sourcePortal}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Property Research Drawer */}
      {activeListing && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/40 flex justify-end"
          onClick={() => setActiveListing(null)}
        >
          <aside
            className="w-full max-w-lg bg-white h-full overflow-y-auto border-l border-slate-200 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-4 p-6 border-b border-slate-200">
                <div>
                  <div className="text-xs text-slate-500">
                    {activeListing.district} дүүрэг · {activeListing.tier} ·{' '}
                    {activeListing.unitType}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">
                    {activeListing.nameMn}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{activeListing.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveListing(null)}
                  className="p-2 text-slate-400 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
                  aria-label="Хаах"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Architectural Preview */}
              <div className="relative h-48 bg-slate-100 border-b border-slate-200 overflow-hidden">
                {imgErrorIds[activeListing.id] ? (
                  <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-950 flex flex-col items-center justify-center text-white p-6 text-center">
                    <Building2 className="w-8 h-8 text-slate-300 mb-2" />
                    <div className="text-sm font-medium">{activeListing.nameMn}</div>
                  </div>
                ) : (
                  <img
                    src={getTierImage(activeListing.tier)}
                    alt={activeListing.nameMn}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setImgErrorIds((prev) => ({ ...prev, [activeListing.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              {/* Pricing Breakdown */}
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-4 pb-5 border-b border-slate-200">
                  <div>
                    <div className="text-xs text-slate-500">Сарын жишиг түрээс</div>
                    <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                      {formatExactMoney(activeListing.monthlyUsd, currency, fxRate)}
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                      {currency === 'USD'
                        ? `≈ ${Math.round(activeListing.monthlyUsd * fxRate).toLocaleString('en-US')} ₮`
                        : `≈ $${activeListing.monthlyUsd.toLocaleString('en-US')} USD`}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Хоногийн тариф</div>
                    <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                      {formatExactMoney(activeListing.nightlyUsd, currency, fxRate)}
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                      {activeListing.areaSqm} м² ·{' '}
                      {formatExactMoney(activeListing.pricePerSqmUsd, currency, fxRate)}/м²
                    </div>
                  </div>
                </div>

                {/* Specs */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Байршил</span>
                    <span className="text-slate-900 font-medium text-right">
                      {activeListing.locationDetail}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Зорилтот түрээслэгч</span>
                    <span className="text-slate-900 text-right max-w-[260px]">
                      {activeListing.targetTenant}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Зуны / Өвлийн дүүргэлт</span>
                    <span className="text-slate-900 font-mono tabular-nums">
                      {activeListing.occupancySummerPct}% / {activeListing.occupancyWinterPct}%
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Баталгаажуулсан огноо</span>
                    <span className="text-slate-900 font-mono tabular-nums">
                      {activeListing.lastVerified}
                    </span>
                  </div>
                </div>

                {/* Included Services */}
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 mb-2.5">
                    Үнэд багтсан үйлчилгээ ба нөхцөл
                  </h4>
                  <ul className="space-y-2">
                    {activeListing.includedServices.map((svc) => (
                      <li
                        key={svc}
                        className="flex items-start gap-2 text-sm text-slate-700"
                      >
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{svc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Footer Link */}
            <div className="p-6 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
              <div className="text-xs text-slate-500">
                Эх сурвалж: <span className="font-medium text-slate-900">{activeListing.sourcePortal}</span>
              </div>
              <a
                href={activeListing.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                Шууд эх сурвалж нээх
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
