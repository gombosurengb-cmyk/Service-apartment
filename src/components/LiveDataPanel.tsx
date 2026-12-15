import { useState } from 'react';
import {
  ExternalLink,
  Globe,
  Link2,
  Loader2,
  Plus,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import type {
  ApartmentTier,
  DistrictName,
  LiveDataPortal,
  UBServicedListing,
  UnitType,
} from '../data/ubMarketData';
import { formatExactMoney } from './MarketCharts';

export interface LiveResearchResult {
  fetchedAt: string;
  query: string;
  summaryMn: string;
  marketObservations: Array<{ title: string; detail: string }>;
  liveListings: Array<{
    name: string;
    district: DistrictName;
    tier: ApartmentTier;
    unitType: UnitType;
    areaSqm: number;
    monthlyUsd: number;
    nightlyUsd: number;
    sourcePortal: string;
    sourceUrl?: string;
  }>;
  sources: Array<{ title: string; uri: string }>;
}

interface UrlExtractResult {
  url: string;
  fetchedAt: string;
  pageTitle?: string;
  summaryMn?: string;
  extractedItems?: Array<{
    name: string;
    district?: DistrictName;
    tier?: ApartmentTier;
    unitType?: UnitType;
    areaSqm?: number;
    monthlyUsd?: number;
    nightlyUsd?: number;
    notes?: string;
  }>;
}

interface LiveDataPanelProps {
  portals: LiveDataPortal[];
  currency: 'USD' | 'MNT';
  fxRate: number;
  lastResult: LiveResearchResult | null;
  onResult: (res: LiveResearchResult) => void;
  onImportListing: (listing: UBServicedListing) => void;
  importedIds: string[];
}

const VALID_DISTRICTS: DistrictName[] = [
  'Сүхбаатар',
  'Хан-Уул',
  'Баянзүрх',
  'Чингэлтэй',
  'Баянгол',
];
const VALID_TIERS: ApartmentTier[] = ['Luxury', 'Executive', 'Mid-Tier', 'Budget'];
const VALID_UNITS: UnitType[] = ['Studio', '1BR', '2BR', '3BR'];

function normalizeDistrict(d?: string): DistrictName {
  if (d && VALID_DISTRICTS.includes(d as DistrictName)) return d as DistrictName;
  if (d?.toLowerCase().includes('khan') || d?.toLowerCase().includes('zaisan')) return 'Хан-Уул';
  if (d?.toLowerCase().includes('bayan') && d?.toLowerCase().includes('zurkh')) return 'Баянзүрх';
  if (d?.toLowerCase().includes('chingel')) return 'Чингэлтэй';
  if (d?.toLowerCase().includes('gol')) return 'Баянгол';
  return 'Сүхбаатар';
}

function normalizeTier(t?: string): ApartmentTier {
  if (t && VALID_TIERS.includes(t as ApartmentTier)) return t as ApartmentTier;
  return 'Executive';
}

function normalizeUnit(u?: string): UnitType {
  if (u && VALID_UNITS.includes(u as UnitType)) return u as UnitType;
  return '1BR';
}

export function LiveDataPanel({
  portals,
  currency,
  fxRate,
  lastResult,
  onResult,
  onImportListing,
  importedIds,
}: LiveDataPanelProps) {
  const [searchTopic, setSearchTopic] = useState(
    'Ulaanbaatar serviced apartment monthly and nightly rental prices Shangri-La Blue Sky Zaisan Unegui Booking'
  );
  const [focusDistrict, setFocusDistrict] = useState<string>('Бүгд');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [targetUrl, setTargetUrl] = useState(
    'https://www.shangri-la.com/ulaanbaatar/shangrila/about/residences/'
  );
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [extractResult, setExtractResult] = useState<UrlExtractResult | null>(null);

  const runLiveSearch = async (customQuery?: string) => {
    setIsSearching(true);
    setSearchError(null);
    try {
      const resp = await fetch('/api/live-research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: customQuery ?? searchTopic,
          district: focusDistrict,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Шууд хайлт хийхэд алдаа гарлаа.');
      }
      onResult(data as LiveResearchResult);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Сүлжээний алдаа гарлаа.');
    } finally {
      setIsSearching(false);
    }
  };

  const runUrlExtract = async (urlToFetch?: string) => {
    const url = (urlToFetch ?? targetUrl).trim();
    if (!url) return;
    setIsExtracting(true);
    setExtractError(null);
    try {
      const resp = await fetch('/api/fetch-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Холбоосоос мэдээлэл татаж чадсангүй.');
      }
      setExtractResult(data as UrlExtractResult);
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : 'URL таталтын алдаа.');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleAddToTable = (
    item: {
      name: string;
      district?: string;
      tier?: string;
      unitType?: string;
      areaSqm?: number;
      monthlyUsd?: number;
      nightlyUsd?: number;
      sourcePortal?: string;
      sourceUrl?: string;
    },
    idx: number,
    prefix: string
  ) => {
    const id = `${prefix}-${idx}-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}`;
    const area = item.areaSqm && item.areaSqm > 15 ? item.areaSqm : 65;
    const monthly = item.monthlyUsd && item.monthlyUsd > 100 ? item.monthlyUsd : 1850;
    const nightly =
      item.nightlyUsd && item.nightlyUsd > 15
        ? item.nightlyUsd
        : Math.round(monthly / 22);

    const normalized: UBServicedListing = {
      id,
      name: item.name,
      nameMn: item.name,
      district: normalizeDistrict(item.district),
      districtEn: normalizeDistrict(item.district),
      locationDetail: `${normalizeDistrict(item.district)} · Шууд татсан мэдээлэл`,
      tier: normalizeTier(item.tier),
      unitType: normalizeUnit(item.unitType),
      areaSqm: area,
      monthlyUsd: monthly,
      monthlyMinUsd: Math.round(monthly * 0.9),
      monthlyMaxUsd: Math.round(monthly * 1.12),
      nightlyUsd: nightly,
      pricePerSqmUsd: Math.round((monthly / area) * 10) / 10,
      occupancySummerPct: 85,
      occupancyWinterPct: 72,
      includedServices: ['Шууд вэб эх сурвалжаас татсан шинэчилсэн өгөгдөл'],
      targetTenant: 'Зах зээлийн шууд зар',
      sourcePortal: item.sourcePortal || 'Live Web Source',
      sourceUrl: item.sourceUrl || targetUrl,
      lastVerified: new Date().toISOString().slice(0, 7),
      isLiveFetched: true,
    };

    onImportListing(normalized);
  };

  return (
    <div className="space-y-6">
      {/* Section 1: Real-time Web Search Grounding */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Вебээс бодит цагийн үнийн судалгаа шууд татах
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Google Search-ээр дамжуулан Улаанбаатарын сервис апартментуудын сүүлийн үеийн үнэ ба эх сурвалжийн холбоосыг шууд шүүж авна
            </p>
          </div>
          {lastResult && (
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              Сүүлд татсан: {new Date(lastResult.fetchedAt).toLocaleTimeString()}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-7">
            <input
              type="text"
              value={searchTopic}
              onChange={(e) => setSearchTopic(e.target.value)}
              placeholder="Жишээ: Ulaanbaatar Zaisan serviced apartment monthly rent 2026"
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-700 focus:bg-white"
            />
          </div>
          <div className="lg:col-span-3">
            <select
              value={focusDistrict}
              onChange={(e) => setFocusDistrict(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-700 focus:bg-white"
            >
              <option value="Бүгд">Бүх дүүрэг</option>
              <option value="Сүхбаатар">Сүхбаатар дүүрэг (CBD)</option>
              <option value="Хан-Уул">Хан-Уул дүүрэг (Зайсан / River)</option>
              <option value="Баянзүрх">Баянзүрх дүүрэг</option>
              <option value="Чингэлтэй">Чингэлтэй дүүрэг</option>
            </select>
          </div>
          <div className="lg:col-span-2">
            <button
              type="button"
              onClick={() => runLiveSearch()}
              disabled={isSearching}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {isSearching ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Татаж байна
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Шууд татах
                </>
              )}
            </button>
          </div>
        </div>

        {/* Preset Query Chips (Buttons) */}
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <span className="text-xs text-slate-500">Түргэн хайлт:</span>
          {[
            {
              label: 'Хотын төв (Shangri-La / Blue Sky)',
              q: 'Shangri-La Blue Sky Olympic Residence Ulaanbaatar serviced apartment monthly rent price',
            },
            {
              label: 'Зайсан & River Garden',
              q: 'Ulaanbaatar Zaisan River Garden furnished serviced apartment rent USD',
            },
            {
              label: 'Booking / Airbnb хоногийн үнэ',
              q: 'Ulaanbaatar aparthotel serviced apartment nightly rate Booking.com Airbnb',
            },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setSearchTopic(preset.q);
                runLiveSearch(preset.q);
              }}
              className="px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-700 rounded hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {searchError && (
          <div className="mt-4 p-3.5 bg-red-50 border border-red-200 rounded-md flex items-start gap-2.5 text-sm text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{searchError}</span>
          </div>
        )}

        {isSearching && (
          <div className="mt-6 space-y-3 animate-pulse">
            <div className="h-4 bg-slate-100 rounded w-3/4" />
            <div className="h-4 bg-slate-100 rounded w-1/2" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <div className="h-24 bg-slate-100 rounded" />
              <div className="h-24 bg-slate-100 rounded" />
            </div>
          </div>
        )}

        {!isSearching && lastResult && (
          <div className="mt-6 pt-6 border-t border-slate-200 space-y-6">
            <div>
              <h4 className="text-xs font-semibold text-slate-500 mb-1.5">
                Шууд шинжилгээний дүгнэлт
              </h4>
              <p className="text-sm text-slate-800 leading-relaxed">
                {lastResult.summaryMn}
              </p>
            </div>

            {lastResult.marketObservations.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {lastResult.marketObservations.map((obs, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-md"
                  >
                    <div className="text-xs font-semibold text-slate-900">
                      {obs.title}
                    </div>
                    <div className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {obs.detail}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {lastResult.liveListings.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-slate-900 mb-3">
                  Вэбээс илрүүлсэн үнийн мэдээлэл ({lastResult.liveListings.length})
                </h4>
                <div className="border border-slate-200 rounded-md divide-y divide-slate-200">
                  {lastResult.liveListings.map((item, idx) => {
                    const candidateId = `live-${idx}-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}`;
                    const isAdded = importedIds.includes(candidateId);

                    return (
                      <div
                        key={idx}
                        className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {item.district} · {item.tier} · {item.unitType} ·{' '}
                            {item.areaSqm} м² · {item.sourcePortal}
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <div className="text-right font-mono tabular-nums">
                            <div className="text-sm font-semibold text-slate-900">
                              {formatExactMoney(item.monthlyUsd, currency, fxRate)}/сар
                            </div>
                            <div className="text-xs text-slate-500">
                              {formatExactMoney(item.nightlyUsd, currency, fxRate)}/хоног
                            </div>
                          </div>

                          {item.sourceUrl && (
                            <a
                              href={item.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 text-slate-500 hover:text-blue-700 border border-slate-200 rounded-md"
                              title="Эх сурвалж нээх"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}

                          <button
                            type="button"
                            disabled={isAdded}
                            onClick={() => handleAddToTable(item, idx, 'live')}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                              isAdded
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-900 text-white hover:bg-slate-800'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Нэмэгдсэн
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                Хүснэгтэд нэмэх
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {lastResult.sources.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-slate-500 mb-2">
                  Баталгаажсан веб эх сурвалжууд ({lastResult.sources.length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {lastResult.sources.map((src, i) => (
                    <a
                      key={i}
                      href={src.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-md hover:border-blue-700 hover:text-blue-700 transition-colors"
                    >
                      <span className="truncate font-medium">{src.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Section 2: Direct URL Price Extractor */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            Шууд URL холбоосоор үнэ татах (URL Extractor)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Дурын түрээсийн зар эсвэл резиденсийн веб хуудасны URL оруулж үнийн мэдээллийг шууд задлан авна
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://www.unegui.mn/... эсвэл https://www.booking.com/..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-700 focus:bg-white font-mono text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() => runUrlExtract()}
            disabled={isExtracting}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {isExtracting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Уншиж байна
              </>
            ) : (
              'URL-аас татах'
            )}
          </button>
        </div>

        {extractError && (
          <div className="mt-4 p-3.5 bg-red-50 border border-red-200 rounded-md flex items-start gap-2.5 text-sm text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{extractError}</span>
          </div>
        )}

        {extractResult && (
          <div className="mt-5 pt-5 border-t border-slate-200 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-semibold text-slate-900">
                {extractResult.pageTitle || extractResult.url}
              </div>
              <a
                href={extractResult.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-blue-700 hover:underline shrink-0"
              >
                Хуудас нээх <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            {extractResult.summaryMn && (
              <p className="text-sm text-slate-700 leading-relaxed">
                {extractResult.summaryMn}
              </p>
            )}
            {extractResult.extractedItems && extractResult.extractedItems.length > 0 && (
              <div className="border border-slate-200 rounded-md divide-y divide-slate-200">
                {extractResult.extractedItems.map((item, idx) => {
                  const candidateId = `url-${idx}-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}`;
                  const isAdded = importedIds.includes(candidateId);

                  return (
                    <div
                      key={idx}
                      className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-medium text-slate-900">{item.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {item.district || 'Сүхбаатар'} · {item.unitType || '1BR'} ·{' '}
                          {item.notes || 'Шууд URL-аас задалсан'}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                          {item.monthlyUsd
                            ? `${formatExactMoney(item.monthlyUsd, currency, fxRate)}/сар`
                            : item.nightlyUsd
                              ? `${formatExactMoney(item.nightlyUsd, currency, fxRate)}/хоног`
                              : 'Үнэ тодорхойгүй'}
                        </span>
                        {item.monthlyUsd && (
                          <button
                            type="button"
                            disabled={isAdded}
                            onClick={() =>
                              handleAddToTable(
                                { ...item, sourceUrl: extractResult.url, sourcePortal: 'Direct URL' },
                                idx,
                                'url'
                              )
                            }
                            className="px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded hover:bg-slate-800 disabled:bg-emerald-50 disabled:text-emerald-700"
                          >
                            {isAdded ? 'Нэмэгдсэн' : 'Нэмэх'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Section 3: Direct Market Portal Connections */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            Улаанбаатарын шууд эх сурвалжийн холбоосууд
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Портал руу шууд үсрэх эсвэл тухайн эх сурвалжаас шууд судалгаа татах
          </p>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
          {portals.map((portal) => (
            <div
              key={portal.id}
              className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-sm font-semibold text-slate-900">
                    {portal.name}
                  </span>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-xs text-slate-500">{portal.category}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 pl-6">
                  {portal.descriptionMn}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0 pl-6 md:pl-0">
                <button
                  type="button"
                  onClick={() => {
                    setSearchTopic(portal.searchQuery);
                    runLiveSearch(portal.searchQuery);
                  }}
                  className="px-3 py-1.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  Энэ сувгаас татах
                </button>
                <a
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  Шууд орох
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
