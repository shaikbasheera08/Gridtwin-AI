import {
  BarChart3,
  Calendar,
  Flame,
  IndianRupee,
  PiggyBank,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, DemoBanner, StatCard, StatusBadge, formatInr } from '../components/ui/Primitives';
import { useBuilding } from '../context/BuildingContext';

const TOOLTIP_STYLE = {
  backgroundColor: '#0F172A',
  border: '1px solid rgba(148,163,184,0.2)',
  borderRadius: '8px',
  color: '#F8FAFC',
  fontSize: '12px',
};

const DATE_RANGES = [
  { id: 'today', label: 'Today (24h)' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '6m', label: 'Last 6 Months' },
];

export default function EnergyAnalyticsPage() {
  const navigate = useNavigate();
  const { settings, rooms, buildingSummary, setSelectedRoomId } = useBuilding();
  const [dateRange, setDateRange] = useState('7d');

  const weeklyTotalKwh = useMemo(
    () => buildingSummary.weeklyHistory.reduce((s, d) => s + d.actualKwh, 0),
    [buildingSummary.weeklyHistory]
  );

  const weeklyWastedKwh = useMemo(
    () => buildingSummary.weeklyHistory.reduce((s, d) => s + d.wastedKwh, 0),
    [buildingSummary.weeklyHistory]
  );

  const roomLeaderboard = useMemo(() => {
    return [...rooms]
      .map((r) => {
        const dailyKwh = Math.round(r.energyConsumption * 24 * 0.92);
        const monthlyKwh = dailyKwh * 30;
        const monthlyCostInr = monthlyKwh * settings.tariffInr;
        const excessKw = Math.max(0, Number((r.energyConsumption - r.baselineKw).toFixed(2)));
        return {
          ...r,
          dailyKwh,
          monthlyKwh,
          monthlyCostInr,
          excessKw,
        };
      })
      .sort((a, b) => b.energyConsumption - a.energyConsumption);
  }, [rooms, settings.tariffInr]);

  const topFloors = useMemo(() => {
    return [...buildingSummary.floorBreakdown].sort((a, b) => b.dailyKwh - a.dailyKwh);
  }, [buildingSummary.floorBreakdown]);

  const thirtyDaySeries = useMemo(() => {
    return Array.from({ length: 15 }, (_, idx) => {
      const dayNum = idx * 2 + 1;
      const base = buildingSummary.dailyKwh;
      const factor = 0.88 + ((idx * 7) % 5) * 0.05;
      return {
        label: `Day ${dayNum}`,
        actualKwh: Math.round(base * factor),
        baselineKwh: Math.round(buildingSummary.totalBaselineKw * 24 * 0.9),
      };
    });
  }, [buildingSummary.dailyKwh, buildingSummary.totalBaselineKw]);

  const rangeChartData = useMemo(() => {
    if (dateRange === 'today') {
      return buildingSummary.dailyHourlySeries.map((d) => ({
        label: d.hour,
        actual: d.actualKw,
        baseline: d.baselineKw,
        unit: 'kW',
      }));
    }
    if (dateRange === '7d') {
      return buildingSummary.weeklyHistory.map((d) => ({
        label: d.day,
        actual: d.actualKwh,
        baseline: d.baselineKwh,
        unit: 'kWh',
      }));
    }
    if (dateRange === '30d') {
      return thirtyDaySeries.map((d) => ({
        label: d.label,
        actual: d.actualKwh,
        baseline: d.baselineKwh,
        unit: 'kWh',
      }));
    }
    return buildingSummary.monthlyHistory.map((d) => ({
      label: d.month,
      actual: d.actualKwh,
      baseline: d.baselineKwh,
      unit: 'kWh',
    }));
  }, [dateRange, buildingSummary, thirtyDaySeries]);

  const estimatedWasteInrMonth = Math.round(
    buildingSummary.wastedKwLive * 24 * 26 * settings.tariffInr
  );

  return (
    <div className="space-y-6">
      {/* Header + Date-Range Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F8FAFC] tracking-tight">
            Energy Analytics &amp; Cost Intelligence
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Granular consumption breakdown by time horizon, floor, and individual room load rankings.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-[#111C2E] border border-slate-400/15 p-1">
          <Calendar className="w-4 h-4 text-[#06B6D4] mx-2" />
          {DATE_RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setDateRange(r.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                dateRange === r.id
                  ? 'bg-[#6366F1] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <DemoBanner compact extraText={`Tariff: ₹${settings.tariffInr}/kWh`} />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          label="Daily Energy"
          value={`${buildingSummary.dailyKwh.toLocaleString()} kWh`}
          subtext={`${buildingSummary.totalLiveKw.toFixed(1)} kW current`}
          icon={Zap}
          accent="primary"
        />
        <StatCard
          label="Weekly Consumption"
          value={`${weeklyTotalKwh.toLocaleString()} kWh`}
          subtext={`${weeklyWastedKwh.toLocaleString()} kWh idle waste`}
          icon={BarChart3}
          accent="secondary"
        />
        <StatCard
          label="Monthly Projection"
          value={`${buildingSummary.projectedMonthlyKwh.toLocaleString()} kWh`}
          subtext="30-day run-rate estimate"
          icon={Calendar}
          accent="primary"
        />
        <StatCard
          label="Est. Monthly Cost"
          value={formatInr(buildingSummary.estimatedMonthlyCostInr)}
          subtext={`@ ₹${settings.tariffInr}/kWh`}
          icon={IndianRupee}
          accent="secondary"
        />
        <StatCard
          label="Est. Savings Potential"
          value={formatInr(buildingSummary.estimatedSavingsInrMonth)}
          subtext={`${buildingSummary.estimatedSavingsKwhMonth.toLocaleString()} kWh/mo`}
          icon={PiggyBank}
          accent="success"
        />
        <StatCard
          label="Active Wastage"
          value={`${buildingSummary.wastedKwLive} kW`}
          subtext={`~${formatInr(estimatedWasteInrMonth)}/mo avoidable`}
          icon={Flame}
          accent={buildingSummary.wastedKwLive > 2 ? 'danger' : 'success'}
        />
      </div>

      {/* Main Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card
          title={`Consumption Trend — ${DATE_RANGES.find((d) => d.id === dateRange)?.label}`}
          subtitle="Actual simulated consumption vs baseline reference"
          className="lg:col-span-7"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rangeChartData}>
                <defs>
                  <linearGradient id="anaActual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="label" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="actual"
                  name={dateRange === 'today' ? 'Actual Load (kW)' : 'Actual Energy (kWh)'}
                  stroke="#06B6D4"
                  fill="url(#anaActual)"
                  strokeWidth={2.5}
                />
                <Area
                  type="monotone"
                  dataKey="baseline"
                  name={dateRange === 'today' ? 'Baseline (kW)' : 'Baseline (kWh)'}
                  stroke="#6366F1"
                  fill="transparent"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Highest-Consuming Floors"
          subtitle="Ranked by daily kWh consumption across Floors 1–5"
          className="lg:col-span-5"
        >
          <div className="h-56 w-full mb-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topFloors} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis type="number" stroke="#94A3B8" fontSize={11} />
                <YAxis dataKey="floor" type="category" stroke="#94A3B8" fontSize={11} width={60} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="dailyKwh" name="Daily kWh" fill="#6366F1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="text-xs text-slate-300 bg-[#0B1220] border border-slate-400/10 rounded-lg p-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5">
              <TrendingDown className="w-4 h-4 text-[#F59E0B]" />
              Top Consumer: <strong className="text-white">{topFloors[0]?.floor}</strong>
            </span>
            <span className="font-mono text-[#06B6D4] font-semibold">
              {topFloors[0]?.dailyKwh.toLocaleString()} kWh/day
            </span>
          </div>
        </Card>
      </div>

      {/* Room-Wise Consumption & Wastage Table */}
      <Card
        title="Room-Wise Consumption & Cost Leaderboard"
        subtitle="Ranked from highest to lowest live kW load — click Inspect to open room in Digital Twin"
      >
        <div className="overflow-x-auto max-h-[420px]">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 bg-[#0F172A] text-slate-400 uppercase text-[10px] border-b border-slate-400/15">
              <tr>
                <th className="py-2.5 px-3">Rank</th>
                <th className="py-2.5 px-3">Room</th>
                <th className="py-2.5 px-3">Floor / Type</th>
                <th className="py-2.5 px-3">Live Draw</th>
                <th className="py-2.5 px-3">Baseline</th>
                <th className="py-2.5 px-3">Est. Daily</th>
                <th className="py-2.5 px-3">Est. Monthly Cost</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/10">
              {roomLeaderboard.map((room, index) => (
                <tr key={room.id} className="hover:bg-slate-800/35">
                  <td className="py-2.5 px-3 font-mono text-slate-400">#{index + 1}</td>
                  <td className="py-2.5 px-3 font-semibold text-white">
                    {room.id} — {room.name}
                  </td>
                  <td className="py-2.5 px-3 text-slate-300">
                    F{room.floor} • {room.type}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-[#06B6D4]">
                    {room.energyConsumption.toFixed(2)} kW
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-400">
                    {room.baselineKw.toFixed(2)} kW
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-200">
                    {room.dailyKwh.toLocaleString()} kWh
                  </td>
                  <td className="py-2.5 px-3 font-mono text-white">
                    {formatInr(room.monthlyCostInr)}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={room.status} />
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRoomId(room.id);
                        navigate('/digital-twin');
                      }}
                      className="text-[#818CF8] hover:underline font-medium"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
