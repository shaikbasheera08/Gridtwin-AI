import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  Menu,
  Pause,
  Play,
  Search,
  User,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBuilding } from '../../context/BuildingContext';
import { StatusBadge } from '../ui/Primitives';

export default function Topbar({ onMenuClick }) {
  const navigate = useNavigate();
  const {
    settings,
    rooms,
    alerts,
    buildingSummary,
    isSimulating,
    toggleSimulation,
    selectedWing,
    setSelectedWing,
    searchQuery,
    setSearchQuery,
    setSelectedRoomId,
    acknowledgeAlert,
  } = useBuilding();

  const [showAlerts, setShowAlerts] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const activeAlerts = useMemo(
    () => alerts.filter((a) => a.status === 'active').slice(0, 5),
    [alerts]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return rooms
      .filter(
        (r) =>
          r.id.toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          r.type.toLowerCase().includes(q) ||
          `floor ${r.floor}`.includes(q)
      )
      .slice(0, 6);
  }, [rooms, searchQuery]);

  const handleSelectRoom = (roomId) => {
    setSelectedRoomId(roomId);
    setSearchQuery('');
    navigate('/digital-twin');
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#0F172A]/95 backdrop-blur border-b border-slate-400/15 px-4 lg:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile toggle + Building Selector */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 bg-[#111C2E] border border-slate-400/15 rounded-lg px-3 py-1.5">
          <Building2 className="w-4 h-4 text-[#06B6D4] shrink-0" />
          <div className="hidden sm:block text-xs font-semibold text-white whitespace-nowrap">
            {settings.buildingName}
          </div>
          <span className="hidden sm:inline text-slate-500">/</span>
          <select
            value={selectedWing}
            onChange={(e) => setSelectedWing(e.target.value)}
            aria-label="Building wing selector"
            className="bg-transparent text-xs text-slate-200 font-medium focus:outline-none cursor-pointer"
          >
            <option value="All Wings" className="bg-[#0F172A]">
              All Wings (20 Rooms)
            </option>
            <option value="Academic Wing" className="bg-[#0F172A]">
              Academic Wing (Classrooms)
            </option>
            <option value="Research Wing" className="bg-[#0F172A]">
              Research Wing (Laboratories)
            </option>
          </select>
        </div>
      </div>

      {/* Center: Search */}
      <div className="relative flex-1 max-w-md hidden md:block">
        <div className="flex items-center gap-2 bg-[#111C2E] border border-slate-400/15 rounded-lg px-3 py-1.5 focus-within:border-[#6366F1]/60">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search room ID (e.g. 204), lab, or floor..."
            className="w-full bg-transparent text-xs text-[#F8FAFC] placeholder-slate-400 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[11px] text-slate-400 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {searchResults.length > 0 && (
          <div className="absolute left-0 right-0 mt-2 rounded-xl bg-[#111C2E] border border-slate-400/20 shadow-2xl overflow-hidden z-50">
            <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-400/10">
              Jump to Room in Digital Twin
            </div>
            {searchResults.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => handleSelectRoom(room.id)}
                className="w-full flex items-center justify-between px-3 py-2 text-left text-xs hover:bg-slate-800/70 transition-colors"
              >
                <div>
                  <span className="font-semibold text-white">Room {room.id}</span>
                  <span className="text-slate-400 ml-2">{room.name}</span>
                </div>
                <StatusBadge status={room.status} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right: System Status + Simulation Toggle + Notifications + Profile */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={toggleSimulation}
          title={isSimulating ? 'Pause IoT simulation' : 'Resume IoT simulation'}
          className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            isSimulating
              ? 'bg-[#10B981]/12 text-[#10B981] border-[#10B981]/30 hover:bg-[#10B981]/20'
              : 'bg-[#F59E0B]/12 text-[#F59E0B] border-[#F59E0B]/30 hover:bg-[#F59E0B]/20'
          }`}
        >
          {isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isSimulating ? 'IoT Live' : 'IoT Paused'}</span>
        </button>

        <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#111C2E] border border-slate-400/15 text-xs">
          <span className="text-slate-400">Status:</span>
          <span
            className={`font-semibold ${
              buildingSummary.operationalHealth === 'Optimal'
                ? 'text-[#10B981]'
                : buildingSummary.operationalHealth === 'Degraded Efficiency'
                ? 'text-[#F59E0B]'
                : 'text-[#EF4444]'
            }`}
          >
            {buildingSummary.operationalHealth}
          </span>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowAlerts((v) => !v);
              setShowProfile(false);
            }}
            className="relative p-2 rounded-lg bg-[#111C2E] border border-slate-400/15 text-slate-300 hover:text-white hover:border-slate-400/35"
            aria-label="Open notifications"
          >
            <Bell className="w-4 h-4" />
            {buildingSummary.activeAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#EF4444] text-[10px] font-bold text-white flex items-center justify-center">
                {buildingSummary.activeAlertsCount}
              </span>
            )}
          </button>

          {showAlerts && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[#111C2E] border border-slate-400/20 shadow-2xl z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-400/10">
                <span className="text-xs font-semibold text-white">
                  Active Alerts ({buildingSummary.activeAlertsCount})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowAlerts(false);
                    navigate('/ai-intelligence');
                  }}
                  className="text-xs text-[#06B6D4] hover:underline"
                >
                  Open AI Center
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-400/10">
                {activeAlerts.length === 0 ? (
                  <p className="p-4 text-xs text-slate-400 text-center">No active alerts.</p>
                ) : (
                  activeAlerts.map((alert) => (
                    <div key={alert.id} className="p-3 hover:bg-slate-800/40">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <StatusBadge status={alert.severity} />
                        <span className="text-[11px] font-mono text-slate-400">
                          {alert.roomId}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 leading-snug">{alert.description}</p>
                      <div className="mt-2 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="inline-flex items-center gap-1 text-[11px] text-[#10B981] hover:underline"
                        >
                          <Check className="w-3 h-3" /> Acknowledge
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setShowProfile((v) => !v);
              setShowAlerts(false);
            }}
            className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-lg bg-[#111C2E] border border-slate-400/15 hover:border-slate-400/35"
          >
            <div className="w-6 h-6 rounded-full bg-[#6366F1]/25 border border-[#6366F1]/50 flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-[#818CF8]" />
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-medium text-white leading-none">Ops Admin</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Facility Lead</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {showProfile && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl bg-[#111C2E] border border-slate-400/20 shadow-2xl z-50 p-2">
              <div className="px-3 py-2 border-b border-slate-400/10 mb-1">
                <p className="text-xs font-semibold text-white">Campus Facility Ops</p>
                <p className="text-[11px] text-slate-400">{settings.campusCode}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowProfile(false);
                  navigate('/settings');
                }}
                className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-slate-800/70 rounded-lg"
              >
                Building & Tariff Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowProfile(false);
                  navigate('/reports');
                }}
                className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-slate-800/70 rounded-lg"
              >
                Export Ops Reports
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
