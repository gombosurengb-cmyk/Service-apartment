import { useState } from 'react';
import type {
  DistrictBenchmark,
  DistrictName,
  MonthlyTrendPoint,
  UBServicedListing,
} from '../data/ubMarketData';

interface MarketChartsProps {
  benchmarks: DistrictBenchmark[];
  trends: MonthlyTrendPoint[];
  listings: UBServicedListing[];
  currency: 'USD' | 'MNT';
  fxRate: number;
  selectedDistrict: DistrictName | 'Бүгд';
  onSelectDistrict: (district: DistrictName | 'Бүгд') => void;
}

export function formatMoney(usd: number, currency: 'USD' | 'MNT', fxRate: number): string {
  if (currency === 'USD') {
    return `$${Math.round(usd).toLocaleString('en-US')}`;
  }
  const mnt = Math.round(usd * fxRate);
  if (mnt >= 1_000_000) {
    return `${(mnt / 1_000_000).toFixed(2)} сая ₮`;
  }
  return `${mnt.toLocaleString('en-US')} ₮`;
}

export function formatExactMoney(usd: number, currency: 'USD' | 'MNT', fxRate: number): string {
  if (currency === 'USD') {
    return `$${Math.round(usd).toLocaleString('en-US')}`;
  }
  return `${Math.round(usd * fxRate).toLocaleString('en-US')} ₮`;
}

export function MarketCharts({
  benchmarks,
  trends,
  listings,
  currency,
  fxRate,
  selectedDistrict,
  onSelectDistrict,
}: MarketChartsProps) {
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number>(6); // Default July peak
  const [metricMode, setMetricMode] = useState<'monthly' | 'sqm'>('monthly');

  const maxBenchmarkVal = Math.max(
    ...benchmarks.map((b) => (metricMode === 'monthly' ? b.avgMonthlyUsd : b.avgPerSqmUsd))
  );

  // SVG Seasonal Chart dimensions
  const chartW = 680;
  const chartH = 240;
  const padL = 56;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const maxTrendUsd = 5600;
  const minTrendUsd = 1000;

  const xPos = (idx: number) => padL + (idx / (trends.length - 1)) * innerW;
  const yPos = (val: number) =>
    padT + innerH - ((val - minTrendUsd) / (maxTrendUsd - minTrendUsd)) * innerH;

  const buildPath = (key: 'luxuryUsd' | 'executiveUsd' | 'midTierUsd') =>
    trends
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(pt[key]).toFixed(1)}`)
      .join(' ');

  const activeMonth = trends[hoveredMonthIdx] ?? trends[0];

  // Unit-type breakdown matrix
  const unitTypes: Array<'Studio' | '1BR' | '2BR' | '3BR'> = ['Studio', '1BR', '2BR', '3BR'];
  const unitStats = unitTypes.map((ut) => {
    const matching = listings.filter((l) => l.unitType === ut);
    if (matching.length === 0) {
      return { unitType: ut, count: 0, minUsd: 0, avgUsd: 0, maxUsd: 0, avgSqm: 0 };
    }
    const minUsd = Math.min(...matching.map((m) => m.monthlyMinUsd));
    const maxUsd = Math.max(...matching.map((m) => m.monthlyMaxUsd));
    const avgUsd = Math.round(
      matching.reduce((acc, m) => acc + m.monthlyUsd, 0) / matching.length
    );
    const avgSqm = Math.round(
      matching.reduce((acc, m) => acc + m.areaSqm, 0) / matching.length
    );
    return { unitType: ut, count: matching.length, minUsd, avgUsd, maxUsd, avgSqm };
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: District Pricing Comparison */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Дүүргүүдийн үнийн харьцуулалт
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Дүүрэг дээр дарж хүснэгтийг шүүнэ үү
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => setMetricMode('monthly')}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  metricMode === 'monthly'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Сарын дундаж
              </button>
              <button
                type="button"
                onClick={() => setMetricMode('sqm')}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  metricMode === 'sqm'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                1 м² үнэлгээ
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {benchmarks.map((item) => {
              const rawVal =
                metricMode === 'monthly' ? item.avgMonthlyUsd : item.avgPerSqmUsd;
              const pct = Math.max(8, Math.round((rawVal / maxBenchmarkVal) * 100));
              const isSelected = selectedDistrict === item.district;

              return (
                <button
                  key={item.district}
                  type="button"
                  onClick={() =>
                    onSelectDistrict(isSelected ? 'Бүгд' : item.district)
                  }
                  className={`w-full text-left block group rounded-md p-2 -mx-2 transition-colors ${
                    isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2 mb-1.5">
                    <div className="min-w-0">
                      <span className="text-sm font-semibold text-slate-900">
                        {item.district}
                      </span>
                      <span className="text-xs text-slate-500 ml-2">
                        {item.districtEn}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2.5 shrink-0 font-mono tabular-nums">
                      <span className="text-sm font-semibold text-slate-900">
                        {metricMode === 'monthly'
                          ? formatMoney(item.avgMonthlyUsd, currency, fxRate)
                          : `${formatExactMoney(item.avgPerSqmUsd, currency, fxRate)}/м²`}
                      </span>
                      <span className="text-xs text-emerald-700">
                        +{item.yoyChangePct}% YoY
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-xs overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isSelected ? 'bg-blue-700' : 'bg-slate-800 group-hover:bg-blue-700'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mt-1.5">
                    <span className="truncate">{item.corridor}</span>
                    <span className="font-mono tabular-nums shrink-0 ml-2">
                      Дүүргэлт {item.avgOccupancyPct}% · Нийлүүлэлт {item.supplySharePct}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: 12-Month Seasonal Pricing Curve */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Улирлын үнийн хэлбэлзэл ба Дүүргэлт (12 сар)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Зуны оргил үе (6–9 сар) болон өвлийн улирлын дундаж сарын түрээс
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-blue-700 inline-block" />
                Luxury
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-slate-800 inline-block" />
                Executive
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-emerald-600 inline-block" />
                Mid-Tier
              </span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full min-w-[520px] h-auto select-none"
              role="img"
              aria-label="Улаанбаатар сервис апартментын 12 сарын үнийн муруй"
            >
              {/* Horizontal Grid Lines */}
              {[1500, 2500, 3500, 4500, 5500].map((val) => {
                const y = yPos(val);
                return (
                  <g key={val}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-mono tabular-nums"
                    >
                      ${val.toLocaleString()}
                    </text>
                  </g>
                );
              })}

              {/* Summer Peak Band (Jun - Aug) */}
              <rect
                x={xPos(5)}
                y={padT}
                width={xPos(7) - xPos(5)}
                height={innerH}
                fill="#EFF6FF"
                opacity="0.7"
              />

              {/* Active vertical guide */}
              <line
                x1={xPos(hoveredMonthIdx)}
                y1={padT}
                x2={xPos(hoveredMonthIdx)}
                y2={padT + innerH}
                stroke="#94A3B8"
                strokeWidth="1"
              />

              {/* Trend Lines */}
              <path
                d={buildPath('luxuryUsd')}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="2.25"
              />
              <path
                d={buildPath('executiveUsd')}
                fill="none"
                stroke="#1E293B"
                strokeWidth="2"
              />
              <path
                d={buildPath('midTierUsd')}
                fill="none"
                stroke="#059669"
                strokeWidth="2"
              />

              {/* Interactive Month Nodes & X Labels */}
              {trends.map((pt, idx) => {
                const cx = xPos(idx);
                const isActive = idx === hoveredMonthIdx;
                return (
                  <g
                    key={pt.month}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredMonthIdx(idx)}
                    onClick={() => setHoveredMonthIdx(idx)}
                  >
                    <rect
                      x={cx - innerW / 24}
                      y={padT}
                      width={innerW / 12}
                      height={innerH + padB}
                      fill="transparent"
                    />
                    <circle
                      cx={cx}
                      cy={yPos(pt.luxuryUsd)}
                      r={isActive ? 4.5 : 2.5}
                      fill="#1D4ED8"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx={cx}
                      cy={yPos(pt.executiveUsd)}
                      r={isActive ? 4.5 : 2.5}
                      fill="#1E293B"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx={cx}
                      cy={yPos(pt.midTierUsd)}
                      r={isActive ? 4.5 : 2.5}
                      fill="#059669"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <text
                      x={cx}
                      y={chartH - 10}
                      textAnchor="middle"
                      className={`text-[11px] font-mono ${
                        isActive ? 'fill-slate-900 font-semibold' : 'fill-slate-500'
                      }`}
                    >
                      {pt.month}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Selected Month Readout Bar */}
          <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <div className="text-slate-500">Сонгосон сар</div>
              <div className="font-semibold text-slate-900 mt-0.5 font-mono tabular-nums">
                {activeMonth.monthMn} · Дүүргэлт {activeMonth.occupancyPct}%
              </div>
            </div>
            <div>
              <div className="text-slate-500">Luxury дундаж</div>
              <div className="font-semibold text-blue-700 mt-0.5 font-mono tabular-nums">
                {formatExactMoney(activeMonth.luxuryUsd, currency, fxRate)}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Executive дундаж</div>
              <div className="font-semibold text-slate-900 mt-0.5 font-mono tabular-nums">
                {formatExactMoney(activeMonth.executiveUsd, currency, fxRate)}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Mid-Tier дундаж</div>
              <div className="font-semibold text-emerald-700 mt-0.5 font-mono tabular-nums">
                {formatExactMoney(activeMonth.midTierUsd, currency, fxRate)}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Unit-Type Benchmark Matrix */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            Өрөөний төрлөөр үнийн бүтэц (Сарын тариф)
          </h3>
          <span className="text-xs text-slate-500">
            Бүх зардал (СӨХ, халаалт, интернет, цэвэрлэгээ) багтсан дундаж үнэлгээ
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border border-slate-200 rounded-md">
          {unitStats.map((stat) => (
            <div key={stat.unitType} className="p-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-slate-900 text-sm">
                  {stat.unitType === 'Studio'
                    ? 'Студио'
                    : stat.unitType === '1BR'
                      ? '1 унтлагын өрөө'
                      : stat.unitType === '2BR'
                        ? '2 унтлагын өрөө'
                        : '3 унтлагын өрөө'}
                </span>
                <span className="font-mono tabular-nums">{stat.avgSqm} м² дундаж</span>
              </div>
              <div className="text-2xl font-bold text-slate-900 mt-2 font-mono tabular-nums">
                {formatMoney(stat.avgUsd, currency, fxRate)}
              </div>
              <div className="text-xs text-slate-500 mt-1.5 font-mono tabular-nums">
                Хүрээ: {formatMoney(stat.minUsd, currency, fxRate)} –{' '}
                {formatMoney(stat.maxUsd, currency, fxRate)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
