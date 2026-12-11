import { Bell, Building2, CheckCircle2, Palette, RotateCcw, Save, Zap } from 'lucide-react';
import { useState } from 'react';
import { Card, DemoBanner } from '../components/ui/Primitives';
import { useBuilding } from '../context/BuildingContext';
import { DEFAULT_SETTINGS } from '../data/initialBuildingData';

export default function SettingsPage() {
  const { settings, updateSettings, resetAllData } = useBuilding();

  const [form, setForm] = useState(settings);
  const [savedNotice, setSavedNotice] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(form);
    setSavedNotice('Settings saved to LocalStorage and applied across all modules.');
    setTimeout(() => setSavedNotice(''), 4000);
  };

  const handleResetDemo = () => {
    resetAllData();
    setForm(DEFAULT_SETTINGS);
    setSavedNotice('All simulated building data, alerts, and preferences restored to defaults.');
    setTimeout(() => setSavedNotice(''), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F8FAFC] tracking-tight">
            Platform &amp; Building Settings
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure Smart Campus metadata, electricity tariff, IoT simulation cadence, theme, and alert preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetDemo}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/35 text-xs font-semibold text-[#EF4444] hover:bg-[#EF4444]/25"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All Demo Data
        </button>
      </div>

      <DemoBanner compact />

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-lg bg-[#10B981]/15 border border-[#10B981]/35 px-4 py-2.5 text-xs font-medium text-[#10B981]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Building Information */}
          <Card
            title="Building Information"
            subtitle="Metadata displayed in topbar, dashboards, and exported reports"
            action={<Building2 className="w-4 h-4 text-[#06B6D4]" />}
          >
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Building Name
                </label>
                <input
                  type="text"
                  value={form.buildingName}
                  onChange={(e) => setForm({ ...form, buildingName: e.target.value })}
                  className="w-full rounded-lg bg-[#0B1220] border border-slate-400/20 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366F1]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Campus Code
                  </label>
                  <input
                    type="text"
                    value={form.campusCode}
                    onChange={(e) => setForm({ ...form, campusCode: e.target.value })}
                    className="w-full rounded-lg bg-[#0B1220] border border-slate-400/20 px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#6366F1]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Floor Area (sq ft)
                  </label>
                  <input
                    type="number"
                    value={form.totalAreaSqFt}
                    onChange={(e) =>
                      setForm({ ...form, totalAreaSqFt: Number(e.target.value) })
                    }
                    className="w-full rounded-lg bg-[#0B1220] border border-slate-400/20 px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#6366F1]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Campus Location
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full rounded-lg bg-[#0B1220] border border-slate-400/20 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366F1]"
                />
              </div>
            </div>
          </Card>

          {/* Electricity Tariff & Simulation Speed */}
          <Card
            title="Energy Tariff &amp; Simulation Cadence"
            subtitle="Changes update live cost metrics and IoT tick rate"
            action={<Zap className="w-4 h-4 text-[#F59E0B]" />}
          >
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Commercial Electricity Tariff (₹ per kWh)
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  step="0.5"
                  value={form.tariffInr}
                  onChange={(e) => setForm({ ...form, tariffInr: Number(e.target.value) })}
                  className="w-full rounded-lg bg-[#0B1220] border border-slate-400/20 px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-[#6366F1]"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Used across Dashboard, Energy Analytics, AI Agent ROI, and Cost Reports.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Simulated IoT Update Speed
                </label>
                <select
                  value={form.simulationSpeedMs}
                  onChange={(e) =>
                    setForm({ ...form, simulationSpeedMs: Number(e.target.value) })
                  }
                  className="w-full rounded-lg bg-[#0B1220] border border-slate-400/20 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#6366F1]"
                >
                  <option value={1000}>Fast (1.0 second interval)</option>
                  <option value={2500}>Normal (2.5 seconds interval)</option>
                  <option value={5000}>Relaxed (5.0 seconds interval)</option>
                </select>
              </div>
            </div>
          </Card>

          {/* Theme Preferences */}
          <Card
            title="Interface Theme Preferences"
            subtitle="Enterprise dark workspace variants"
            action={<Palette className="w-4 h-4 text-[#6366F1]" />}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'obsidian', name: 'Obsidian Navy', desc: 'Default #0B1220 SaaS' },
                { id: 'slate-ops', name: 'Slate Ops', desc: 'Deep twilight slate' },
                { id: 'high-contrast', name: 'High Contrast', desc: 'Crisp border contrast' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setForm({ ...form, theme: t.id })}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    form.theme === t.id
                      ? 'bg-[#6366F1]/20 border-[#6366F1] text-white'
                      : 'bg-[#0B1220] border-slate-400/15 text-slate-300 hover:border-slate-400/35'
                  }`}
                >
                  <div className="text-xs font-semibold">{t.name}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{t.desc}</div>
                </button>
              ))}
            </div>
          </Card>

          {/* Notification Preferences */}
          <Card
            title="Notification Preferences"
            subtitle="Configure alert badge and automated lifecycle behavior"
            action={<Bell className="w-4 h-4 text-[#10B981]" />}
          >
            <div className="space-y-3">
              <label className="flex items-center justify-between p-3 rounded-lg bg-[#0B1220] border border-slate-400/15 cursor-pointer">
                <div>
                  <div className="text-xs font-semibold text-white">Critical Anomaly Alerts</div>
                  <div className="text-[11px] text-slate-400">
                    Highlight unoccupied HVAC/lighting and thermal spikes
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={form.notifications.criticalToasts}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      notifications: {
                        ...form.notifications,
                        criticalToasts: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 accent-[#6366F1]"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-lg bg-[#0B1220] border border-slate-400/15 cursor-pointer">
                <div>
                  <div className="text-xs font-semibold text-white">Predictive Maintenance Advisories</div>
                  <div className="text-[11px] text-slate-400">
                    Show warnings when equipment drifts above baseline
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={form.notifications.warningToasts}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      notifications: {
                        ...form.notifications,
                        warningToasts: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 accent-[#6366F1]"
                />
              </label>
            </div>
          </Card>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6366F1] hover:bg-[#5558E6] text-sm font-semibold text-white shadow-lg shadow-[#6366F1]/25 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
