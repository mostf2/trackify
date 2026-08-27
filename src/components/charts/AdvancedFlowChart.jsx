import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer, ComposedChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ReferenceLine, Brush,
} from 'recharts';
import { Icon } from '../../icons/IconSprite';
import { useApp } from '../../context/AppContext';
import { GRANULARITY_DEFS, RANGE_DEFS, getRangeStart } from '../../utils/dates';
import { bucketTransactions, extendBucketDates, projectSeries, average } from '../../utils/aggregate';
import { fmtAxis, fmtMAD } from '../../utils/format';
import '../../styles/flowchart.css';

export const FLOW_SERIES = [
  { key: 'income', label: 'المداخيل', legendLabel: 'المداخيل', optionLabel: 'منحنى المداخيل (أخضر نيون)', color: '#00e676' },
  { key: 'expenses', label: 'المخارج والمصاريف', legendLabel: 'المخارج والمصاريف', optionLabel: 'منحنى المخارج والمصاريف (أحمر وردي)', color: '#ff3d5a' },
  { key: 'netFlow', label: 'صافي الفائض والتدفق', legendLabel: 'صافي الفائض', optionLabel: 'منحنى صافي الفائض والتدفق (أزرق بنفسجي)', color: '#7c6cff' },
  { key: 'cumulative', label: 'الرصيد التراكمي', legendLabel: 'الرصيد التراكمي', optionLabel: 'منحنى الرصيد التراكمي (ذهبي)', color: '#ffd700' },
];

const CURVE_TYPES = [
  { value: 'monotone', label: 'نسبي ناعم (Monotone)' },
  { value: 'linear', label: 'خطي مستقيم (Linear)' },
  { value: 'natural', label: 'طبيعي (Natural)' },
  { value: 'step', label: 'متدرج (Step)' },
];

function CustomTooltip({ active, payload, label, visibleSeries, showBudgetCeiling, budgetCeiling }) {
  if (!active || !payload || !payload.length) return null;
  const rows = FLOW_SERIES.filter((s) => visibleSeries[s.key]).map((s) => {
    const actual = payload.find((p) => p.dataKey === s.key && p.value != null);
    const proj = payload.find((p) => p.dataKey === `${s.key}_proj` && p.value != null);
    const entry = actual || proj;
    if (!entry) return null;
    return { ...s, value: entry.value, isProjected: !actual && !!proj };
  }).filter(Boolean);
  if (!rows.length) return null;

  return (
    <div className="flow-tooltip" dir="rtl">
      <div className="flow-tooltip-date">{label}</div>
      {rows.map((r) => (
        <div className="flow-tooltip-row" key={r.key}>
          <span className="name">
            <span className="swatch" style={{ background: r.color }} />
            {r.label}{r.isProjected ? ' (متوقع)' : ''}
          </span>
          <span className="val">{fmtMAD(r.value)}</span>
        </div>
      ))}
      {showBudgetCeiling && (
        <div className="flow-tooltip-ceiling">سقف الميزانية: {fmtMAD(budgetCeiling)} MAD</div>
      )}
    </div>
  );
}

function CeilingLabel({ viewBox, value }) {
  if (!viewBox) return null;
  const { x, y } = viewBox;
  return (
    <g>
      <text x={x + 8} y={y - 6} fill="var(--red)" fontFamily="var(--mono)" fontSize="10" fontWeight="700" letterSpacing="0.5">
        سقف الميزانية — {fmtMAD(value)} د.م
      </text>
    </g>
  );
}

export default function AdvancedFlowChart({
  transactions,
  anchorEnd,
  earliestAvailable,
  title = 'مبيان المقارنة وتدفق السيولة المالية',
  subtitle = 'تابع مسار المداخيل مقابل المصاريف في الزمن الحقيقي مع منحنيات النمو والفائض المالي',
  periodLabel,
  defaultOptionsOpen = false,
  defaultRange = '30d',
  defaultGranularity = 'day',
  defaultCurveType = 'monotone',
  defaultShowPredictions = false,
  defaultShowBudgetCeiling = true,
  defaultShowAverageLines = false,
  defaultShowBrush = false,
  defaultShowDots = false,
  compact = false,
}) {
  const { budgets } = useApp();
  const defaultCeiling = useMemo(() => {
    const sum = budgets.reduce((s, b) => s + b.amount, 0);
    return sum > 0 ? Math.round(sum / 100) * 100 : 8000;
  }, [budgets]);

  const [granularity, setGranularity] = useState(defaultGranularity);
  const [range, setRange] = useState(defaultRange);
  const [optionsOpen, setOptionsOpen] = useState(defaultOptionsOpen);
  const [curveType, setCurveType] = useState(defaultCurveType);
  const [showPredictions, setShowPredictions] = useState(defaultShowPredictions);
  const [showBudgetCeiling, setShowBudgetCeiling] = useState(defaultShowBudgetCeiling);
  const [budgetCeiling, setBudgetCeiling] = useState(defaultCeiling);
  const [showAverageLines, setShowAverageLines] = useState(defaultShowAverageLines);
  const [showBrush, setShowBrush] = useState(defaultShowBrush);
  const [showDots, setShowDots] = useState(defaultShowDots);
  const [visibleSeries, setVisibleSeries] = useState({ income: true, expenses: true, netFlow: true, cumulative: true });

  const toggleSeries = (key) => setVisibleSeries((v) => ({ ...v, [key]: !v[key] }));

  const windowStart = useMemo(
    () => getRangeStart(anchorEnd, range, earliestAvailable),
    [anchorEnd, range, earliestAvailable]
  );

  const points = useMemo(
    () => bucketTransactions(transactions, { start: windowStart, end: anchorEnd, granularity, openingBalance: 0 }),
    [transactions, windowStart, anchorEnd, granularity]
  );

  const chartData = useMemo(() => {
    if (!showPredictions || points.length < 2) return points;
    const horizon = Math.min(12, Math.max(3, Math.round(points.length * 0.25)));
    const future = extendBucketDates(points[points.length - 1].date, granularity, horizon);
    const projected = {};
    FLOW_SERIES.forEach((s) => {
      projected[s.key] = projectSeries(points, s.key, horizon, {
        minZero: s.key === 'income' || s.key === 'expenses',
      });
    });
    const bridgedLast = { ...points[points.length - 1] };
    FLOW_SERIES.forEach((s) => { bridgedLast[`${s.key}_proj`] = bridgedLast[s.key]; });
    const futurePoints = future.map((f, i) => {
      const row = { ...f, isFuture: true };
      FLOW_SERIES.forEach((s) => { row[`${s.key}_proj`] = projected[s.key][i]; });
      return row;
    });
    return [...points.slice(0, -1), bridgedLast, ...futurePoints];
  }, [points, showPredictions, granularity]);

  const seriesAverages = useMemo(() => {
    const out = {};
    FLOW_SERIES.forEach((s) => { out[s.key] = average(points.map((p) => p[s.key])); });
    return out;
  }, [points]);

  const footerStats = useMemo(() => {
    const last = points[points.length - 1];
    return {
      avgIncome: seriesAverages.income,
      avgExpense: seriesAverages.expenses,
      endBalance: last ? last.cumulative : 0,
      pointCount: points.length,
    };
  }, [points, seriesAverages]);

  const tickInterval = chartData.length > 11 ? Math.ceil(chartData.length / 9) - 1 : 0;

  return (
    <div className="flow-panel">
      <div className="flow-head">
        <div className="flow-title-wrap">
          <div className="flow-title-ico"><Icon name="chart" size={17} /></div>
          <div>
            <div className="flow-title">
              {title}
              {showPredictions && (
                <span className="flow-ai-badge" style={{ marginRight: 8 }}>
                  <Icon name="sparkle" size={9} style={{ verticalAlign: '-1px', marginLeft: 3 }} />
                  ذكاء مالي
                </span>
              )}
            </div>
            <div className="flow-sub">
              {subtitle}
              {periodLabel && <> — الفترة النشطة: <b style={{ color: 'var(--op-green2)' }}>{periodLabel}</b></>}
            </div>
          </div>
        </div>
        <div className="flow-gran-tabs">
          {Object.entries(GRANULARITY_DEFS).map(([key, def]) => (
            <button key={key} type="button" className={'flow-gran-tab' + (granularity === key ? ' on' : '')} onClick={() => setGranularity(key)}>
              {def.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flow-range-row">
        {Object.entries(RANGE_DEFS).map(([key, def]) => (
          <button key={key} type="button" className={'flow-range-btn' + (range === key ? ' on' : '')} onClick={() => setRange(key)}>
            {def.label}
          </button>
        ))}
        <div className="flow-range-spacer" />
        <button type="button" className={'flow-options-btn' + (optionsOpen ? ' on' : '')} onClick={() => setOptionsOpen((o) => !o)}>
          <Icon name="gear" size={13} />
          خيارات العرض والميزات
          <Icon name="dash" size={9} className="chev" style={{ display: 'none' }} />
          <svg className="chev" width="10" height="10" viewBox="0 0 20 20"><path d="M4 7l6 6 6-6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>

      {optionsOpen && (
        <div className="flow-options-panel">
          <div>
            <div className="flow-opt-col-title">// الميزات والخطوط المرجعية</div>

            <div className="flow-opt-row">
              <label className="flow-opt-label" htmlFor="flow-curve">نوع والسياقية المنحى:</label>
              <select id="flow-curve" className="flow-select" value={curveType} onChange={(e) => setCurveType(e.target.value)}>
                {CURVE_TYPES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>

            <div className="flow-opt-row">
              <label className="flow-opt-label" htmlFor="opt-predict">
                <input id="opt-predict" type="checkbox" className="flow-check" checked={showPredictions} onChange={() => setShowPredictions((v) => !v)} />
                التوقعات المستقبلية الذكية
              </label>
              <span className="flow-ai-badge">ذكاء مالي</span>
            </div>

            <div className="flow-opt-row">
              <label className="flow-opt-label" htmlFor="opt-ceiling">
                <input id="opt-ceiling" type="checkbox" className="flow-check" checked={showBudgetCeiling} onChange={() => setShowBudgetCeiling((v) => !v)} />
                خط سقف الميزانية الشهري
              </label>
            </div>
            {showBudgetCeiling && (
              <div className="flow-slider-row">
                <div className="flow-slider-val">
                  <span>حد سقف الميزانية الشهري</span>
                  <span>{fmtMAD(budgetCeiling)} MAD</span>
                </div>
                <input
                  type="range" min={1000} max={30000} step={500}
                  value={budgetCeiling}
                  onChange={(e) => setBudgetCeiling(Number(e.target.value))}
                />
              </div>
            )}

            <div className="flow-opt-row">
              <label className="flow-opt-label" htmlFor="opt-avg">
                <input id="opt-avg" type="checkbox" className="flow-check" checked={showAverageLines} onChange={() => setShowAverageLines((v) => !v)} />
                خطوط المتوسط الحسابي للفترة
              </label>
            </div>

            <div className="flow-opt-row">
              <label className="flow-opt-label" htmlFor="opt-brush">
                <input id="opt-brush" type="checkbox" className="flow-check" checked={showBrush} onChange={() => setShowBrush((v) => !v)} />
                شريط التمرير والتقريب الزمني (Zoom Brush)
              </label>
            </div>

            <div className="flow-opt-row">
              <label className="flow-opt-label" htmlFor="opt-dots">
                <input id="opt-dots" type="checkbox" className="flow-check" checked={showDots} onChange={() => setShowDots((v) => !v)} />
                إبراز نقاط البيانات والدوائر التفاعلية
              </label>
            </div>
          </div>

          <div>
            <div className="flow-opt-col-title">// الخطوط والمسارات المعروضة</div>
            {FLOW_SERIES.map((s) => (
              <div className="flow-opt-row" key={s.key}>
                <label className="flow-opt-label" htmlFor={`opt-series-${s.key}`}>
                  <input id={`opt-series-${s.key}`} type="checkbox" className="flow-check" checked={visibleSeries[s.key]} onChange={() => toggleSeries(s.key)} />
                  <span className="dot" style={{ background: s.color }} />
                  {s.optionLabel}
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flow-legend">
        {FLOW_SERIES.map((s) => (
          <div
            key={s.key}
            className={'flow-legend-pill' + (visibleSeries[s.key] ? ' on' : ' off')}
            onClick={() => toggleSeries(s.key)}
          >
            <span className="flow-legend-dot" style={{ background: s.color, color: s.color }} />
            {s.legendLabel}
          </div>
        ))}
      </div>

      <div className="flow-body">
        <div className={'flow-body-inner' + (compact ? ' compact' : '')}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 14, right: 18, left: 4, bottom: 0 }}>
              <CartesianGrid stroke="rgba(0,230,118,0.07)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: 'var(--t4)', fontFamily: 'var(--mono)', fontSize: 10 }}
                axisLine={{ stroke: 'rgba(0,230,118,0.12)' }}
                tickLine={false}
                interval={tickInterval}
                minTickGap={18}
              />
              <YAxis
                tick={{ fill: 'var(--t4)', fontFamily: 'var(--mono)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={fmtAxis}
                width={64}
              />
              <Tooltip
                content={<CustomTooltip visibleSeries={visibleSeries} showBudgetCeiling={showBudgetCeiling} budgetCeiling={budgetCeiling} />}
                cursor={{ stroke: 'var(--op-dim)', strokeDasharray: '3 3' }}
              />

              {showBudgetCeiling && (
                <ReferenceLine
                  y={budgetCeiling}
                  stroke="var(--red)"
                  strokeDasharray="7 5"
                  strokeWidth={1.4}
                  ifOverflow="extendDomain"
                  label={<CeilingLabel value={budgetCeiling} />}
                />
              )}

              {showAverageLines && FLOW_SERIES.filter((s) => visibleSeries[s.key]).map((s) => (
                <ReferenceLine
                  key={`avg-${s.key}`}
                  y={seriesAverages[s.key]}
                  stroke={s.color}
                  strokeOpacity={0.45}
                  strokeDasharray="2 4"
                  strokeWidth={1.2}
                />
              ))}

              {FLOW_SERIES.map((s) => visibleSeries[s.key] && (
                <Line
                  key={s.key}
                  type={curveType}
                  dataKey={s.key}
                  name={s.label}
                  stroke={s.color}
                  strokeWidth={2.1}
                  dot={showDots ? { r: 3, strokeWidth: 1, fill: s.color, stroke: 'var(--card)' } : false}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: 'var(--card)', fill: s.color }}
                  isAnimationActive
                  animationDuration={550}
                  connectNulls={false}
                />
              ))}

              {showPredictions && FLOW_SERIES.map((s) => visibleSeries[s.key] && (
                <Line
                  key={`${s.key}_proj`}
                  type={curveType}
                  dataKey={`${s.key}_proj`}
                  name={`${s.label} (متوقع)`}
                  stroke={s.color}
                  strokeWidth={1.8}
                  strokeDasharray="5 5"
                  strokeOpacity={0.65}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 1, stroke: 'var(--card)', fill: s.color }}
                  isAnimationActive
                  animationDuration={550}
                  connectNulls={false}
                />
              ))}

              {showBrush && (
                <Brush
                  dataKey="label"
                  height={22}
                  travellerWidth={9}
                  stroke="var(--op-dim)"
                  fill="var(--card2)"
                  tickFormatter={() => ''}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flow-foot">
        <div className="flow-foot-stat"><span className="dot" style={{ background: '#00e676' }} />متوسط الدخل: <b>{fmtMAD(footerStats.avgIncome)} MAD</b></div>
        <div className="flow-foot-stat"><span className="dot" style={{ background: '#ff3d5a' }} />متوسط المصروف: <b>{fmtMAD(footerStats.avgExpense)} MAD</b></div>
        <div className="flow-foot-stat"><span className="dot" style={{ background: '#ffd700' }} />الرصيد التراكمي الحالي: <b>{fmtMAD(footerStats.endBalance)} MAD</b></div>
        <div className="flow-foot-stat">{footerStats.pointCount} نقطة بيانات</div>
      </div>
    </div>
  );
}
