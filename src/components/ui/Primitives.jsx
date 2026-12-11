import { Radio } from 'lucide-react';

export function formatInr(amount) {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function Card({ title, subtitle, action, children, className = '' }) {
  return (
    <section
      className={`rounded-xl bg-[#111C2E] border border-slate-400/15 shadow-lg shadow-black/20 ${className}`}
    >
      {(title || action) && (
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-400/10">
          <div>
            {title && <h2 className="text-sm font-semibold text-[#F8FAFC] tracking-tight">{title}</h2>}
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="flex items-center gap-2">{action}</div>}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = 'primary',
  trend,
  onClick,
}) {
  const accentMap = {
    primary: 'text-[#6366F1] bg-[#6366F1]/12 border-[#6366F1]/25',
    secondary: 'text-[#06B6D4] bg-[#06B6D4]/12 border-[#06B6D4]/25',
    success: 'text-[#10B981] bg-[#10B981]/12 border-[#10B981]/25',
    warning: 'text-[#F59E0B] bg-[#F59E0B]/12 border-[#F59E0B]/25',
    danger: 'text-[#EF4444] bg-[#EF4444]/12 border-[#EF4444]/25',
  };

  return (
    <div
      onClick={onClick}
      className={`rounded-xl bg-[#111C2E] border border-slate-400/15 p-4 shadow-md shadow-black/20 transition-all duration-200 hover:border-slate-400/30 hover:bg-[#152238] ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider truncate">{label}</p>
          <p className="mt-2 text-2xl font-bold text-[#F8FAFC] tracking-tight tabular-nums">{value}</p>
          {subtext && <p className="mt-1 text-xs text-slate-400 truncate">{subtext}</p>}
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-lg border shrink-0 ${accentMap[accent] || accentMap.primary}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-3 pt-2.5 border-t border-slate-400/10 flex items-center justify-between text-xs">
          <span className="text-slate-400">{trend.label}</span>
          <span
            className={`font-medium ${
              trend.tone === 'good'
                ? 'text-[#10B981]'
                : trend.tone === 'bad'
                ? 'text-[#EF4444]'
                : 'text-[#06B6D4]'
            }`}
          >
            {trend.value}
          </span>
        </div>
      )}
    </div>
  );
}

export function StatusBadge({ status, label }) {
  const normalized = String(status || 'normal').toLowerCase();
  const styles = {
    normal: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
    optimal: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
    resolved: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
    executed: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30',
    warning: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
    acknowledged: 'bg-[#06B6D4]/15 text-[#06B6D4] border-[#06B6D4]/30',
    approved: 'bg-[#06B6D4]/15 text-[#06B6D4] border-[#06B6D4]/30',
    info: 'bg-[#6366F1]/15 text-[#818CF8] border-[#6366F1]/30',
    abnormal: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30',
    critical: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30',
    active: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30',
    offline: 'bg-slate-500/20 text-slate-300 border-slate-500/35',
    rejected: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
    pending: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide border ${
        styles[normalized] || styles.info
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {label || status}
    </span>
  );
}

export function DemoBanner({ compact = false, extraText }) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-3.5 ${
        compact ? 'py-1.5 text-xs' : 'py-2.5 text-xs sm:text-sm'
      }`}
    >
      <div className="flex items-center gap-2 text-[#67E8F9] font-medium">
        <Radio className="w-4 h-4 shrink-0 text-[#06B6D4]" />
        <span className="font-semibold tracking-wide">DEMO MODE – SIMULATED IOT DATA</span>
        <span className="hidden sm:inline text-slate-300 font-normal">
          • Sensor values, forecasts, and automation actions are simulated estimates (no physical hardware connected).
        </span>
      </div>
      {extraText && <span className="text-xs text-slate-300 font-mono">{extraText}</span>}
    </div>
  );
}
