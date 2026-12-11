import {
  Activity,
  BarChart3,
  Bot,
  Building2,
  FileText,
  LayoutDashboard,
  Settings,
  Sliders,
  X,
  Zap,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useBuilding } from '../../context/BuildingContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/digital-twin', label: 'Digital Twin', icon: Building2 },
  { to: '/iot-monitoring', label: 'IoT Monitoring', icon: Activity },
  { to: '/ai-intelligence', label: 'AI Intelligence', icon: Bot, badgeKey: 'alerts' },
  { to: '/energy-analytics', label: 'Energy Analytics', icon: BarChart3 },
  { to: '/what-if', label: 'What-if Simulation', icon: Sliders },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  const { buildingSummary, isSimulating } = useBuilding();

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0F172A] border-r border-slate-400/15 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-400/15">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#6366F1] flex items-center justify-center shadow-md shadow-[#6366F1]/25">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-[#F8FAFC] leading-none">
                GridTwin <span className="text-[#06B6D4]">AI</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 tracking-wide uppercase">
                Building Digital Twin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tagline Box */}
        <div className="mx-4 mt-4 mb-2 rounded-lg bg-[#111C2E] border border-slate-400/10 px-3 py-2.5">
          <p className="text-[11px] text-slate-300 leading-relaxed">
            “Don&apos;t just monitor buildings. <span className="text-[#06B6D4] font-medium">Make them intelligent.</span>”
          </p>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto" aria-label="Primary Navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, badgeKey }) => {
            const badgeValue =
              badgeKey === 'alerts' && buildingSummary.activeAlertsCount > 0
                ? buildingSummary.activeAlertsCount
                : null;

            return (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-[#6366F1]/18 text-white border border-[#6366F1]/40 shadow-sm'
                      : 'text-slate-400 hover:text-[#F8FAFC] hover:bg-slate-800/60 border border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon
                        className={`w-4 h-4 ${isActive ? 'text-[#818CF8]' : 'text-slate-400'}`}
                      />
                      <span>{label}</span>
                    </span>
                    {badgeValue !== null && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30">
                        {badgeValue}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Telemetry Summary */}
        <div className="p-4 border-t border-slate-400/15 bg-[#0B1220]/50">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-400">Telemetry Stream</span>
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                isSimulating ? 'text-[#10B981]' : 'text-[#F59E0B]'
              }`}
            >
              <span className="relative flex h-2 w-2">
                {isSimulating && (
                  <span className="live-dot-ring absolute inline-flex h-full w-full rounded-full bg-[#10B981]" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    isSimulating ? 'bg-[#10B981]' : 'bg-[#F59E0B]'
                  }`}
                />
              </span>
              {isSimulating ? 'Live' : 'Paused'}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Campus Load</span>
            <span className="font-mono text-[#F8FAFC] font-semibold">
              {buildingSummary.totalLiveKw.toFixed(1)} kW
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
