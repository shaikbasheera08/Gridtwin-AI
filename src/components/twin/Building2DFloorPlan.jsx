import { Fan, Lightbulb, Thermometer, Users, Wind, Zap } from 'lucide-react';
import { StatusBadge } from '../ui/Primitives';

const STATUS_STYLE = {
  normal: 'border-[#10B981]/50 bg-[#10B981]/10 hover:bg-[#10B981]/18',
  warning: 'border-[#F59E0B]/60 bg-[#F59E0B]/12 hover:bg-[#F59E0B]/20',
  abnormal: 'border-[#EF4444]/65 bg-[#EF4444]/12 hover:bg-[#EF4444]/20',
  offline: 'border-slate-500/45 bg-slate-700/20 hover:bg-slate-700/30',
};

export default function Building2DFloorPlan({ rooms, selectedFloor, selectedRoomId, onSelectRoom }) {
  const floorsToShow =
    selectedFloor === 'all' ? [5, 4, 3, 2, 1] : [Number(selectedFloor)];

  return (
    <div className="space-y-4">
      {floorsToShow.map((floorNum) => {
        const floorRooms = rooms.filter((r) => r.floor === floorNum);
        const floorKw = floorRooms.reduce((s, r) => s + r.energyConsumption, 0).toFixed(1);

        return (
          <div
            key={floorNum}
            className="rounded-xl bg-[#09101D] border border-slate-400/15 p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-0.5 rounded-md bg-[#6366F1]/20 border border-[#6366F1]/35 text-xs font-bold text-[#818CF8]">
                  FLOOR {floorNum}
                </span>
                <span className="text-xs text-slate-400">
                  4 Smart Zones • Academic &amp; Research Wings
                </span>
              </div>
              <span className="text-xs font-mono font-semibold text-[#06B6D4]">
                {floorKw} kW live
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {floorRooms.map((room) => {
                const isSelected = room.id === selectedRoomId;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => onSelectRoom(room.id)}
                    className={`text-left p-3.5 rounded-xl border-2 transition-all ${
                      STATUS_STYLE[room.status] || STATUS_STYLE.normal
                    } ${
                      isSelected
                        ? 'ring-2 ring-[#06B6D4] ring-offset-2 ring-offset-[#09101D]'
                        : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-mono text-slate-300">
                          ROOM {room.id} • {room.type.toUpperCase()}
                        </div>
                        <div className="text-sm font-semibold text-white mt-0.5">
                          {room.name}
                        </div>
                      </div>
                      <StatusBadge status={room.status} />
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-slate-300">
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Users className="w-3.5 h-3.5 text-[#06B6D4]" />
                        {room.occupancy}/{room.capacity}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Thermometer className="w-3.5 h-3.5 text-[#F59E0B]" />
                        {room.temperature !== null ? `${room.temperature.toFixed(1)}°C` : 'OFF'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Zap className="w-3.5 h-3.5 text-[#6366F1]" />
                        {room.energyConsumption.toFixed(1)} kW
                      </span>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-400/15 flex items-center gap-3 text-[11px] text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <Wind className="w-3 h-3" /> AC: {room.acStatus}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Lightbulb className="w-3 h-3" /> Lights: {room.lightingStatus}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Fan className="w-3 h-3" /> Fans: {room.fanStatus}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
