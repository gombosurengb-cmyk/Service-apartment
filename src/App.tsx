import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Building2,
  Database,
  Globe,
  Menu,
  RefreshCw,
  Table2,
  X,
  ArrowRight,
} from 'lucide-react';
import {
  BASE_EXCHANGE_RATE_MNT,
  DISTRICT_BENCHMARKS,
  LIVE_DATA_PORTALS,
  SEASONAL_TREND_DATA,
  UB_SERVICED_LISTINGS,
  type DistrictName,
  type UBServicedListing,
} from './data/ubMarketData';
import { MarketCharts, formatExactMoney, formatMoney } from './components/MarketCharts';
import { ListingsTable } from './components/ListingsTable';
import { LiveDataPanel, type LiveResearchResult } from './components/LiveDataPanel';
import { DataFeedsPanel } from './components/DataFeedsPanel';

type WorkspaceTab = 'overview' | 'listings' | 'live' | 'feeds';

const STORAGE_IMPORTED_KEY = 'ub_serviced_imported_listings_v1';
const STORAGE_RESEARCH_KEY = 'ub_serviced_last_research_v1';

const TAB_META: Record<WorkspaceTab, { label: string; breadcrumb: string }> = {
  overview: { label: 'Зах зээлийн тойм', breadcrumb: 'Зах зээлийн тойм' },
  listings: { label: 'Үнийн жагсаалт', breadcrumb: 'Үнийн судалгаа & Жагсаалт' },
  live: { label: 'Шууд мэдээлэл татах', breadcrumb: 'Шууд вэб судалгаа & URL' },
  feeds: { label: 'API & Холбоос', breadcrumb: 'Өгөгдлийн суваг & Тооцоолуур' },
};

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [currency, setCurrency] = useState<'USD' | 'MNT'>('USD');
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictName | 'Бүгд'>('Бүгд');

  const [fxRate, setFxRate] = useState<number>(BASE_EXCHANGE_RATE_MNT);
  const [fxSource, setFxSource] = useState<string>('Жишиг ханш');
  const [fxLoading, setFxLoading] = useState<boolean>(false);

  const [heroImgError, setHeroImgError] = useState(false);

  const [importedListings, setImportedListings] = useState<UBServicedListing[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_IMPORTED_KEY);
      return raw ? (JSON.parse(raw) as UBServicedListing[]) : [];
    } catch {
      return [];
    }
  });

  const [lastResearch, setLastResearch] = useState<LiveResearchResult | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_RESEARCH_KEY);
      return raw ? (JSON.parse(raw) as LiveResearchResult) : null;
    } catch {
      return null;
    }
  });

  const fetchFxRate = async () => {
    setFxLoading(true);
    try {
      const resp = await fetch('/api/exchange-rate');
      if (resp.ok) {
        const data = (await resp.json()) as {
          rate: number;
          source: string;
          isLive: boolean;
        };
        if (typeof data.rate === 'number' && data.rate > 1000) {
          setFxRate(data.rate);
          setFxSource(data.isLive ? 'Бодит ханш (Open FX)' : 'Жишиг ханш');
        }
      }
    } catch {
      // Keep current rate quietly
    } finally {
      setFxLoading(false);
    }
  };

  useEffect(() => {
    fetchFxRate();
  }, []);

  const allListings = useMemo(
    () => [...importedListings, ...UB_SERVICED_LISTINGS],
    [importedListings]
  );

  const handleImportListing = (item: UBServicedListing) => {
    setImportedListings((prev) => {
      if (prev.some((x) => x.id === item.id)) return prev;
      const next = [item, ...prev];
      try {
        localStorage.setItem(STORAGE_IMPORTED_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const handleResearchResult = (res: LiveResearchResult) => {
    setLastResearch(res);
    try {
      localStorage.setItem(STORAGE_RESEARCH_KEY, JSON.stringify(res));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleClearImported = () => {
    setImportedListings([]);
    localStorage.removeItem(STORAGE_IMPORTED_KEY);
  };

  // Dynamic KPI summary from active listings
  const kpiSummary = useMemo(() => {
    const pool =
      selectedDistrict === 'Бүгд'
        ? allListings
        : allListings.filter((l) => l.district === selectedDistrict);
    const activePool = pool.length > 0 ? pool : allListings;
    const avgMonthly = Math.round(
      activePool.reduce((s, x) => s + x.monthlyUsd, 0) / activePool.length
    );
    const avgPerSqm =
      Math.round(
        (activePool.reduce((s, x) => s + x.pricePerSqmUsd, 0) / activePool.length) * 10
      ) / 10;
    const avgOcc = Math.round(
      activePool.reduce(
        (s, x) => s + (x.occupancySummerPct + x.occupancyWinterPct) / 2,
        0
      ) / activePool.length
    );

    return {
      avgMonthly,
      avgPerSqm,
      avgOcc,
      count: activePool.length,
    };
  }, [allListings, selectedDistrict]);

  const navItems: Array<{
    id: WorkspaceTab;
    label: string;
    icon: typeof BarChart3;
  }> = [
    { id: 'overview', label: 'Зах зээлийн тойм', icon: BarChart3 },
    { id: 'listings', label: 'Үнийн жагсаалт', icon: Table2 },
    { id: 'live', label: 'Шууд мэдээлэл татах', icon: Globe },
    { id: 'feeds', label: 'API & Холбоос', icon: Database },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Brand Wordmark */}
        <div className="h-16 px-5 flex items-center border-b border-slate-200">
          <button
            type="button"
            onClick={() => {
              setActiveTab('overview');
              setMobileNavOpen(false);
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <Building2 className="w-5 h-5 text-blue-700 shrink-0" />
            <span className="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap">
              UB Serviced Index
            </span>
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'listings' && (
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      active ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {allListings.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* District Quick Scope */}
        <div className="px-4 pt-4 mt-2 border-t border-slate-200">
          <div className="text-xs font-semibold text-slate-400 mb-2">
            Дүүргийн шүүлтүүр
          </div>
          <div className="space-y-0.5">
            {(['Бүгд', 'Сүхбаатар', 'Хан-Уул', 'Баянзүрх', 'Чингэлтэй', 'Баянгол'] as Array<
              DistrictName | 'Бүгд'
            >).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setSelectedDistrict(d);
                  setMobileNavOpen(false);
                }}
                className={`w-full text-left px-2.5 py-1.5 text-xs rounded transition-colors ${
                  selectedDistrict === d
                    ? 'text-blue-700 font-semibold bg-blue-50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {d === 'Бүгд' ? 'Бүх дүүрэг (УБ)' : `${d} дүүрэг`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live FX Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500">Ам.долларын ханш</span>
          <button
            type="button"
            onClick={fetchFxRate}
            disabled={fxLoading}
            className="text-blue-700 hover:underline inline-flex items-center gap-1 font-medium"
          >
            <RefreshCw className={`w-3 h-3 ${fxLoading ? 'animate-spin' : ''}`} />
            Шинэчлэх
          </button>
        </div>
        <div className="text-base font-bold text-slate-900 font-mono tabular-nums">
          1 USD = {fxRate.toLocaleString('en-US')} ₮
        </div>
        <div className="text-[11px] text-slate-500 truncate">{fxSource}</div>
        {importedListings.length > 0 && (
          <button
            type="button"
            onClick={handleClearImported}
            className="w-full text-left text-[11px] text-slate-500 hover:text-red-600 pt-1 border-t border-slate-200"
          >
            Шууд нэмсэн {importedListings.length} мөрийг цэвэрлэх
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="w-64 h-full bg-white border-r border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end p-2 border-b border-slate-100 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-2 text-slate-500"
                aria-label="Цэс хаах"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-8 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
              aria-label="Цэс нээх"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              <span>Улаанбаатар судалгаа</span>
              <span className="mx-2 text-slate-300">/</span>
              <span className="font-semibold text-slate-900">
                {TAB_META[activeTab].breadcrumb}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Segmented Currency Switch */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  currency === 'USD'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                USD ($)
              </button>
              <button
                type="button"
                onClick={() => setCurrency('MNT')}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  currency === 'MNT'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                MNT (₮)
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('live')}
              className="px-4 py-2 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Шууд судалгаа татах
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1320px] w-full mx-auto space-y-6">
          {activeTab === 'overview' && (
            <>
              {/* Editorial Overview Banner */}
              <section className="relative rounded-lg overflow-hidden border border-slate-200 bg-slate-900 min-h-[220px] flex items-end">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/ub_cbd_skyline_1797304898374.jpg"
                    alt="Улаанбаатар хотын төвийн өндөр зэрэглэлийн резиденс барилгууд"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/20" />

                <div className="relative z-10 p-6 sm:p-8 w-full flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                  <div className="max-w-2xl">
                    <div className="text-xs font-medium text-slate-300">
                      Монгол Улс · Улаанбаатар хот · 5 дүүрэг · 4 зэрэглэл
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-white mt-2 tracking-tight [text-wrap:balance]">
                      Улаанбаатар хотын Сервис Апартмент зах зээлийн үнийн судалгаа
                    </h1>
                    <p className="text-sm text-slate-200 mt-2 leading-relaxed">
                      Тавилга, өдөр тутмын цэвэрлэгээ, консьерж болон бүх ашиглалтын зардал багтсан орон сууцны сар болон хоногийн жишиг тариф, улирлын дүүргэлт, шууд мэдээлэл татах эх сурвалжууд.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTab('listings')}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white text-slate-900 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap"
                    >
                      Үнийн хүснэгт үзэх
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('feeds')}
                      className="px-4 py-2 text-xs font-medium border border-white/30 text-white rounded-md hover:bg-white/10 transition-colors whitespace-nowrap"
                    >
                      CSV / JSON холбоос
                    </button>
                  </div>
                </div>
              </section>

              {/* 4-Column KPI Strip */}
              <section className="bg-white border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                <div className="p-5">
                  <div className="text-xs text-slate-500">
                    Дундаж сарын түрээс ({selectedDistrict})
                  </div>
                  <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
                    {formatMoney(kpiSummary.avgMonthly, currency, fxRate)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                    {kpiSummary.count} жишиг обьектийн дундаж
                  </div>
                </div>

                <div className="p-5">
                  <div className="text-xs text-slate-500">1 м² талбайн сарын үнэлгээ</div>
                  <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
                    {formatExactMoney(kpiSummary.avgPerSqm, currency, fxRate)}/м²
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Ашиглалтын зардал багтсан тариф
                  </div>
                </div>

                <div className="p-5">
                  <div className="text-xs text-slate-500">Жилийн дундаж дүүргэлт</div>
                  <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
                    {kpiSummary.avgOcc}%
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Зуны оргил үе (6–9 сар) ~87% хүрдэг
                  </div>
                </div>

                <div className="p-5">
                  <div className="text-xs text-slate-500">Ханшийн зөрүү ба Өсөлт</div>
                  <div className="text-2xl font-bold text-emerald-700 font-mono tabular-nums mt-1.5">
                    +7.8% YoY
                  </div>
                  <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                    Ханш: 1 USD = {fxRate.toLocaleString('en-US')} ₮
                  </div>
                </div>
              </section>

              {/* Charts & Benchmarks */}
              <MarketCharts
                benchmarks={DISTRICT_BENCHMARKS}
                trends={SEASONAL_TREND_DATA}
                listings={allListings}
                currency={currency}
                fxRate={fxRate}
                selectedDistrict={selectedDistrict}
                onSelectDistrict={setSelectedDistrict}
              />

              {/* Summary Preview Table */}
              <section className="bg-white border border-slate-200 rounded-lg p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Гол төлөөлөл болох Сервис Апартментууд
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Бүх жагсаалт болон дэлгэрэнгүй шүүлтүүрийг "Үнийн жагсаалт" хэсгээс харна уу
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('listings')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
                  >
                    Бүх {allListings.length} обьект харах
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                        <th className="py-2.5 pr-4">Нэр</th>
                        <th className="py-2.5 px-3">Дүүрэг · Зэрэглэл</th>
                        <th className="py-2.5 px-3 text-right">Талбай</th>
                        <th className="py-2.5 px-3 text-right">Сарын үнэ</th>
                        <th className="py-2.5 pl-3 text-right">Хоногийн үнэ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {allListings.slice(0, 5).map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="py-2.5 pr-4 font-medium text-slate-900">
                            {item.nameMn}
                          </td>
                          <td className="py-2.5 px-3 text-xs text-slate-600 whitespace-nowrap">
                            {item.district} · {item.tier} · {item.unitType}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                            {item.areaSqm} м²
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                            {formatExactMoney(item.monthlyUsd, currency, fxRate)}
                          </td>
                          <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                            {formatExactMoney(item.nightlyUsd, currency, fxRate)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === 'listings' && (
            <ListingsTable
              listings={allListings}
              currency={currency}
              fxRate={fxRate}
              selectedDistrict={selectedDistrict}
              onSelectDistrict={setSelectedDistrict}
            />
          )}

          {activeTab === 'live' && (
            <LiveDataPanel
              portals={LIVE_DATA_PORTALS}
              currency={currency}
              fxRate={fxRate}
              lastResult={lastResearch}
              onResult={handleResearchResult}
              onImportListing={handleImportListing}
              importedIds={importedListings.map((x) => x.id)}
            />
          )}

          {activeTab === 'feeds' && (
            <DataFeedsPanel
              listings={allListings}
              currency={currency}
              fxRate={fxRate}
            />
          )}
        </main>
      </div>
    </div>
  );
}
