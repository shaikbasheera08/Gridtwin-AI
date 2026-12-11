import { INITIAL_EQUIPMENT, INITIAL_ROOMS } from '../data/initialBuildingData.js';
import { evaluateRoomStatus } from './aiEngine.js';

export function recalculateRoomLoad(room) {
  if (room.status === 'offline' || room.acStatus === 'OFFLINE') {
    return {
      ...room,
      acLoadKw: 0,
      lightingLoadKw: 0,
      fanLoadKw: 0,
      equipmentLoadKw: 0,
      energyConsumption: 0,
    };
  }

  const isLab = room.type === 'Laboratory';
  const occRatio = room.capacity > 0 ? room.occupancy / room.capacity : 0;

  const acLoadKw =
    room.acStatus === 'ON'
      ? Number(
          (
            (isLab ? 4.4 : 3.0) +
            occRatio * 1.1 +
            (room.temperature !== null && room.temperature > 25 ? (room.temperature - 25) * 0.45 : 0)
          ).toFixed(2)
        )
      : 0;

  const lightingLoadKw =
    room.lightingStatus === 'ON' ? Number((isLab ? 1.45 : 1.15).toFixed(2)) : 0;

  const fanLoadKw = room.fanStatus === 'ON' ? Number((isLab ? 0.5 : 0.45).toFixed(2)) : 0;

  const equipmentLoadKw = Number(
    (
      isLab
        ? room.occupancy > 0
          ? 1.9 + occRatio * 1.5
          : 0.45
        : room.occupancy > 0
        ? 0.55 + occRatio * 0.5
        : 0.25
    ).toFixed(2)
  );

  const energyConsumption = Number(
    (acLoadKw + lightingLoadKw + fanLoadKw + equipmentLoadKw).toFixed(2)
  );

  return {
    ...room,
    acLoadKw,
    lightingLoadKw,
    fanLoadKw,
    equipmentLoadKw,
    energyConsumption,
  };
}

export function simulateIoTTick(rooms, equipment, thresholds) {
  const nextRooms = rooms.map((room) => {
    if (room.status === 'offline') {
      return room;
    }

    // Gentle realistic thermal & occupancy drift
    const tempDelta =
      room.acStatus === 'ON'
        ? (Math.random() - 0.52) * 0.35
        : (Math.random() - 0.35) * 0.35;
    const rawTemp = (room.temperature ?? 23.5) + tempDelta;
    const temperature = Number(Math.min(31.5, Math.max(18.5, rawTemp)).toFixed(1));

    // Small occupancy ripple only in occupied rooms
    let occupancy = room.occupancy;
    if (room.occupancy > 0) {
      const occDelta = Math.random() > 0.72 ? (Math.random() > 0.5 ? 1 : -1) : 0;
      occupancy = Math.min(room.capacity, Math.max(1, room.occupancy + occDelta));
    }

    const updated = recalculateRoomLoad({
      ...room,
      temperature,
      occupancy,
    });

    return {
      ...updated,
      status: evaluateRoomStatus(updated, thresholds),
    };
  });

  const nextEquipment = equipment.map((eq) => {
    const jitter = (Math.random() - 0.48) * 0.4;
    const currentKw = Number(Math.max(eq.baselineKw * 0.75, eq.currentKw + jitter).toFixed(2));
    const driftPct = eq.baselineKw > 0 ? ((currentKw - eq.baselineKw) / eq.baselineKw) * 100 : 0;
    const status = driftPct >= 28 ? 'critical' : driftPct >= thresholds.equipmentDriftPct ? 'warning' : 'normal';
    return {
      ...eq,
      currentKw,
      status,
    };
  });

  return { nextRooms, nextEquipment };
}

export const SIMULATION_SCENARIOS = [
  {
    id: 'empty-ac-204',
    label: 'Empty Room Waste (Room 204)',
    description: 'Simulates Classroom 204 becoming unoccupied with AC and lights left ON.',
    severity: 'critical',
  },
  {
    id: 'floor3-peak',
    label: 'Thermal Spike (Lab 302)',
    description: 'Simulates HVAC cooling degradation & peak load surge in Mechanical CAD Lab 302.',
    severity: 'critical',
  },
  {
    id: 'ac-unit-03-drift',
    label: 'AC Unit 03 Efficiency Drift',
    description: 'Simulates +32% baseline power draw on AC Unit 03 requiring maintenance inspection.',
    severity: 'warning',
  },
  {
    id: 'room-402-offline',
    label: 'Gateway Offline (Lab 402)',
    description: 'Simulates IoT telemetry packet loss in Chemistry Lab 402.',
    severity: 'warning',
  },
  {
    id: 'restore-normal',
    label: 'Restore Optimal Campus Baseline',
    description: 'Clears simulated faults and brings all 20 rooms and HVAC units back to healthy operation.',
    severity: 'normal',
  },
];

export function applyIoTScenario(rooms, equipment, scenarioId, thresholds) {
  let nextRooms = rooms.map((r) => ({ ...r }));
  let nextEquipment = equipment.map((e) => ({ ...e }));
  let eventMessage = '';

  switch (scenarioId) {
    case 'empty-ac-204': {
      nextRooms = nextRooms.map((r) => {
        if (r.id !== '204') return r;
        const updated = recalculateRoomLoad({
          ...r,
          status: 'abnormal',
          occupancy: 0,
          temperature: 20.1,
          acStatus: 'ON',
          lightingStatus: 'ON',
          fanStatus: 'ON',
        });
        return { ...updated, status: evaluateRoomStatus(updated, thresholds) };
      });
      eventMessage = 'Scenario triggered: Room 204 unoccupied with AC & Lighting running.';
      break;
    }
    case 'floor3-peak': {
      nextRooms = nextRooms.map((r) => {
        if (r.id !== '302') return r;
        const updated = recalculateRoomLoad({
          ...r,
          status: 'abnormal',
          occupancy: 38,
          temperature: 29.2,
          acStatus: 'ON',
          lightingStatus: 'ON',
          fanStatus: 'ON',
          equipmentHealth: 74,
        });
        const boosted = {
          ...updated,
          energyConsumption: Number((updated.energyConsumption + 2.4).toFixed(2)),
        };
        return { ...boosted, status: evaluateRoomStatus(boosted, thresholds) };
      });
      eventMessage = 'Scenario triggered: Thermal & load excursion in Mechanical CAD Lab 302 (29.2°C).';
      break;
    }
    case 'ac-unit-03-drift': {
      nextEquipment = nextEquipment.map((eq) =>
        eq.id === 'AC Unit 03'
          ? {
              ...eq,
              currentKw: Number((eq.baselineKw * 1.32).toFixed(2)),
              efficiencyPct: 68,
              filterHealthPct: 61,
              status: 'critical',
            }
          : eq
      );
      eventMessage = 'Scenario triggered: AC Unit 03 drawing +32% above baseline.';
      break;
    }
    case 'room-402-offline': {
      nextRooms = nextRooms.map((r) =>
        r.id === '402'
          ? recalculateRoomLoad({
              ...r,
              status: 'offline',
              occupancy: 0,
              temperature: null,
              acStatus: 'OFFLINE',
              lightingStatus: 'OFFLINE',
              fanStatus: 'OFFLINE',
            })
          : r
      );
      eventMessage = 'Scenario triggered: Chemistry Lab 402 telemetry gateway offline.';
      break;
    }
    case 'restore-normal': {
      nextRooms = INITIAL_ROOMS.map((r) => {
        if (r.id === '204') {
          const clean = recalculateRoomLoad({
            ...r,
            occupancy: 0,
            temperature: 24.4,
            acStatus: 'OFF',
            lightingStatus: 'OFF',
            fanStatus: 'OFF',
            status: 'normal',
          });
          return { ...clean, status: evaluateRoomStatus(clean, thresholds) };
        }
        if (r.id === '302') {
          const clean = recalculateRoomLoad({
            ...r,
            temperature: 23.2,
            equipmentHealth: 94,
            status: 'normal',
          });
          return { ...clean, status: evaluateRoomStatus(clean, thresholds) };
        }
        if (r.id === '304') {
          const clean = recalculateRoomLoad({
            ...r,
            lightingStatus: 'OFF',
            status: 'normal',
          });
          return { ...clean, status: evaluateRoomStatus(clean, thresholds) };
        }
        if (r.id === '402') {
          const clean = recalculateRoomLoad({
            ...r,
            occupancy: 24,
            temperature: 22.8,
            acStatus: 'ON',
            lightingStatus: 'ON',
            fanStatus: 'ON',
            equipmentHealth: 93,
            status: 'normal',
          });
          return { ...clean, status: evaluateRoomStatus(clean, thresholds) };
        }
        const clean = recalculateRoomLoad({ ...r, status: 'normal', equipmentHealth: Math.max(90, r.equipmentHealth) });
        return { ...clean, status: evaluateRoomStatus(clean, thresholds) };
      });
      nextEquipment = INITIAL_EQUIPMENT.map((eq) => ({
        ...eq,
        currentKw: Number((eq.baselineKw * 1.02).toFixed(2)),
        efficiencyPct: 94,
        filterHealthPct: 90,
        status: 'normal',
      }));
      eventMessage = 'Campus restored: All 20 rooms and 5 HVAC zones operating within optimal baselines.';
      break;
    }
    default:
      break;
  }

  return { nextRooms, nextEquipment, eventMessage };
}

export function deriveSensorsFromRooms(rooms) {
  const timestamp = new Date().toISOString();
  const sensors = [];

  rooms.forEach((room) => {
    sensors.push(
      {
        sensorId: `SNS-TEMP-${room.id}`,
        roomId: room.id,
        roomName: room.name,
        floor: room.floor,
        sensorType: 'Temperature',
        currentValue: room.temperature !== null ? `${room.temperature.toFixed(1)} °C` : 'OFFLINE',
        rawValue: room.temperature,
        unit: '°C',
        status: room.status,
        isSimulated: true,
        timestamp,
      },
      {
        sensorId: `SNS-OCC-${room.id}`,
        roomId: room.id,
        roomName: room.name,
        floor: room.floor,
        sensorType: 'Occupancy',
        currentValue: room.status === 'offline' ? 'OFFLINE' : `${room.occupancy} / ${room.capacity}`,
        rawValue: room.occupancy,
        unit: 'persons',
        status: room.status,
        isSimulated: true,
        timestamp,
      },
      {
        sensorId: `SNS-PWR-${room.id}`,
        roomId: room.id,
        roomName: room.name,
        floor: room.floor,
        sensorType: 'Electricity',
        currentValue: room.status === 'offline' ? '0.00 kW' : `${room.energyConsumption.toFixed(2)} kW`,
        rawValue: room.energyConsumption,
        unit: 'kW',
        status: room.status,
        isSimulated: true,
        timestamp,
      },
      {
        sensorId: `SNS-HVAC-${room.id}`,
        roomId: room.id,
        roomName: room.name,
        floor: room.floor,
        sensorType: 'AC Operation',
        currentValue: `${room.acStatus} (${room.acLoadKw.toFixed(1)} kW)`,
        rawValue: room.acStatus,
        unit: 'state',
        status: room.status,
        isSimulated: true,
        timestamp,
      },
      {
        sensorId: `SNS-LGT-${room.id}`,
        roomId: room.id,
        roomName: room.name,
        floor: room.floor,
        sensorType: 'Lighting',
        currentValue: `${room.lightingStatus} (${room.lightingLoadKw.toFixed(1)} kW)`,
        rawValue: room.lightingStatus,
        unit: 'state',
        status: room.status,
        isSimulated: true,
        timestamp,
      },
      {
        sensorId: `SNS-EQP-${room.id}`,
        roomId: room.id,
        roomName: room.name,
        floor: room.floor,
        sensorType: 'Equipment',
        currentValue: `${room.equipmentHealth}% health (${room.equipmentLoadKw.toFixed(1)} kW)`,
        rawValue: room.equipmentHealth,
        unit: '%',
        status: room.status,
        isSimulated: true,
        timestamp,
      }
    );
  });

  return sensors;
}
