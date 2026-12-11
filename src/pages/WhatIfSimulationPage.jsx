import {
  ArrowDownRight,
  Cpu,
  IndianRupee,
  Leaf,
  Lightbulb,
  Play,
  RotateCcw,
  Sliders,
  Users,
  Wind,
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
import { Card, DemoBanner, StatCard, formatInr } from '../components/ui/Primitives';
import { useBuilding } from '../context/BuildingContext';
import { DEFAULT_WHATIF_PARAMS } from '../data/initialBuildingData';

const TOOLTIP_STYLE = {
  backgroundColor: '#0F172A',
  border: '1px solid rgba(148,163,184,0.2)',
  borderRadius: '8px',
  color: '#F8FAFC',
  fontSize: '12px',
};

export default function WhatIfSimulationPage() {
  const { whatIfParams, whatIfResult, buildingSummary, runWhatIf, resetWhatIf } = useBuilding();

  const [draft, setDraft] = useState(whatIfParams);

  const handleRunSimulation = () => {
    runWhatIf(draft);
  };

  const handleReset = () => {
    setDraft(DEFAULT_WHATIF_PARAMS);
    resetWhatIf();
  };

  const handleSyncLiveBaseline = () => {
    const next = {
      ...draft,
      monthlyKwh: buildingSummary.projectedMonthlyKwh,
    };
    setDraft(next);
    runWhatIf(next);
  };

  const costChartData = [
    {
      scenario: 'Monthly Electricity Cost',
      before: whatIfResult.currentCostInr,
      after: whatIfResult.optimizedCostInr,
    },
    {
      scenario: 'Annualized Electricity Cost',
      before: whatIfResult.currentCostInr * 12,
      after: whatIfResult.optimizedCostInr * 12,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F8FAFC] tracking-tight">
            What-If Energy Optimization Simulator
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Model category-specific HVAC, lighting, occupancy, and equipment optimizations before deploying across Smart Campus.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSyncLiveBaseline}
            className="px-3.5 py-2 rounded-lg bg-[#111C2E] border border-slate-400/20 text-xs font-semibold text-slate-200 hover:border-[#06B6D4]/50"
          >
            Use Live Campus ({buildingSummary.projectedMonthlyKwh.toLocaleString()} kWh)
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111C2E] border border-slate-400/20 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Simulation
          </button>
        </div>
      </div>

      {/* Explicit Estimate Notice */}
      <DemoBanner
        compact
        extraText="All optimization outputs are simulated estimates, not guaranteed real-world savings."
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: Interactive Simulation Controls */}
        <Card
          title="Optimization Controls"
          subtitle="Category-isolated parameters (50% AC • 22% Lighting • 28% Equipment)"
          action={<Sliders className="w-4 h-4 text-[#6366F1]" />}
          className="xl:col-span-4"
        >
          <div className="space-y-5">
            {/* Baseline Monthly kWh & Tariff */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="sim-monthly-kwh"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Monthly Usage (kWh)
                </label>
                <input
                  id="sim-monthly-kwh"
                  type="number"
                  min="1000"
                  step="1000"
                  value={draft.monthlyKwh}
                  onChange={(e) => setDraft({ ...draft, monthlyKwh: Number(e.target.value) })}
                  className="w-full rounded-lg bg-[#0B1220] border border-slate-400/20 px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#6366F1]"
                />
              </div>
              <div>
                <label
                  htmlFor="sim-tariff"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
                >
                  Tariff (₹ / kWh)
                </label>
                <input
                  id="sim-tariff"
                  type="number"
                  min="1"
                  max="30"
                  step="0.5"
                  value={draft.tariffInr}
                  onChange={(e) => setDraft({ ...draft, tariffInr: Number(e.target.value) })}
                  className="w-full rounded-lg bg-[#0B1220] border border-slate-400/20 px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#6366F1]"
                />
              </div>
            </div>

            {/* AC Usage Reduction Slider */}
            <div className="p-3.5 rounded-xl bg-[#0B1220] border border-slate-400/15">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                  <Wind className="w-4 h-4 text-[#06B6D4]" /> AC Usage Reduction
                </span>
                <span className="font-mono font-bold text-[#06B6D4]">{draft.acReductionPct}%</span>
              </div>
              <input
                type="range"
                aria-label="AC usage reduction percentage"
                min="0"
                max="50"
                step="1"
                value={draft.acReductionPct}
                onChange={(e) => setDraft({ ...draft, acReductionPct: Number(e.target.value) })}
                className="w-full accent-[#06B6D4]"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>0%</span>
                <span>Applies to AC category (50% share)</span>
                <span>50%</span>
              </div>
            </div>

            {/* Lighting Optimization Slider */}
            <div className="p-3.5 rounded-xl bg-[#0B1220] border border-slate-400/15">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                  <Lightbulb className="w-4 h-4 text-[#F59E0B]" /> Lighting Optimization
                </span>
                <span className="font-mono font-bold text-[#F59E0B]">
                  {draft.lightingReductionPct}%
                </span>
              </div>
              <input
                type="range"
                aria-label="Lighting optimization percentage"
                min="0"
                max="50"
                step="1"
                value={draft.lightingReductionPct}
                onChange={(e) =>
                  setDraft({ ...draft, lightingReductionPct: Number(e.target.value) })
                }
                className="w-full accent-[#F59E0B]"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>0%</span>
                <span>Applies to Lighting (22% share)</span>
                <span>50%</span>
              </div>
            </div>

            {/* Toggles */}
            <div className="space-y-2.5">
              <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#0B1220] border border-slate-400/15 cursor-pointer hover:border-slate-400/35">
                <div className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-[#6366F1]" />
                  <div>
                    <div className="text-xs font-semibold text-white">Occupancy-Based Control</div>
                    <div className="text-[11px] text-slate-400">
                      Cuts idle waste on remaining AC (14%) &amp; Lights (18%)
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={draft.occupancyControl}
                  onChange={(e) => setDraft({ ...draft, occupancyControl: e.target.checked })}
                  className="w-4 h-4 accent-[#6366F1]"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#0B1220] border border-slate-400/15 cursor-pointer hover:border-slate-400/35">
                <div className="flex items-center gap-2.5">
                  <Cpu className="w-4 h-4 text-[#10B981]" />
                  <div>
                    <div className="text-xs font-semibold text-white">Equipment Optimization</div>
                    <div className="text-[11px] text-slate-400">
                      Reduces Lab &amp; Auxiliary category load by 15%
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={draft.equipmentOptimization}
                  onChange={(e) =>
                    setDraft({ ...draft, equipmentOptimization: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#10B981]"
                />
              </label>
            </div>

            {/* Prominent Run Simulation Button */}
            <button
              type="button"
              onClick={handleRunSimulation}
              className="w-full py-3 px-4 rounded-xl bg-[#6366F1] hover:bg-[#5558E6] text-white text-sm font-bold tracking-wide shadow-lg shadow-[#6366F1]/30 inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              RUN OPTIMIZATION SIMULATION
            </button>
          </div>
        </Card>

        {/* Right: Results, Before/After Charts & Explanations */}
        <div className="xl:col-span-8 space-y-5">
          {/* Result Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Current Monthly"
              value={`${whatIfResult.currentKwh.toLocaleString()} kWh`}
              subtext={`Cost: ${formatInr(whatIfResult.currentCostInr)}/mo`}
              icon={Zap}
              accent="primary"
            />
            <StatCard
              label="Optimized Monthly"
              value={`${whatIfResult.optimizedKwh.toLocaleString()} kWh`}
              subtext={`Cost: ${formatInr(whatIfResult.optimizedCostInr)}/mo`}
              icon={ArrowDownRight}
              accent="secondary"
            />
            <StatCard
              label="Est. Monthly Savings"
              value={formatInr(whatIfResult.monthlySavingsInr)}
              subtext={`${whatIfResult.unitsSaved.toLocaleString()} kWh saved (${whatIfResult.reductionPct}%)`}
              icon={IndianRupee}
              accent="success"
            />
            <StatCard
              label="Est. Annual Savings"
              value={formatInr(whatIfResult.annualSavingsInr)}
              subtext={`~${whatIfResult.co2SavedKgMonth.toLocaleString()} kg CO₂/mo avoided`}
              icon={Leaf}
              accent="success"
            />
          </div>

          {/* Before vs After Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card
              title="Before vs After Energy by Category (kWh)"
              subtitle="Non-overlapping category savings model (Simulated Estimate)"
            >
              <div className="h-68 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={whatIfResult.categories}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="category" stroke="#94A3B8" fontSize={10} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="beforeKwh" name="Current (kWh)" fill="#6366F1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="afterKwh" name="Optimized (kWh)" fill="#10B981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card
              title="Before vs After Electricity Cost (₹)"
              subtitle={`Calculated at ₹${whatIfResult.inputs.tariffInr}/kWh (Simulated Estimate)`}
            >
              <div className="h-68 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={costChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="scenario" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(val) => [formatInr(val), 'Estimated Cost']}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="before" name="Current Cost (₹)" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="after" name="Optimized Cost (₹)" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Optimization Breakdown & Explanation */}
          <Card
            title="Optimization Breakdown & Explanation (Simulated Estimates)"
            subtitle={`Last simulated at ${new Date(whatIfResult.runTimestamp).toLocaleTimeString()}`}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
              {whatIfResult.categories.map((cat) => (
                <div
                  key={cat.category}
                  className="p-3.5 rounded-xl bg-[#0B1220] border border-slate-400/15"
                >
                  <div className="text-xs font-semibold text-white">{cat.category}</div>
                  <div className="mt-2 flex items-baseline justify-between text-xs">
                    <span className="text-slate-400">Before:</span>
                    <span className="font-mono text-slate-200">{cat.beforeKwh.toLocaleString()} kWh</span>
                  </div>
                  <div className="mt-1 flex items-baseline justify-between text-xs">
                    <span className="text-slate-400">After:</span>
                    <span className="font-mono text-[#06B6D4] font-semibold">
                      {cat.afterKwh.toLocaleString()} kWh
                    </span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-400/10 flex items-baseline justify-between text-xs">
                    <span className="text-[#10B981] font-semibold">Saved:</span>
                    <span className="font-mono text-[#10B981] font-bold">
                      {cat.savedKwh.toLocaleString()} kWh ({formatInr(cat.beforeCost - cat.afterCost)})
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              {whatIfResult.explanations.map((exp, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-[#0B1220]/80 border border-slate-400/10 text-xs text-slate-300 leading-relaxed"
                >
                  • {exp}
                </div>
              ))}
              <p className="text-[11px] text-slate-400 pt-1">
                Disclaimer: Results above are simulated analytical estimates for hackathon planning and are not guaranteed real-world savings.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
