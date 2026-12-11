import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  DoorOpen,
  IndianRupee,
  Layers,
  PiggyBank,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, DemoBanner, StatCard, StatusBadge, formatInr } from '../components/ui/Primitives';
import { useBuilding } from '../context/BuildingContext';

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#0F172A',
  border: '1px solid rgba(148,163,184,0.2)',
  borderRadius: '8px',
  color: '#F8FAFC',
  fontSize: '12px',
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    settings,
    buildingSummary,
    alerts,
    activities,
    operationsInsights,
    acknowledgeAlert,
    enqueueInsightAutomation,
    setSelectedRoomId,
  } = useBuilding();

  const recentAlerts = alerts.slice(0, 5);
  const topRecommendations = operationsInsights.slice(0, 4);

  const handleInspectRoom = (roomId) => {
    if (/^\d{3}$/.test(String(roomId))) {
      setSelectedRoomId(String(roomId));
      navigate('/digital-twin');
    } else {
      navigate('/ai-intelligence');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#F8FAFC] tracking-tight">
              {settings.buildingName} — Operations Overview
            </h1>
            <StatusBadge
              status={
                buildingSummary.operationalHealth === 'Optimal'
                  ? 'optimal'
                  : buildingSummary.operationalHealth === 'Degraded Efficiency'
                  ? 'warning'
                  : 'critical'
              }
              label={buildingSummary.operationalHealth}
            />
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Real-time building digital twin telemetry, energy economics, and AI operations intelligence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/digital-twin')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#111C2E] border border-slate-400/20 text-xs font-semibold text-[#F8FAFC] hover:border-[#06B6D4]/50 transition-colors"
          >
            <Building2 className="w-4 h-4 text-[#06B6D4]" />
            Open 3D Digital Twin
          </button>
          <button
            type="button"
            onClick={() => navigate('/what-if')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#6366F1] text-xs font-semibold text-white hover:bg-[#5558E6] shadow-md shadow-[#6366F1]/25 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Run What-If Simulator
          </button>
        </div>
      </div>

      <DemoBanner extraText={`Tariff: ₹${settings.tariffInr}/kWh`} />

      {/* 7 Required KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        <StatCard
          label="Total Energy"
          value={`${buildingSummary.dailyKwh.toLocaleString()} kWh`}
          subtext={`${buildingSummary.totalLiveKw.toFixed(1)} kW live draw`}
          icon={Zap}
          accent="primary"
          trend={{
            label: 'Baseline',
            value: `${buildingSummary.totalBaselineKw.toFixed(1)} kW`,
            tone:
              buildingSummary.totalLiveKw <= buildingSummary.totalBaselineKw ? 'good' : 'bad',
          }}
          onClick={() => navigate('/energy-analytics')}
        />
        <StatCard
          label="Est. Monthly Cost"
          value={formatInr(buildingSummary.estimatedMonthlyCostInr)}
          subtext={`~${buildingSummary.projectedMonthlyKwh.toLocaleString()} kWh/mo`}
          icon={IndianRupee}
          accent="secondary"
          trend={{
            label: 'Rate',
            value: `₹${settings.tariffInr}/kWh`,
            tone: 'neutral',
          }}
          onClick={() => navigate('/energy-analytics')}
        />
        <StatCard
          label="Total Floors"
          value={buildingSummary.totalFloors}
          subtext="Academic & Research"
          icon={Layers}
          accent="primary"
          onClick={() => navigate('/digital-twin')}
        />
        <StatCard
          label="Total Rooms"
          value={buildingSummary.totalRooms}
          subtext={`${buildingSummary.offlineRooms} offline`}
          icon={DoorOpen}
          accent="secondary"
          onClick={() => navigate('/digital-twin')}
        />
        <StatCard
          label="Occupied Rooms"
          value={`${buildingSummary.occupiedRooms} / ${buildingSummary.totalRooms}`}
          subtext={`${buildingSummary.totalOccupants} active occupants`}
          icon={Users}
          accent="success"
          onClick={() => navigate('/iot-monitoring')}
        />
        <StatCard
          label="Active Alerts"
          value={buildingSummary.activeAlertsCount}
          subtext={`${buildingSummary.criticalAlertsCount} critical`}
          icon={AlertTriangle}
          accent={buildingSummary.activeAlertsCount > 0 ? 'danger' : 'success'}
          onClick={() => navigate('/ai-intelligence')}
        />
        <StatCard
          label="Est. Savings"
          value={formatInr(buildingSummary.estimatedSavingsInrMonth)}
          subtext={`${buildingSummary.estimatedSavingsKwhMonth.toLocaleString()} kWh/mo est.`}
          icon={PiggyBank}
          accent="success"
          onClick={() => navigate('/what-if')}
        />
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card
          title="Daily Electricity Consumption (24h Profile)"
          subtitle="Simulated campus load curve vs historical baseline (kW)"
          className="lg:col-span-7"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={buildingSummary.dailyHourlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="hour" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} unit=" kW" />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="actualKw"
                  name="Simulated Live Curve (kW)"
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="baselineKw"
                  name="Historical Baseline (kW)"
                  stroke="#6366F1"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Energy Usage Distribution"
          subtitle="Live load split across building subsystems (kW)"
          className="lg:col-span-5"
        >
          <div className="h-72 w-full flex flex-col sm:flex-row items-center">
            <div className="w-full sm:w-3/5 h-56 sm:h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={buildingSummary.categoryDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {buildingSummary.categoryDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(val) => [`${Number(val).toFixed(2)} kW`, 'Load']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full sm:w-2/5 space-y-2.5 pr-2">
              {buildingSummary.categoryDistribution.map((cat) => {
                const pct =
                  buildingSummary.totalLiveKw > 0
                    ? Math.round((cat.value / buildingSummary.totalLiveKw) * 100)
                    : 0;
                return (
                  <div key={cat.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="text-slate-300 truncate">{cat.name}</span>
                    </div>
                    <span className="font-mono text-white font-semibold ml-2">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card
          title="Floor-Wise Energy Consumption"
          subtitle="Daily estimated consumption vs baseline across Floors 1–5 (kWh)"
          className="lg:col-span-6"
        >
          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={buildingSummary.floorBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="floor" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="dailyKwh" name="Simulated Daily (kWh)" fill="#6366F1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="baselineKwh" name="Target Baseline (kWh)" fill="#06B6D4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Historical Consumption Trend (6 Months)"
          subtitle="Monthly campus electricity vs AI-optimized target (kWh)"
          className="lg:col-span-6"
        >
          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={buildingSummary.monthlyHistory}>
                <defs>
                  <linearGradient id="dashActualGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="dashOptGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="actualKwh"
                  name="Actual Consumption (kWh)"
                  stroke="#6366F1"
                  fill="url(#dashActualGrad)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="optimizedTargetKwh"
                  name="AI Optimized Target (kWh)"
                  stroke="#10B981"
                  fill="url(#dashOptGrad)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Operational Intelligence Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* AI-Generated Recommendations */}
        <Card
          title="AI Operations Agent Recommendations"
          subtitle="Data-driven corrective actions computed from live room & HVAC telemetry"
          action={
            <button
              type="button"
              onClick={() => navigate('/ai-intelligence')}
              className="text-xs font-medium text-[#06B6D4] hover:underline inline-flex items-center gap-1"
            >
              View AI Center <ArrowRight className="w-3.5 h-3.5" />
            </button>
          }
          className="xl:col-span-7"
        >
          {topRecommendations.length === 0 ? (
            <div className="flex items-center gap-3 p-4 rounded-lg bg-[#10B981]/10 border border-[#10B981]/25 text-xs text-[#10B981]">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>All rooms and HVAC zones are currently operating at target efficiency.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {topRecommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3.5 rounded-lg bg-[#0B1220]/75 border border-slate-400/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Bot className="w-4 h-4 text-[#6366F1] shrink-0" />
                      <span className="text-xs font-semibold text-white">{rec.title}</span>
                      <StatusBadge status={rec.severity} />
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{rec.explanation}</p>
                    <p className="text-[11px] text-[#10B981] font-medium">
                      Est. Savings: {rec.estimatedDailyKwhSaved} kWh/day ({formatInr(rec.estimatedMonthlyInrSaved)}/mo)
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleInspectRoom(rec.roomId)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#111C2E] border border-slate-400/20 text-xs text-slate-200 hover:border-slate-300/40"
                    >
                      Inspect
                    </button>
                    {rec.automationPayload && (
                      <button
                        type="button"
                        onClick={() => enqueueInsightAutomation(rec)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#6366F1] text-xs font-semibold text-white hover:bg-[#5558E6]"
                      >
                        Simulate Fix
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Building Operational Status & Recent Alerts */}
        <div className="xl:col-span-5 space-y-5">
          <Card
            title="Building Operational Status"
            subtitle="Live room & thermal posture across Smart Campus"
          >
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#0B1220]/70 border border-slate-400/10">
                <div className="text-slate-400">Avg Indoor Temp</div>
                <div className="text-lg font-bold text-white mt-0.5 font-mono">
                  {buildingSummary.avgTemperature} °C
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#0B1220]/70 border border-slate-400/10">
                <div className="text-slate-400">Detected Idle Waste</div>
                <div className="text-lg font-bold text-[#F59E0B] mt-0.5 font-mono">
                  {buildingSummary.wastedKwLive} kW
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#0B1220]/70 border border-slate-400/10">
                <div className="text-slate-400">Normal Rooms</div>
                <div className="text-lg font-bold text-[#10B981] mt-0.5 font-mono">
                  {buildingSummary.totalRooms -
                    buildingSummary.abnormalRooms -
                    buildingSummary.warningRooms -
                    buildingSummary.offlineRooms}{' '}
                  / {buildingSummary.totalRooms}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#0B1220]/70 border border-slate-400/10">
                <div className="text-slate-400">Warning / Abnormal</div>
                <div className="text-lg font-bold text-[#EF4444] mt-0.5 font-mono">
                  {buildingSummary.warningRooms} / {buildingSummary.abnormalRooms}
                </div>
              </div>
            </div>
          </Card>

          <Card
            title="Recent Alerts"
            action={
              <button
                type="button"
                onClick={() => navigate('/ai-intelligence')}
                className="text-xs text-[#06B6D4] hover:underline"
              >
                All Alerts
              </button>
            }
          >
            <div className="space-y-2.5">
              {recentAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-2.5 rounded-lg bg-[#0B1220]/70 border border-slate-400/10 flex items-start justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={alert.severity} />
                      <span className="text-xs font-semibold text-white truncate">
                        {alert.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                      {alert.description}
                    </p>
                  </div>
                  {alert.status === 'active' ? (
                    <button
                      type="button"
                      onClick={() => acknowledgeAlert(alert.id)}
                      className="shrink-0 text-[11px] px-2 py-1 rounded bg-slate-800 text-slate-200 hover:bg-slate-700"
                    >
                      Ack
                    </button>
                  ) : (
                    <span className="shrink-0 text-[10px] uppercase text-[#10B981] font-semibold">
                      {alert.status}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Activities Log */}
      <Card
        title="Recent Campus Activity Stream"
        subtitle="Chronological log of simulated sensor events, AI detections, and automated actions"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {activities.slice(0, 6).map((act) => (
            <div
              key={act.id}
              className="p-3 rounded-lg bg-[#0B1220]/70 border border-slate-400/10 flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-[#06B6D4]">
                  {act.type}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  {new Date(act.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <div className="text-xs font-semibold text-white">{act.title}</div>
              <div className="text-[11px] text-slate-400">{act.detail}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
