import {
  Box,
  Fan,
  Layers,
  Lightbulb,
  Map,
  Power,
  RotateCcw,
  Thermometer,
  Users,
  Wind,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import Building2DFloorPlan from '../components/twin/Building2DFloorPlan';
import Building3DCanvas from '../components/twin/Building3DCanvas';
import { Card, DemoBanner, StatusBadge } from '../components/ui/Primitives';
import { useBuilding } from '../context/BuildingContext';

export default function DigitalTwinPage() {
  const { rooms, selectedRoomId, setSelectedRoomId, updateRoomControl } = useBuilding();

  const [selectedFloor, setSelectedFloor] = useState('all');
  const [viewMode, setViewMode] = useState('3d');
  const [exploded, setExploded] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [webglFailed, setWebglFailed] = useState(false);

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) || rooms[0];

  const handleToggleAC = () => {
    if (selectedRoom.status === 'offline') return;
    updateRoomControl(selectedRoom.id, {
      acStatus: selectedRoom.acStatus === 'ON' ? 'OFF' : 'ON',
    });
  };

  const handleToggleLights = () => {
    if (selectedRoom.status === 'offline') return;
    updateRoomControl(selectedRoom.id, {
      lightingStatus: selectedRoom.lightingStatus === 'ON' ? 'OFF' : 'ON',
    });
  };

  const handleToggleFans = () => {
    if (selectedRoom.status === 'offline') return;
    updateRoomControl(selectedRoom.id, {
      fanStatus: selectedRoom.fanStatus === 'ON' ? 'OFF' : 'ON',
    });
  };

  const handleToggleOccupancy = () => {
    if (selectedRoom.status === 'offline') return;
    const nextOcc =
      selectedRoom.occupancy > 0 ? 0 : Math.round(selectedRoom.capacity * 0.72);
    updateRoomControl(selectedRoom.id, { occupancy: nextOcc });
  };

  const handleToggleOffline = () => {
    updateRoomControl(selectedRoom.id, {
      status: selectedRoom.status === 'offline' ? 'normal' : 'offline',
    });
  };

  const effectiveView = webglFailed ? '2d' : viewMode;

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F8FAFC] tracking-tight">
            Interactive Building Digital Twin
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            5-floor Smart Campus model (20 rooms). Click any room in 3D or 2D floor view to inspect live sensors and simulate controls.
          </p>
        </div>

        {/* View & Floor Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-[#111C2E] border border-slate-400/15 p-1">
            <button
              type="button"
              disabled={webglFailed}
              onClick={() => setViewMode('3d')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                effectiveView === '3d'
                  ? 'bg-[#6366F1] text-white'
                  : 'text-slate-300 hover:text-white disabled:opacity-40'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              3D Twin
            </button>
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                effectiveView === '2d'
                  ? 'bg-[#6366F1] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              2D Floor Plan
            </button>
          </div>

          {effectiveView === '3d' && (
            <>
              <button
                type="button"
                onClick={() => setExploded((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                  exploded
                    ? 'bg-[#06B6D4]/15 border-[#06B6D4]/40 text-[#67E8F9]'
                    : 'bg-[#111C2E] border-slate-400/15 text-slate-300 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {exploded ? 'Collapsed Stack' : 'Explode Floors'}
              </button>
              <button
                type="button"
                onClick={() => setResetSignal((n) => n + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#111C2E] border border-slate-400/15 text-xs font-semibold text-slate-300 hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset View
              </button>
            </>
          )}
        </div>
      </div>

      <DemoBanner compact />

      {/* Floor Selector & Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#111C2E] border border-slate-400/15 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-400 mr-2">Floor Filter:</span>
          {['all', '1', '2', '3', '4', '5'].map((fl) => (
            <button
              key={fl}
              type="button"
              onClick={() => setSelectedFloor(fl)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                selectedFloor === fl
                  ? 'bg-[#6366F1] text-white'
                  : 'bg-[#0B1220] text-slate-300 hover:text-white border border-slate-400/15'
              }`}
            >
              {fl === 'all' ? 'All 5 Floors' : `Floor ${fl}`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" /> Normal
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" /> Warning
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" /> Abnormal
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-[#64748B]" /> Offline
          </span>
        </div>
      </div>

      {/* Main Split View: 3D/2D Twin + Room Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 space-y-4">
          {effectiveView === '3d' ? (
            <Building3DCanvas
              rooms={rooms}
              selectedFloor={selectedFloor}
              selectedRoomId={selectedRoomId}
              exploded={exploded}
              onSelectRoom={setSelectedRoomId}
              onWebGLError={() => setWebglFailed(true)}
              resetSignal={resetSignal}
            />
          ) : (
            <Building2DFloorPlan
              rooms={rooms}
              selectedFloor={selectedFloor}
              selectedRoomId={selectedRoomId}
              onSelectRoom={setSelectedRoomId}
            />
          )}

          {/* Quick Room Strip Selector */}
          <Card title="Quick Room Matrix (All 20 Smart Campus Spaces)" subtitle="Click any room chip to focus telemetry">
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2">
              {rooms
                .filter((r) => selectedFloor === 'all' || r.floor === Number(selectedFloor))
                .map((room) => {
                  const dotColor =
                    room.status === 'normal'
                      ? 'bg-[#10B981]'
                      : room.status === 'warning'
                      ? 'bg-[#F59E0B]'
                      : room.status === 'abnormal'
                      ? 'bg-[#EF4444]'
                      : 'bg-slate-500';
                  const active = room.id === selectedRoomId;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => setSelectedRoomId(room.id)}
                      className={`px-2.5 py-2 rounded-lg border text-left transition-all ${
                        active
                          ? 'bg-[#6366F1]/20 border-[#6366F1] text-white'
                          : 'bg-[#0B1220] border-slate-400/15 text-slate-300 hover:border-slate-400/35'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold">{room.id}</span>
                        <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {room.type}
                      </div>
                    </button>
                  );
                })}
            </div>
          </Card>
        </div>

        {/* Room Details & Control Panel */}
        <div className="xl:col-span-4 space-y-4">
          <Card
            title={`Room ${selectedRoom.id} — Telemetry & Controls`}
            subtitle={`${selectedRoom.name} • Floor ${selectedRoom.floor} (${selectedRoom.wing})`}
            action={<StatusBadge status={selectedRoom.status} />}
          >
            <div className="space-y-4">
              {/* Key Metrics Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-[#0B1220] border border-slate-400/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Users className="w-3.5 h-3.5 text-[#06B6D4]" /> Occupancy
                  </div>
                  <div className="text-lg font-bold font-mono text-white mt-1">
                    {selectedRoom.status === 'offline'
                      ? 'OFFLINE'
                      : `${selectedRoom.occupancy} / ${selectedRoom.capacity}`}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#0B1220] border border-slate-400/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Thermometer className="w-3.5 h-3.5 text-[#F59E0B]" /> Temperature
                  </div>
                  <div className="text-lg font-bold font-mono text-white mt-1">
                    {selectedRoom.temperature !== null
                      ? `${selectedRoom.temperature.toFixed(1)} °C`
                      : 'OFFLINE'}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#0B1220] border border-slate-400/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Zap className="w-3.5 h-3.5 text-[#6366F1]" /> Energy Load
                  </div>
                  <div className="text-lg font-bold font-mono text-white mt-1">
                    {selectedRoom.energyConsumption.toFixed(2)} kW
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-[#0B1220] border border-slate-400/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Power className="w-3.5 h-3.5 text-[#10B981]" /> Baseline
                  </div>
                  <div className="text-lg font-bold font-mono text-white mt-1">
                    {selectedRoom.baselineKw.toFixed(2)} kW
                  </div>
                </div>
              </div>

              {/* Equipment Details */}
              <div className="rounded-lg bg-[#0B1220] border border-slate-400/10 divide-y divide-slate-400/10 text-xs">
                <div className="flex items-center justify-between px-3 py-2.5">
                  <span className="text-slate-400">Room ID / Type</span>
                  <span className="font-semibold text-white">
                    {selectedRoom.id} ({selectedRoom.type})
                  </span>
                </div>
                <div className="flex items-center justify-between px-3 py-2.5">
                  <span className="text-slate-400">Assigned HVAC</span>
                  <span className="font-mono text-slate-200">{selectedRoom.acUnitId}</span>
                </div>
                <div className="flex items-center justify-between px-3 py-2.5">
                  <span className="text-slate-400">AC Status</span>
                  <span className="font-semibold text-white">
                    {selectedRoom.acStatus} ({selectedRoom.acLoadKw.toFixed(1)} kW)
                  </span>
                </div>
                <div className="flex items-center justify-between px-3 py-2.5">
                  <span className="text-slate-400">Lighting Status</span>
                  <span className="font-semibold text-white">
                    {selectedRoom.lightingStatus} ({selectedRoom.lightingLoadKw.toFixed(1)} kW)
                  </span>
                </div>
                <div className="flex items-center justify-between px-3 py-2.5">
                  <span className="text-slate-400">Fans &amp; Ventilation</span>
                  <span className="font-semibold text-white">
                    {selectedRoom.fanStatus} ({selectedRoom.fanLoadKw.toFixed(1)} kW)
                  </span>
                </div>
                <div className="flex items-center justify-between px-3 py-2.5">
                  <span className="text-slate-400">Equipment Health</span>
                  <span className="font-mono text-[#10B981] font-semibold">
                    {selectedRoom.equipmentHealth}%
                  </span>
                </div>
              </div>

              {/* Simulated Room Controls */}
              <div>
                <p className="text-xs font-semibold text-slate-300 mb-2">
                  Simulated Room Controls (Updates Twin &amp; AI)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={selectedRoom.status === 'offline'}
                    onClick={handleToggleAC}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B1220] border border-slate-400/20 text-xs font-medium text-white hover:border-[#6366F1] disabled:opacity-40"
                  >
                    <Wind className="w-3.5 h-3.5 text-[#06B6D4]" />
                    AC: {selectedRoom.acStatus === 'ON' ? 'Turn OFF' : 'Turn ON'}
                  </button>
                  <button
                    type="button"
                    disabled={selectedRoom.status === 'offline'}
                    onClick={handleToggleLights}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B1220] border border-slate-400/20 text-xs font-medium text-white hover:border-[#6366F1] disabled:opacity-40"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-[#F59E0B]" />
                    Lights: {selectedRoom.lightingStatus === 'ON' ? 'Turn OFF' : 'Turn ON'}
                  </button>
                  <button
                    type="button"
                    disabled={selectedRoom.status === 'offline'}
                    onClick={handleToggleFans}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B1220] border border-slate-400/20 text-xs font-medium text-white hover:border-[#6366F1] disabled:opacity-40"
                  >
                    <Fan className="w-3.5 h-3.5 text-[#10B981]" />
                    Fans: {selectedRoom.fanStatus === 'ON' ? 'Turn OFF' : 'Turn ON'}
                  </button>
                  <button
                    type="button"
                    disabled={selectedRoom.status === 'offline'}
                    onClick={handleToggleOccupancy}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B1220] border border-slate-400/20 text-xs font-medium text-white hover:border-[#6366F1] disabled:opacity-40"
                  >
                    <Users className="w-3.5 h-3.5 text-[#6366F1]" />
                    {selectedRoom.occupancy > 0 ? 'Vacate Room' : 'Occupy Room'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleToggleOffline}
                  className={`mt-2 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    selectedRoom.status === 'offline'
                      ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]'
                      : 'bg-slate-800/70 border-slate-500/30 text-slate-300 hover:text-white'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  {selectedRoom.status === 'offline'
                    ? 'Bring Room Gateway Online'
                    : 'Simulate Sensor Offline'}
                </button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
