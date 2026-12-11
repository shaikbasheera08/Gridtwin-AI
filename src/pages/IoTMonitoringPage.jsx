import {
  Activity,
  Cpu,
  Pause,
  Play,
  SlidersHorizontal,
  Thermometer,
  Users,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, DemoBanner, StatCard, StatusBadge } from '../components/ui/Primitives';
import { useBuilding } from '../context/BuildingContext';
import { SIMULATION_SCENARIOS } from '../services/iotSimulator';

const TOOLTIP_STYLE = {
  backgroundColor: '#0F172A',
  border: '1px solid rgba(148,163,184,0.2)',
  borderRadius: '8px',
  color: '#F8FAFC',
  fontSize: '12px',
};

const SENSOR_TYPES = [
  'All',
  'Temperature',
  'Occupancy',
  'Electricity',
  'AC Operation',
  'Lighting',
  'Equipment',
];

export default function IoTMonitoringPage() {
  const navigate = useNavigate();
  const {
    settings,
    sensors,
    buildingSummary,
    telemetryStream,
    isSimulating,
    lastUpdated,
    toggleSimulation,
    triggerScenario,
    setSelectedRoomId,
  } = useBuilding();

  const [typeFilter, setTypeFilter] = useState('All');
  const [floorFilter, setFloorFilter] = useState('all');

  const filteredSensors = useMemo(() => {
    return sensors.filter((s) => {
      const matchType = typeFilter === 'All' || s.sensorType === typeFilter;
      const matchFloor = floorFilter === 'all' || s.floor === Number(floorFilter);
      return matchType && matchFloor;
    });
  }, [sensors, typeFilter, floorFilter]);

  const handleRoomJump = (roomId) => {
    setSelectedRoomId(roomId);
    navigate('/digital-twin');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F8FAFC] tracking-tight">
            Simulated IoT Telemetry &amp; Sensor Network
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time-style simulated sensor stream across {sensors.length} virtual endpoints (20 rooms × 6 telemetry channels).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-mono text-slate-400 bg-[#111C2E] border border-slate-400/15 px-3 py-2 rounded-lg">
            Interval: {(settings.simulationSpeedMs / 1000).toFixed(1)}s • Last tick:{' '}
            {new Date(lastUpdated).toLocaleTimeString()}
          </span>
          <button
            type="button"
            onClick={toggleSimulation}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              isSimulating
                ? 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/40 hover:bg-[#F59E0B]/25'
                : 'bg-[#10B981] text-white hover:bg-[#0EA572]'
            }`}
          >
            {isSimulating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isSimulating ? 'Pause Simulation' : 'Resume Simulation'}
          </button>
        </div>
      </div>

      {/* Mandatory Visible Demo Banner */}
      <DemoBanner extraText={`${sensors.length} Virtual Sensors`} />

      {/* Live Snapshot KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Live Campus Load"
          value={`${buildingSummary.totalLiveKw.toFixed(2)} kW`}
          subtext="Aggregated from simulated smart meters"
          icon={Zap}
          accent="primary"
        />
        <StatCard
          label="Avg Indoor Temp"
          value={`${buildingSummary.avgTemperature} °C`}
          subtext="Online thermal probes"
          icon={Thermometer}
          accent="warning"
        />
        <StatCard
          label="Live Occupancy"
          value={`${buildingSummary.totalOccupants} Persons`}
          subtext={`${buildingSummary.occupiedRooms} / ${buildingSummary.totalRooms} rooms occupied`}
          icon={Users}
          accent="secondary"
        />
        <StatCard
          label="Active Virtual Sensors"
          value={`${sensors.filter((s) => s.status !== 'offline').length} / ${sensors.length}`}
          subtext={`${buildingSummary.offlineRooms} room gateway(s) offline`}
          icon={Cpu}
          accent={buildingSummary.offlineRooms > 0 ? 'danger' : 'success'}
        />
      </div>

      {/* Real-time-style Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card
          title="Live Campus Power Stream (Simulated)"
          subtitle="Rolling telemetry window (kW)"
          action={
            <span className="inline-flex items-center gap-1.5 text-xs text-[#06B6D4] font-mono">
              <Activity className="w-3.5 h-3.5" /> {isSimulating ? 'STREAMING' : 'PAUSED'}
            </span>
          }
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={telemetryStream}>
                <defs>
                  <linearGradient id="iotKwGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="time" stroke="#94A3B8" fontSize={10} />
                <YAxis stroke="#94A3B8" fontSize={11} domain={['auto', 'auto']} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area
                  type="monotone"
                  dataKey="totalKw"
                  name="Total Load (kW)"
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                  fill="url(#iotKwGrad)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Thermal & Occupancy Telemetry Stream"
          subtitle="Rolling indoor temperature (°C) and occupant count"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={telemetryStream}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="time" stroke="#94A3B8" fontSize={10} />
                <YAxis yAxisId="left" stroke="#F59E0B" fontSize={11} domain={[18, 30]} />
                <YAxis yAxisId="right" orientation="right" stroke="#6366F1" fontSize={11} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="avgTemp"
                  name="Avg Temp (°C)"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="occupancy"
                  name="Occupancy"
                  stroke="#6366F1"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Manual Scenario Injection Panel */}
      <Card
        title="Manual Scenario Simulator (Test AI & Digital Twin Response)"
        subtitle="Trigger simulated building events to observe instant updates across Digital Twin, Dashboard, and AI Intelligence"
        action={<SlidersHorizontal className="w-4 h-4 text-[#06B6D4]" />}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
          {SIMULATION_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => triggerScenario(sc.id)}
              className="text-left p-3.5 rounded-xl bg-[#0B1220] border border-slate-400/15 hover:border-[#6366F1]/60 hover:bg-[#132038] transition-all flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <StatusBadge status={sc.severity} />
                </div>
                <div className="text-xs font-semibold text-white mt-2">{sc.label}</div>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{sc.description}</p>
              </div>
              <span className="text-[11px] font-semibold text-[#06B6D4] mt-1">
                Trigger Scenario →
              </span>
            </button>
          ))}
        </div>
      </Card>

      {/* Sensor Explorer Table */}
      <Card
        title="Virtual IoT Sensor Registry"
        subtitle={`Showing ${filteredSensors.length} simulated sensor endpoints`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by sensor type"
              className="bg-[#0B1220] border border-slate-400/20 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
            >
              {SENSOR_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Sensor Types' : t}
                </option>
              ))}
            </select>
            <select
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value)}
              aria-label="Filter by floor"
              className="bg-[#0B1220] border border-slate-400/20 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
            >
              <option value="all">All Floors</option>
              {[1, 2, 3, 4, 5].map((fl) => (
                <option key={fl} value={fl}>
                  Floor {fl}
                </option>
              ))}
            </select>
          </div>
        }
      >
        <div className="overflow-x-auto max-h-[420px]">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-[#0F172A] text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-400/15">
              <tr>
                <th className="py-2.5 px-3">Sensor ID</th>
                <th className="py-2.5 px-3">Room</th>
                <th className="py-2.5 px-3">Floor</th>
                <th className="py-2.5 px-3">Sensor Type</th>
                <th className="py-2.5 px-3">Current Reading</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Origin</th>
                <th className="py-2.5 px-3 text-right">Twin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/10">
              {filteredSensors.slice(0, 60).map((sensor) => (
                <tr key={sensor.sensorId} className="hover:bg-slate-800/35">
                  <td className="py-2.5 px-3 font-mono text-slate-200">{sensor.sensorId}</td>
                  <td className="py-2.5 px-3 font-semibold text-white">
                    {sensor.roomId} — {sensor.roomName}
                  </td>
                  <td className="py-2.5 px-3 text-slate-300">Floor {sensor.floor}</td>
                  <td className="py-2.5 px-3 text-slate-300">{sensor.sensorType}</td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-[#06B6D4]">
                    {sensor.currentValue}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={sensor.status} />
                  </td>
                  <td className="py-2.5 px-3 text-[11px] text-slate-400">Simulated IoT</td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleRoomJump(sensor.roomId)}
                      className="text-[#818CF8] hover:underline font-medium"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
