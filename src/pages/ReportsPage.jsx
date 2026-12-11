import {
  AlertTriangle,
  Download,
  FileText,
  IndianRupee,
  Sliders,
  Wrench,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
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

function downloadCsv(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replaceAll('"', '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const REPORT_TYPES = [
  { id: 'energy', label: 'Energy Consumption Report', icon: Zap },
  { id: 'cost', label: 'Electricity Cost Report', icon: IndianRupee },
  { id: 'alerts', label: 'AI Alert Report', icon: AlertTriangle },
  { id: 'maintenance', label: 'Maintenance Report', icon: Wrench },
  { id: 'optimization', label: 'Energy Optimization Report', icon: Sliders },
];

export default function ReportsPage() {
  const { settings, rooms, alerts, maintenanceInsights, buildingSummary, whatIfResult } =
    useBuilding();

  const [selectedReport, setSelectedReport] = useState('energy');

  const handleExportCurrentCsv = () => {
    const dateTag = new Date().toISOString().slice(0, 10);

    if (selectedReport === 'energy') {
      downloadCsv(
        `gridtwin-energy-report-${dateTag}.csv`,
        ['Room ID', 'Room Name', 'Floor', 'Type', 'Occupancy', 'Temp (C)', 'Live Load (kW)', 'Est Daily (kWh)', 'Status'],
        rooms.map((r) => [
          r.id,
          r.name,
          r.floor,
          r.type,
          r.occupancy,
          r.temperature ?? 'OFFLINE',
          r.energyConsumption.toFixed(2),
          Math.round(r.energyConsumption * 24 * 0.92),
          r.status,
        ])
      );
    } else if (selectedReport === 'cost') {
      downloadCsv(
        `gridtwin-cost-report-${dateTag}.csv`,
        ['Floor', 'Live Load (kW)', 'Est Daily (kWh)', 'Est Monthly (kWh)', 'Est Monthly Cost (INR)', 'Tariff (INR/kWh)'],
        buildingSummary.floorBreakdown.map((f) => [
          f.floor,
          f.liveKw,
          f.dailyKwh,
          f.dailyKwh * 30,
          f.dailyKwh * 30 * settings.tariffInr,
          settings.tariffInr,
        ])
      );
    } else if (selectedReport === 'alerts') {
      downloadCsv(
        `gridtwin-ai-alerts-${dateTag}.csv`,
        ['Alert ID', 'Target', 'Severity', 'Category', 'Status', 'Description', 'Recommendation'],
        alerts.map((a) => [
          a.id,
          a.roomId,
          a.severity,
          a.category,
          a.status,
          a.description,
          a.recommendation,
        ])
      );
    } else if (selectedReport === 'maintenance') {
      downloadCsv(
        `gridtwin-maintenance-report-${dateTag}.csv`,
        ['Equipment ID', 'Name', 'Floor Coverage', 'Current (kW)', 'Baseline (kW)', 'Drift (%)', 'Priority', 'Recommendation'],
        maintenanceInsights.map((m) => [
          m.id,
          m.name,
          m.floorCoverage,
          m.currentKw.toFixed(2),
          m.baselineKw.toFixed(2),
          m.driftPct,
          m.priority,
          m.recommendation,
        ])
      );
    } else {
      downloadCsv(
        `-optimization-report-${dateTag}.csv`,
        ['Category', 'Before (kWh)', 'After (kWh)', 'Saved (kWh)', 'Before Cost (INR)', 'After Cost (INR)'],
        whatIfResult.categories.map((c) => [
          c.category,
          c.beforeKwh,
          c.afterKwh,
          c.savedKwh,
          c.beforeCost,
          c.afterCost,
        ])
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F8FAFC] tracking-tight">
            Enterprise Operations &amp; Audit Reports
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Structured energy, financial, AI alert, maintenance, and optimization reports with one-click CSV export.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCurrentCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6366F1] hover:bg-[#5558E6] text-xs font-semibold text-white shadow-md shadow-[#6366F1]/25 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export Current Report (CSV)
        </button>
      </div>

      <DemoBanner compact extraText={`Building: ${settings.buildingName} (${settings.campusCode})`} />

      {/* Report KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Monthly Run-Rate"
          value={`${buildingSummary.projectedMonthlyKwh.toLocaleString()} kWh`}
          subtext={`${buildingSummary.dailyKwh.toLocaleString()} kWh/day est.`}
          icon={Zap}
          accent="primary"
        />
        <StatCard
          label="Monthly Cost Est."
          value={formatInr(buildingSummary.estimatedMonthlyCostInr)}
          subtext={`@ ₹${settings.tariffInr}/kWh`}
          icon={IndianRupee}
          accent="secondary"
        />
        <StatCard
          label="Open AI Alerts"
          value={alerts.filter((a) => a.status === 'active').length}
          subtext={`${alerts.length} total logged`}
          icon={AlertTriangle}
          accent="warning"
        />
        <StatCard
          label="What-If Savings Est."
          value={formatInr(whatIfResult.monthlySavingsInr)}
          subtext={`${whatIfResult.unitsSaved.toLocaleString()} kWh/mo potential`}
          icon={FileText}
          accent="success"
        />
      </div>

      {/* Report Selector Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-400/15 pb-3">
        {REPORT_TYPES.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSelectedReport(id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              selectedReport === id
                ? 'bg-[#6366F1] text-white shadow-md shadow-[#6366F1]/25'
                : 'bg-[#111C2E] text-slate-300 border border-slate-400/15 hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Report 1: Energy Consumption */}
      {selectedReport === 'energy' && (
        <div className="space-y-5">
          <Card title="Floor-Wise Energy Consumption Summary" subtitle="Simulated daily kWh vs baseline">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={buildingSummary.floorBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="floor" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="dailyKwh" name="Daily Actual (kWh)" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="baselineKwh" name="Baseline Target (kWh)" fill="#6366F1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Room-Level Energy Audit Table">
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-[#0F172A] text-slate-400 uppercase text-[10px] border-b border-slate-400/15">
                  <tr>
                    <th className="py-2.5 px-3">Room</th>
                    <th className="py-2.5 px-3">Floor</th>
                    <th className="py-2.5 px-3">Occupancy</th>
                    <th className="py-2.5 px-3">Live kW</th>
                    <th className="py-2.5 px-3">Est. Daily kWh</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-400/10">
                  {rooms.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2 px-3 font-semibold text-white">
                        {r.id} — {r.name}
                      </td>
                      <td className="py-2 px-3 text-slate-300">Floor {r.floor}</td>
                      <td className="py-2 px-3 font-mono text-slate-300">
                        {r.occupancy}/{r.capacity}
                      </td>
                      <td className="py-2 px-3 font-mono text-[#06B6D4]">
                        {r.energyConsumption.toFixed(2)} kW
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-200">
                        {Math.round(r.energyConsumption * 24 * 0.92)} kWh
                      </td>
                      <td className="py-2 px-3">
                        <StatusBadge status={r.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Report 2: Electricity Cost */}
      {selectedReport === 'cost' && (
        <Card
          title="Floor-Wise Electricity Cost Breakdown"
          subtitle={`Calculated using configured tariff ₹${settings.tariffInr}/kWh (Simulated Estimates)`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#0F172A] text-slate-400 uppercase text-[10px] border-b border-slate-400/15">
                <tr>
                  <th className="py-2.5 px-3">Floor</th>
                  <th className="py-2.5 px-3">Rooms</th>
                  <th className="py-2.5 px-3">Live Load</th>
                  <th className="py-2.5 px-3">Daily Cost (Est.)</th>
                  <th className="py-2.5 px-3">Monthly Cost (Est.)</th>
                  <th className="py-2.5 px-3">Annual Cost (Est.)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-400/10">
                {buildingSummary.floorBreakdown.map((f) => {
                  const dailyCost = f.dailyKwh * settings.tariffInr;
                  const monthlyCost = dailyCost * 30;
                  return (
                    <tr key={f.floor}>
                      <td className="py-3 px-3 font-semibold text-white">{f.floor}</td>
                      <td className="py-3 px-3 text-slate-300">
                        {f.occupiedCount}/{f.roomCount} occupied
                      </td>
                      <td className="py-3 px-3 font-mono text-[#06B6D4]">{f.liveKw} kW</td>
                      <td className="py-3 px-3 font-mono text-slate-200">{formatInr(dailyCost)}</td>
                      <td className="py-3 px-3 font-mono font-semibold text-white">
                        {formatInr(monthlyCost)}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-300">
                        {formatInr(monthlyCost * 12)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Report 3: AI Alerts */}
      {selectedReport === 'alerts' && (
        <Card title="AI Alert & Incident Report" subtitle="All active, acknowledged, and resolved alerts">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#0F172A] text-slate-400 uppercase text-[10px] border-b border-slate-400/15">
                <tr>
                  <th className="py-2.5 px-3">Alert ID</th>
                  <th className="py-2.5 px-3">Target</th>
                  <th className="py-2.5 px-3">Severity</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-400/10">
                {alerts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 px-3 font-mono text-slate-300">{a.id}</td>
                    <td className="py-2.5 px-3 font-mono text-[#06B6D4]">{a.roomId}</td>
                    <td className="py-2.5 px-3">
                      <StatusBadge status={a.severity} />
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-white">{a.category}</td>
                    <td className="py-2.5 px-3">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">{a.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Report 4: Predictive Maintenance */}
      {selectedReport === 'maintenance' && (
        <Card
          title="Predictive Maintenance Advisory Report"
          subtitle="Equipment baseline drift analysis (advisory inspection schedule)"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#0F172A] text-slate-400 uppercase text-[10px] border-b border-slate-400/15">
                <tr>
                  <th className="py-2.5 px-3">Unit ID</th>
                  <th className="py-2.5 px-3">Coverage</th>
                  <th className="py-2.5 px-3">Current / Baseline</th>
                  <th className="py-2.5 px-3">Drift</th>
                  <th className="py-2.5 px-3">Priority</th>
                  <th className="py-2.5 px-3">Advisory Recommendation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-400/10">
                {maintenanceInsights.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 px-3 font-semibold text-white">{m.id}</td>
                    <td className="py-3 px-3 text-slate-300">{m.floorCoverage}</td>
                    <td className="py-3 px-3 font-mono text-slate-200">
                      {m.currentKw.toFixed(1)} / {m.baselineKw.toFixed(1)} kW
                    </td>
                    <td className="py-3 px-3 font-mono text-[#F59E0B]">{m.driftPct}%</td>
                    <td className="py-3 px-3">
                      <StatusBadge status={m.indicatorStatus} label={m.priority} />
                    </td>
                    <td className="py-3 px-3 text-slate-300">{m.recommendation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Report 5: Energy Optimization */}
      {selectedReport === 'optimization' && (
        <Card
          title="Energy Optimization Simulation Report"
          subtitle="Category-level savings breakdown from What-If Simulator (Simulated Estimates)"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
            <div className="p-4 rounded-xl bg-[#0B1220] border border-slate-400/15">
              <div className="text-xs text-slate-400">Baseline Monthly Cost</div>
              <div className="text-xl font-bold font-mono text-white mt-1">
                {formatInr(whatIfResult.currentCostInr)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#0B1220] border border-slate-400/15">
              <div className="text-xs text-slate-400">Optimized Monthly Cost (Est.)</div>
              <div className="text-xl font-bold font-mono text-[#06B6D4] mt-1">
                {formatInr(whatIfResult.optimizedCostInr)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#0B1220] border border-slate-400/15">
              <div className="text-xs text-slate-400">Annual Savings Potential (Est.)</div>
              <div className="text-xl font-bold font-mono text-[#10B981] mt-1">
                {formatInr(whatIfResult.annualSavingsInr)}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#0F172A] text-slate-400 uppercase text-[10px] border-b border-slate-400/15">
                <tr>
                  <th className="py-2.5 px-3">Subsystem Category</th>
                  <th className="py-2.5 px-3">Before (kWh)</th>
                  <th className="py-2.5 px-3">After (kWh)</th>
                  <th className="py-2.5 px-3">Units Saved (kWh)</th>
                  <th className="py-2.5 px-3">Est. Monthly Savings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-400/10">
                {whatIfResult.categories.map((c) => (
                  <tr key={c.category}>
                    <td className="py-3 px-3 font-semibold text-white">{c.category}</td>
                    <td className="py-3 px-3 font-mono text-slate-300">
                      {c.beforeKwh.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 font-mono text-[#06B6D4]">
                      {c.afterKwh.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 font-mono text-[#10B981] font-semibold">
                      {c.savedKwh.toLocaleString()} kWh
                    </td>
                    <td className="py-3 px-3 font-mono text-[#10B981] font-semibold">
                      {formatInr(c.beforeCost - c.afterCost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
