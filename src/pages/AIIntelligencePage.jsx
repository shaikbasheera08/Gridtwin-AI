import {
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  Cpu,
  Play,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Wrench,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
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

const TABS = [
  { id: 'agent', label: 'AI Operations Agent', icon: Bot },
  { id: 'anomalies', label: 'Anomaly Detection', icon: ShieldAlert },
  { id: 'prediction', label: 'Energy Prediction', icon: TrendingUp },
  { id: 'maintenance', label: 'Predictive Maintenance', icon: Wrench },
  { id: 'alerts', label: 'Alert Management', icon: AlertTriangle },
  { id: 'automation', label: 'Automated Control Sim', icon: Cpu },
];

export default function AIIntelligencePage() {
  const navigate = useNavigate();
  const {
    settings,
    anomalies,
    operationsInsights,
    maintenanceInsights,
    prediction,
    alerts,
    automationQueue,
    automationHistory,
    acknowledgeAlert,
    resolveAlert,
    approveAutomation,
    rejectAutomation,
    executeAutomationAction,
    enqueueInsightAutomation,
    updateSettings,
    setSelectedRoomId,
  } = useBuilding();

  const [activeTab, setActiveTab] = useState('agent');
  const [alertFilter, setAlertFilter] = useState('all');

  const filteredAlerts = alerts.filter((a) => {
    if (alertFilter === 'all') return true;
    if (alertFilter === 'active') return a.status === 'active';
    return a.severity === alertFilter;
  });

  const handleJumpRoom = (roomId) => {
    if (/^\d{3}$/.test(String(roomId))) {
      setSelectedRoomId(String(roomId));
      navigate('/digital-twin');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F8FAFC] tracking-tight">
            AI Intelligence &amp; Operations Engine
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Deterministic anomaly detection, operations reasoning, energy forecasting, predictive maintenance, and simulated control automation.
          </p>
        </div>
      </div>

      <DemoBanner compact />

      {/* Top AI Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Detected Anomalies"
          value={anomalies.length}
          subtext="Computed from live room & HVAC rules"
          icon={ShieldAlert}
          accent={anomalies.length > 0 ? 'danger' : 'success'}
          onClick={() => setActiveTab('anomalies')}
        />
        <StatCard
          label="AI Agent Actions"
          value={operationsInsights.length}
          subtext="Prioritized operational recommendations"
          icon={Bot}
          accent="primary"
          onClick={() => setActiveTab('agent')}
        />
        <StatCard
          label="30-Day Forecast (Est.)"
          value={`${prediction.predictedNext30DaysKwh.toLocaleString()} kWh`}
          subtext={`${formatInr(prediction.predicted30DaysCostInr)} estimated cost`}
          icon={TrendingUp}
          accent="secondary"
          onClick={() => setActiveTab('prediction')}
        />
        <StatCard
          label="Maintenance Flags"
          value={maintenanceInsights.filter((m) => m.indicatorStatus !== 'normal').length}
          subtext="Equipment baseline drift inspections"
          icon={Wrench}
          accent="warning"
          onClick={() => setActiveTab('maintenance')}
        />
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-400/15 pb-3">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === id
                ? 'bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/25'
                : 'bg-[#111C2E] text-slate-300 border border-slate-400/15 hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: AI OPERATIONS AGENT */}
      {activeTab === 'agent' && (
        <Card
          title="AI Operations Agent — Live Building Diagnostics"
          subtitle="Analyzes occupancy, HVAC, lighting, and equipment baselines to recommend high-ROI actions"
        >
          {operationsInsights.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 flex items-center gap-3 text-sm text-[#10B981]">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>
                Zero operational waste detected. All Smart Campus rooms and chillers are operating within optimal baselines.
              </span>
            </div>
          ) : (
            <div className="space-y-4">
              {operationsInsights.map((insight) => (
                <div
                  key={insight.id}
                  className="p-4 rounded-xl bg-[#0B1220] border border-slate-400/15 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-[#06B6D4]" />
                      <h3 className="text-sm font-semibold text-white">{insight.title}</h3>
                      <StatusBadge status={insight.severity} />
                    </div>
                    <span className="text-xs font-mono text-[#10B981] font-semibold">
                      Est. Savings: {insight.estimatedDailyKwhSaved} kWh/day •{' '}
                      {formatInr(insight.estimatedMonthlyInrSaved)}/mo
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-[#111C2E] border border-slate-400/10">
                      <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
                        Problem Explanation
                      </div>
                      <p className="text-slate-200 leading-relaxed">{insight.explanation}</p>
                    </div>
                    <div className="p-3 rounded-lg bg-[#111C2E] border border-slate-400/10">
                      <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">
                        Recommended Action
                      </div>
                      <p className="text-slate-200 leading-relaxed">{insight.recommendedAction}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    {/^\d{3}$/.test(String(insight.roomId)) && (
                      <button
                        type="button"
                        onClick={() => handleJumpRoom(insight.roomId)}
                        className="px-3 py-1.5 rounded-lg bg-[#111C2E] border border-slate-400/20 text-xs text-slate-200 hover:border-slate-300/40"
                      >
                        Inspect Room {insight.roomId} in Twin
                      </button>
                    )}
                    {insight.automationPayload && (
                      <button
                        type="button"
                        onClick={() => enqueueInsightAutomation(insight)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#6366F1] text-xs font-semibold text-white hover:bg-[#5558E6]"
                      >
                        <Play className="w-3.5 h-3.5" />
                        Execute Simulated Fix
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* TAB 2: ENERGY ANOMALY DETECTION */}
      {activeTab === 'anomalies' && (
        <div className="space-y-5">
          <Card
            title="Configurable Anomaly Detection Thresholds"
            subtitle="Adjust baseline sensitivity — rules re-evaluate live sensor telemetry immediately"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-lg bg-[#0B1220] border border-slate-400/15">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300">High Temp Threshold</span>
                  <span className="font-mono font-bold text-[#F59E0B]">
                    {settings.thresholds.highTempCelsius} °C
                  </span>
                </div>
                <input
                  type="range"
                  min="25"
                  max="32"
                  step="0.5"
                  value={settings.thresholds.highTempCelsius}
                  onChange={(e) =>
                    updateSettings({
                      thresholds: { highTempCelsius: Number(e.target.value) },
                    })
                  }
                  className="w-full accent-[#6366F1]"
                />
              </div>

              <div className="p-3.5 rounded-lg bg-[#0B1220] border border-slate-400/15">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300">Power Spike Threshold</span>
                  <span className="font-mono font-bold text-[#EF4444]">
                    +{settings.thresholds.energySpikePct}%
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="60"
                  step="5"
                  value={settings.thresholds.energySpikePct}
                  onChange={(e) =>
                    updateSettings({
                      thresholds: { energySpikePct: Number(e.target.value) },
                    })
                  }
                  className="w-full accent-[#6366F1]"
                />
              </div>

              <div className="p-3.5 rounded-lg bg-[#0B1220] border border-slate-400/15">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300">Equipment Drift Threshold</span>
                  <span className="font-mono font-bold text-[#06B6D4]">
                    +{settings.thresholds.equipmentDriftPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="40"
                  step="2"
                  value={settings.thresholds.equipmentDriftPct}
                  onChange={(e) =>
                    updateSettings({
                      thresholds: { equipmentDriftPct: Number(e.target.value) },
                    })
                  }
                  className="w-full accent-[#6366F1]"
                />
              </div>
            </div>
          </Card>

          <Card
            title={`Detected Anomalies (${anomalies.length})`}
            subtitle="Empty rooms with AC/lights active, power spikes, thermal excursions, and offline sensors"
          >
            {anomalies.length === 0 ? (
              <p className="text-xs text-[#10B981] py-4">
                No anomalies detected under current threshold rules.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#0F172A] text-slate-400 uppercase text-[10px] border-b border-slate-400/15">
                    <tr>
                      <th className="py-2.5 px-3">Anomaly Type</th>
                      <th className="py-2.5 px-3">Target</th>
                      <th className="py-2.5 px-3">Observed</th>
                      <th className="py-2.5 px-3">Baseline</th>
                      <th className="py-2.5 px-3">Severity</th>
                      <th className="py-2.5 px-3">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-400/10">
                    {anomalies.map((anom) => (
                      <tr key={anom.id} className="hover:bg-slate-800/35">
                        <td className="py-3 px-3 font-semibold text-white">{anom.type}</td>
                        <td className="py-3 px-3 font-mono text-[#06B6D4]">{anom.roomId}</td>
                        <td className="py-3 px-3 font-mono text-white">{anom.metricValue}</td>
                        <td className="py-3 px-3 font-mono text-slate-400">{anom.baselineValue}</td>
                        <td className="py-3 px-3">
                          <StatusBadge status={anom.severity} />
                        </td>
                        <td className="py-3 px-3 text-slate-300 max-w-md">{anom.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 3: ENERGY PREDICTION */}
      {activeTab === 'prediction' && (
        <div className="space-y-5">
          <div className="rounded-lg bg-[#6366F1]/12 border border-[#6366F1]/30 px-4 py-2.5 text-xs text-slate-200">
            <strong className="text-[#818CF8]">SIMULATED FORECAST ESTIMATES:</strong> Future energy consumption and cost values are statistical estimates derived from historical baselines and current live campus load drift.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard
              label="Next 24h Estimate"
              value={`${prediction.liveDailyEstimateKwh.toLocaleString()} kWh`}
              subtext="Estimated daily campus draw"
              icon={TrendingUp}
              accent="primary"
            />
            <StatCard
              label="Next 7 Days (Est.)"
              value={`${prediction.predictedNext7DaysKwh.toLocaleString()} kWh`}
              subtext={`Est. cost: ${formatInr(prediction.predicted7DaysCostInr)}`}
              icon={TrendingUp}
              accent="secondary"
            />
            <StatCard
              label="Next 30 Days (Est.)"
              value={`${prediction.predictedNext30DaysKwh.toLocaleString()} kWh`}
              subtext={`Est. cost: ${formatInr(prediction.predicted30DaysCostInr)}`}
              icon={TrendingUp}
              accent={prediction.driftPct > 5 ? 'warning' : 'success'}
            />
          </div>

          <Card
            title="7-Day Forecast vs Baseline (Simulated Estimates)"
            subtitle={prediction.explanation}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={prediction.dailyForecastSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="estimatedKwh"
                    name="Predicted Usage (kWh Est.)"
                    fill="#06B6D4"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="baselineKwh"
                    name="Historical Baseline (kWh)"
                    fill="#6366F1"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 4: PREDICTIVE MAINTENANCE */}
      {activeTab === 'maintenance' && (
        <Card
          title="Predictive Maintenance Diagnostics (Advisory Estimates)"
          subtitle="Identifies unusual equipment energy consumption patterns vs baseline; recommends inspection rather than claiming guaranteed failure"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {maintenanceInsights.map((eq) => (
              <div
                key={eq.id}
                className="p-4 rounded-xl bg-[#0B1220] border border-slate-400/15 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-white">{eq.id}</div>
                    <div className="text-xs text-slate-400">
                      {eq.name} • {eq.floorCoverage}
                    </div>
                  </div>
                  <StatusBadge status={eq.indicatorStatus} label={`Priority: ${eq.priority}`} />
                </div>

                <div className="grid grid-cols-4 gap-2 text-xs">
                  <div className="p-2 rounded bg-[#111C2E]">
                    <div className="text-[10px] text-slate-400">Current</div>
                    <div className="font-mono font-bold text-white">{eq.currentKw.toFixed(1)} kW</div>
                  </div>
                  <div className="p-2 rounded bg-[#111C2E]">
                    <div className="text-[10px] text-slate-400">Baseline</div>
                    <div className="font-mono font-bold text-slate-300">{eq.baselineKw.toFixed(1)} kW</div>
                  </div>
                  <div className="p-2 rounded bg-[#111C2E]">
                    <div className="text-[10px] text-slate-400">Drift</div>
                    <div
                      className={`font-mono font-bold ${
                        eq.driftPct > 15 ? 'text-[#F59E0B]' : 'text-[#10B981]'
                      }`}
                    >
                      {eq.driftPct > 0 ? `+${eq.driftPct}%` : `${eq.driftPct}%`}
                    </div>
                  </div>
                  <div className="p-2 rounded bg-[#111C2E]">
                    <div className="text-[10px] text-slate-400">Filter Health</div>
                    <div className="font-mono font-bold text-white">{eq.filterHealthPct}%</div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{eq.recommendation}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* TAB 5: ALERT MANAGEMENT */}
      {activeTab === 'alerts' && (
        <Card
          title="Alert Management & History"
          subtitle="Critical, Warning, and Informational alerts generated from simulated telemetry"
          action={
            <div className="flex flex-wrap gap-1.5">
              {['all', 'active', 'critical', 'warning', 'info'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setAlertFilter(f)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize ${
                    alertFilter === f
                      ? 'bg-[#6366F1] text-white'
                      : 'bg-[#0B1220] text-slate-300 border border-slate-400/15'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          }
        >
          <div className="space-y-2.5">
            {filteredAlerts.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No alerts match the selected filter.
              </p>
            ) : (
              filteredAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-3.5 rounded-xl bg-[#0B1220] border border-slate-400/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={alert.severity} />
                      <span className="text-xs font-semibold text-white">{alert.category}</span>
                      <span className="text-xs font-mono text-[#06B6D4]">Target: {alert.roomId}</span>
                      <StatusBadge status={alert.status} />
                    </div>
                    <p className="text-xs text-slate-300">{alert.description}</p>
                    <p className="text-[11px] text-slate-400">
                      Recommendation: {alert.recommendation}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {alert.status === 'active' && (
                      <button
                        type="button"
                        onClick={() => acknowledgeAlert(alert.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#06B6D4]/15 border border-[#06B6D4]/30 text-xs font-semibold text-[#67E8F9] hover:bg-[#06B6D4]/25"
                      >
                        <Check className="w-3.5 h-3.5" /> Acknowledge
                      </button>
                    )}
                    {alert.status !== 'resolved' && (
                      <button
                        type="button"
                        onClick={() => resolveAlert(alert.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#10B981]/15 border border-[#10B981]/30 text-xs font-semibold text-[#10B981] hover:bg-[#10B981]/25"
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      {/* TAB 6: AUTOMATED CONTROL SIMULATION (Section 11) */}
      {activeTab === 'automation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card
            title="Simulated Automated Control Queue"
            subtitle="Approve, reject, or execute simulated building actions (updates Digital Twin & Dashboard — no physical equipment connected)"
            className="lg:col-span-7"
          >
            <div className="space-y-3">
              {automationQueue.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-[#0B1220] border border-slate-400/15 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">{item.title}</span>
                      <StatusBadge status={item.status} />
                    </div>
                    <span className="text-xs font-mono text-[#10B981]">
                      ~{item.estimatedKwhDay} kWh/day saved
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{item.reason}</p>

                  {item.status !== 'executed' && item.status !== 'rejected' && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {item.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => approveAutomation(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#06B6D4]/15 border border-[#06B6D4]/30 text-xs font-semibold text-[#67E8F9]"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve Action
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => executeAutomationAction(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#6366F1] text-xs font-semibold text-white hover:bg-[#5558E6]"
                      >
                        <Play className="w-3.5 h-3.5" /> Execute Simulation
                      </button>
                      <button
                        type="button"
                        onClick={() => rejectAutomation(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-600/30 text-xs font-semibold text-slate-300 hover:text-white"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>

          <Card
            title="Automation Execution History"
            subtitle="Audit trail of simulated control actions"
            className="lg:col-span-5"
          >
            {automationHistory.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                No automated simulations executed yet. Click &ldquo;Execute Simulation&rdquo; on any queued action to see live state updates.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
                {automationHistory.map((h) => (
                  <div
                    key={h.id}
                    className="p-3 rounded-lg bg-[#0B1220] border border-slate-400/10 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{h.actionTitle}</span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {new Date(h.executedAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#10B981] mt-1">{h.outcome}</div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
