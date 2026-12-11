import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  DEFAULT_WHATIF_PARAMS,
  HOURLY_PROFILE_TEMPLATE,
  INITIAL_EQUIPMENT,
  INITIAL_ROOMS,
  MONTHLY_HISTORY,
  WEEKLY_HISTORY,
} from '../data/initialBuildingData';
import {
  analyzePredictiveMaintenance,
  buildAlertsFromAnalysis,
  detectAnomalies,
  evaluateRoomStatus,
  forecastEnergyConsumption,
  generateOperationsInsights,
  runWhatIfSimulation,
} from '../services/aiEngine';
import {
  applyIoTScenario,
  deriveSensorsFromRooms,
  recalculateRoomLoad,
  simulateIoTTick,
} from '../services/iotSimulator';

const STORAGE_KEY = 'gridtwin_ai_state_v1';

const BuildingContext = createContext(null);

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function buildInitialStream(rooms) {
  const baseKw = rooms.reduce((s, r) => s + r.energyConsumption, 0);
  const onlineTemps = rooms.filter((r) => r.temperature !== null);
  const avgTemp =
    onlineTemps.length > 0
      ? onlineTemps.reduce((s, r) => s + r.temperature, 0) / onlineTemps.length
      : 23.4;
  const totalOcc = rooms.reduce((s, r) => s + r.occupancy, 0);
  const now = Date.now();
  return Array.from({ length: 12 }, (_, idx) => {
    const ts = new Date(now - (11 - idx) * 3000);
    const jitter = Math.sin(idx * 0.7) * 2.1;
    return {
      time: ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      totalKw: Number((baseKw + jitter).toFixed(2)),
      avgTemp: Number((avgTemp + Math.cos(idx * 0.5) * 0.15).toFixed(1)),
      occupancy: totalOcc,
    };
  });
}

const INITIAL_ACTIVITIES = [
  {
    id: 'ACT-1',
    type: 'ai',
    title: 'AI Operations Agent initialized',
    detail: 'Baseline model synced for Smart Campus (5 floors, 20 rooms).',
    timestamp: new Date(Date.now() - 420000).toISOString(),
  },
  {
    id: 'ACT-2',
    type: 'alert',
    title: 'Unoccupied load flagged in Room 204',
    detail: 'Tutorial Room 204 reported 0 occupants with AC & lights active.',
    timestamp: new Date(Date.now() - 240000).toISOString(),
  },
  {
    id: 'ACT-3',
    type: 'maintenance',
    title: 'AC Unit 03 baseline drift noticed',
    detail: 'Power draw +28.9% above normal 15.2 kW baseline.',
    timestamp: new Date(Date.now() - 120000).toISOString(),
  },
];

const INITIAL_AUTOMATION_QUEUE = [
  {
    id: 'AUTO-204-SHUTDOWN',
    title: 'Switch off AC & Lights in empty Room 204',
    targetId: '204',
    targetType: 'room',
    actionType: 'shutdown_room_hvac_lights',
    estimatedKwhDay: 44.0,
    reason: 'Room 204 occupancy is 0 while AC-03 and lighting circuits draw 5.5 kW.',
    status: 'pending',
    createdAt: new Date(Date.now() - 180000).toISOString(),
  },
  {
    id: 'AUTO-304-LIGHTS',
    title: 'Switch off Lights in empty Room 304',
    targetId: '304',
    targetType: 'room',
    actionType: 'shutdown_lights',
    estimatedKwhDay: 9.2,
    reason: 'Innovation Classroom 304 is vacant with lighting circuits left ON.',
    status: 'pending',
    createdAt: new Date(Date.now() - 150000).toISOString(),
  },
  {
    id: 'AUTO-AC03-MAINT',
    title: 'Generate Maintenance Request for AC Unit 03',
    targetId: 'AC Unit 03',
    targetType: 'equipment',
    actionType: 'maintenance_request',
    estimatedKwhDay: 44.0,
    reason: 'Precision HVAC Unit 03 power draw exceeds baseline by >20%.',
    status: 'pending',
    createdAt: new Date(Date.now() - 90000).toISOString(),
  },
  {
    id: 'AUTO-302-SCHED',
    title: 'Adjust Cooling Schedule for Lab 302',
    targetId: '302',
    targetType: 'room',
    actionType: 'adjust_schedule',
    estimatedKwhDay: 19.2,
    reason: 'Peak thermal excursion in Mechanical CAD Lab 302 (28.4°C).',
    status: 'pending',
    createdAt: new Date(Date.now() - 60000).toISOString(),
  },
];

export function BuildingProvider({ children }) {
  const persisted = useMemo(() => loadPersistedState(), []);

  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...(persisted?.settings || {}),
    notifications: {
      ...DEFAULT_SETTINGS.notifications,
      ...(persisted?.settings?.notifications || {}),
    },
    thresholds: {
      ...DEFAULT_SETTINGS.thresholds,
      ...(persisted?.settings?.thresholds || {}),
    },
  }));

  const [rooms, setRooms] = useState(() => persisted?.rooms || INITIAL_ROOMS);
  const [equipment, setEquipment] = useState(() => persisted?.equipment || INITIAL_EQUIPMENT);
  const [alertStatusMap, setAlertStatusMap] = useState(() => persisted?.alertStatusMap || {});
  const [automationQueue, setAutomationQueue] = useState(
    () => persisted?.automationQueue || INITIAL_AUTOMATION_QUEUE
  );
  const [automationHistory, setAutomationHistory] = useState(
    () => persisted?.automationHistory || []
  );
  const [activities, setActivities] = useState(() => persisted?.activities || INITIAL_ACTIVITIES);
  const [whatIfParams, setWhatIfParams] = useState(
    () => persisted?.whatIfParams || DEFAULT_WHATIF_PARAMS
  );
  const [whatIfResult, setWhatIfResult] = useState(() =>
    runWhatIfSimulation(persisted?.whatIfParams || DEFAULT_WHATIF_PARAMS)
  );

  const [isSimulating, setIsSimulating] = useState(true);
  const [selectedRoomId, setSelectedRoomId] = useState('204');
  const [selectedWing, setSelectedWing] = useState('All Wings');
  const [searchQuery, setSearchQuery] = useState('');
  const [telemetryStream, setTelemetryStream] = useState(() => buildInitialStream(persisted?.rooms || INITIAL_ROOMS));
  const [lastUpdated, setLastUpdated] = useState(() => new Date().toISOString());

  // Apply theme attribute to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme || 'obsidian');
  }, [settings.theme]);

  // Persist core state to LocalStorage
  useEffect(() => {
    try {
      const payload = {
        settings,
        rooms,
        equipment,
        alertStatusMap,
        automationQueue,
        automationHistory,
        activities: activities.slice(0, 30),
        whatIfParams,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings, rooms, equipment, alertStatusMap, automationQueue, automationHistory, activities, whatIfParams]);

  const appendActivity = useCallback((type, title, detail) => {
    setActivities((prev) => [
      {
        id: `ACT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        title,
        detail,
        timestamp: new Date().toISOString(),
      },
      ...prev.slice(0, 29),
    ]);
  }, []);

  const roomsRef = useRef(rooms);
  const equipmentRef = useRef(equipment);

  useEffect(() => {
    roomsRef.current = rooms;
  }, [rooms]);

  useEffect(() => {
    equipmentRef.current = equipment;
  }, [equipment]);

  // Periodic IoT simulation tick
  useEffect(() => {
    if (!isSimulating) return undefined;

    const timer = setInterval(() => {
      const { nextRooms, nextEquipment } = simulateIoTTick(
        roomsRef.current,
        equipmentRef.current,
        settings.thresholds
      );
      setRooms(nextRooms);
      setEquipment(nextEquipment);

      const totalKw = nextRooms.reduce((s, r) => s + r.energyConsumption, 0);
      const online = nextRooms.filter((r) => r.temperature !== null);
      const avgTemp =
        online.length > 0 ? online.reduce((s, r) => s + r.temperature, 0) / online.length : 0;
      const totalOcc = nextRooms.reduce((s, r) => s + r.occupancy, 0);

      setTelemetryStream((prevStream) => [
        ...prevStream.slice(-19),
        {
          time: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
          totalKw: Number(totalKw.toFixed(2)),
          avgTemp: Number(avgTemp.toFixed(1)),
          occupancy: totalOcc,
        },
      ]);
      setLastUpdated(new Date().toISOString());
    }, settings.simulationSpeedMs);

    return () => clearInterval(timer);
  }, [isSimulating, settings.simulationSpeedMs, settings.thresholds]);

  // Derived analytics & AI computations (100% reactive to live simulated data)
  const sensors = useMemo(() => deriveSensorsFromRooms(rooms), [rooms]);

  const anomalies = useMemo(
    () => detectAnomalies(rooms, equipment, settings.thresholds),
    [rooms, equipment, settings.thresholds]
  );

  const maintenanceInsights = useMemo(
    () => analyzePredictiveMaintenance(equipment, settings.thresholds),
    [equipment, settings.thresholds]
  );

  const operationsInsights = useMemo(
    () => generateOperationsInsights(rooms, equipment, settings.tariffInr, settings.thresholds),
    [rooms, equipment, settings.tariffInr, settings.thresholds]
  );

  const alerts = useMemo(
    () => buildAlertsFromAnalysis(anomalies, maintenanceInsights, alertStatusMap),
    [anomalies, maintenanceInsights, alertStatusMap]
  );

  const prediction = useMemo(
    () => forecastEnergyConsumption(rooms, MONTHLY_HISTORY, settings.tariffInr),
    [rooms, settings.tariffInr]
  );

  const buildingSummary = useMemo(() => {
    const filteredRooms =
      selectedWing === 'All Wings' ? rooms : rooms.filter((r) => r.wing === selectedWing);

    const totalLiveKw = Number(
      filteredRooms.reduce((s, r) => s + r.energyConsumption, 0).toFixed(2)
    );
    const totalBaselineKw = Number(
      filteredRooms
        .reduce((s, r) => s + (r.status === 'offline' ? 0 : r.baselineKw), 0)
        .toFixed(2)
    );
    const dailyKwh = Math.round(totalLiveKw * 24 * 0.92);
    const projectedMonthlyKwh = dailyKwh * 30;
    const estimatedMonthlyCostInr = Math.round(projectedMonthlyKwh * settings.tariffInr);

    const occupiedRooms = filteredRooms.filter((r) => r.occupancy > 0).length;
    const totalOccupants = filteredRooms.reduce((s, r) => s + r.occupancy, 0);
    const offlineRooms = filteredRooms.filter((r) => r.status === 'offline').length;
    const abnormalRooms = filteredRooms.filter((r) => r.status === 'abnormal').length;
    const warningRooms = filteredRooms.filter((r) => r.status === 'warning').length;

    const onlineTemps = filteredRooms.filter((r) => r.temperature !== null);
    const avgTemperature =
      onlineTemps.length > 0
        ? Number(
            (onlineTemps.reduce((s, r) => s + r.temperature, 0) / onlineTemps.length).toFixed(1)
          )
        : 0;

    const activeAlertsCount = alerts.filter((a) => a.status === 'active').length;
    const criticalAlertsCount = alerts.filter(
      (a) => a.status === 'active' && a.severity === 'critical'
    ).length;

    // Potential savings derived from operations insights + what-if
    const operationalSavingsKwhMonth = Math.round(
      operationsInsights.reduce((s, i) => s + i.estimatedDailyKwhSaved, 0) * 26
    );
    const estimatedSavingsKwhMonth = Math.max(
      operationalSavingsKwhMonth,
      whatIfResult?.unitsSaved || 0
    );
    const estimatedSavingsInrMonth = Math.round(estimatedSavingsKwhMonth * settings.tariffInr);

    // Floor-wise consumption
    const floorBreakdown = [1, 2, 3, 4, 5].map((floorNum) => {
      const floorRooms = filteredRooms.filter((r) => r.floor === floorNum);
      const liveKw = Number(floorRooms.reduce((s, r) => s + r.energyConsumption, 0).toFixed(2));
      const dailyFloorKwh = Math.round(liveKw * 24 * 0.92);
      const baselineFloorKwh = Math.round(
        floorRooms.reduce((s, r) => s + r.baselineKw, 0) * 24 * 0.9
      );
      const occupiedCount = floorRooms.filter((r) => r.occupancy > 0).length;
      const alertCount = floorRooms.filter(
        (r) => r.status === 'abnormal' || r.status === 'warning' || r.status === 'offline'
      ).length;

      return {
        floor: `Floor ${floorNum}`,
        floorNumber: floorNum,
        liveKw,
        dailyKwh: dailyFloorKwh,
        baselineKwh: baselineFloorKwh,
        occupiedCount,
        roomCount: floorRooms.length,
        alertCount,
      };
    });

    // Category distribution (AC, Lighting, Equipment, Fans)
    const acKw = Number(filteredRooms.reduce((s, r) => s + r.acLoadKw, 0).toFixed(2));
    const lightingKw = Number(filteredRooms.reduce((s, r) => s + r.lightingLoadKw, 0).toFixed(2));
    const equipmentKw = Number(filteredRooms.reduce((s, r) => s + r.equipmentLoadKw, 0).toFixed(2));
    const fanKw = Number(filteredRooms.reduce((s, r) => s + r.fanLoadKw, 0).toFixed(2));

    const categoryDistribution = [
      { name: 'AC & HVAC', value: acKw, color: '#6366F1' },
      { name: 'Lab & Equipment', value: equipmentKw, color: '#06B6D4' },
      { name: 'Lighting', value: lightingKw, color: '#F59E0B' },
      { name: 'Fans & Aux', value: fanKw, color: '#10B981' },
    ];

    // Daily hourly curve scaled to current live load ratio
    const scaleFactor = totalBaselineKw > 0 ? totalLiveKw / totalBaselineKw : 1;
    const dailyHourlySeries = HOURLY_PROFILE_TEMPLATE.map((slot) => ({
      hour: slot.hour,
      baselineKw: slot.baselineKw,
      actualKw: Number((slot.baselineKw * Math.min(1.3, Math.max(0.72, scaleFactor))).toFixed(1)),
    }));

    const wastedKwLive = Number(
      anomalies.reduce((s, a) => s + (a.wastedKw || 0), 0).toFixed(2)
    );

    const operationalHealth =
      criticalAlertsCount > 1 || offlineRooms > 1
        ? 'Attention Required'
        : activeAlertsCount > 0
        ? 'Degraded Efficiency'
        : 'Optimal';

    return {
      totalRooms: filteredRooms.length,
      totalFloors: settings.totalFloors,
      occupiedRooms,
      totalOccupants,
      offlineRooms,
      abnormalRooms,
      warningRooms,
      totalLiveKw,
      totalBaselineKw,
      dailyKwh,
      projectedMonthlyKwh,
      estimatedMonthlyCostInr,
      avgTemperature,
      activeAlertsCount,
      criticalAlertsCount,
      estimatedSavingsKwhMonth,
      estimatedSavingsInrMonth,
      wastedKwLive,
      floorBreakdown,
      categoryDistribution,
      dailyHourlySeries,
      weeklyHistory: WEEKLY_HISTORY,
      monthlyHistory: MONTHLY_HISTORY,
      operationalHealth,
    };
  }, [rooms, selectedWing, settings.tariffInr, settings.totalFloors, alerts, operationsInsights, whatIfResult, anomalies]);

  // Actions
  const toggleSimulation = useCallback(() => {
    setIsSimulating((prev) => {
      const next = !prev;
      appendActivity(
        'system',
        next ? 'IoT simulation resumed' : 'IoT simulation paused',
        next ? 'Periodic telemetry updates are active.' : 'Live telemetry stream paused by operator.'
      );
      return next;
    });
  }, [appendActivity]);

  const triggerScenario = useCallback(
    (scenarioId) => {
      const { nextRooms, nextEquipment, eventMessage } = applyIoTScenario(
        rooms,
        equipment,
        scenarioId,
        settings.thresholds
      );
      setRooms(nextRooms);
      setEquipment(nextEquipment);
      if (scenarioId === 'restore-normal') {
        setAlertStatusMap({});
      }
      if (eventMessage) {
        appendActivity('scenario', 'Simulation Scenario Executed', eventMessage);
      }
    },
    [rooms, equipment, settings.thresholds, appendActivity]
  );

  const updateRoomControl = useCallback(
    (roomId, patch) => {
      setRooms((prev) =>
        prev.map((room) => {
          if (room.id !== roomId) return room;
          const merged = { ...room, ...patch };
          // Handle offline toggle cleanly
          if (patch.status === 'offline') {
            return recalculateRoomLoad({
              ...merged,
              occupancy: 0,
              temperature: null,
              acStatus: 'OFFLINE',
              lightingStatus: 'OFFLINE',
              fanStatus: 'OFFLINE',
              status: 'offline',
            });
          }
          if (room.status === 'offline' && patch.status && patch.status !== 'offline') {
            const revived = recalculateRoomLoad({
              ...merged,
              temperature: merged.temperature ?? 23.2,
              acStatus: merged.acStatus === 'OFFLINE' ? 'ON' : merged.acStatus,
              lightingStatus: merged.lightingStatus === 'OFFLINE' ? 'ON' : merged.lightingStatus,
              fanStatus: merged.fanStatus === 'OFFLINE' ? 'ON' : merged.fanStatus,
              status: 'normal',
            });
            return { ...revived, status: evaluateRoomStatus(revived, settings.thresholds) };
          }

          const recalculated = recalculateRoomLoad(merged);
          return {
            ...recalculated,
            status: evaluateRoomStatus(recalculated, settings.thresholds),
          };
        })
      );
      appendActivity('control', `Updated Room ${roomId}`, `Manual state update applied in Digital Twin.`);
    },
    [settings.thresholds, appendActivity]
  );

  const acknowledgeAlert = useCallback(
    (alertId) => {
      setAlertStatusMap((prev) => ({ ...prev, [alertId]: 'acknowledged' }));
      appendActivity('alert', `Alert ${alertId} acknowledged`, 'Operator acknowledged AI alert.');
    },
    [appendActivity]
  );

  const resolveAlert = useCallback(
    (alertId) => {
      setAlertStatusMap((prev) => ({ ...prev, [alertId]: 'resolved' }));
      appendActivity('alert', `Alert ${alertId} resolved`, 'Marked as resolved by administrator.');
    },
    [appendActivity]
  );

  const executeAutomationAction = useCallback(
    (actionItem) => {
      const { id, actionType, targetId, title } = actionItem;

      if (actionType === 'shutdown_room_hvac_lights' || actionType === 'shutdown_ac' || actionType === 'shutdown_lights') {
        setRooms((prev) =>
          prev.map((room) => {
            if (room.id !== targetId) return room;
            const nextRoom = recalculateRoomLoad({
              ...room,
              acStatus:
                actionType === 'shutdown_room_hvac_lights' || actionType === 'shutdown_ac'
                  ? 'OFF'
                  : room.acStatus,
              lightingStatus:
                actionType === 'shutdown_room_hvac_lights' || actionType === 'shutdown_lights'
                  ? 'OFF'
                  : room.lightingStatus,
              fanStatus:
                actionType === 'shutdown_room_hvac_lights' || actionType === 'shutdown_ac'
                  ? 'OFF'
                  : room.fanStatus,
            });
            return { ...nextRoom, status: evaluateRoomStatus(nextRoom, settings.thresholds) };
          })
        );
      } else if (actionType === 'adjust_schedule') {
        setRooms((prev) =>
          prev.map((room) => {
            if (room.id !== targetId) return room;
            const nextRoom = recalculateRoomLoad({
              ...room,
              temperature: 23.8,
              equipmentHealth: Math.max(room.equipmentHealth, 88),
            });
            const adjusted = {
              ...nextRoom,
              energyConsumption: Number((nextRoom.energyConsumption * 0.85).toFixed(2)),
            };
            return { ...adjusted, status: evaluateRoomStatus(adjusted, settings.thresholds) };
          })
        );
      } else if (actionType === 'maintenance_request') {
        if (targetId.startsWith('AC Unit')) {
          setEquipment((prev) =>
            prev.map((eq) =>
              eq.id === targetId
                ? {
                    ...eq,
                    currentKw: Number((eq.baselineKw * 1.03).toFixed(2)),
                    efficiencyPct: 93,
                    filterHealthPct: 92,
                    status: 'normal',
                  }
                : eq
            )
          );
        } else {
          setRooms((prev) =>
            prev.map((room) => {
              if (room.id !== targetId) return room;
              const restored = recalculateRoomLoad({
                ...room,
                status: 'normal',
                temperature: 23.0,
                acStatus: 'ON',
                lightingStatus: 'ON',
                fanStatus: 'ON',
                equipmentHealth: 94,
              });
              return { ...restored, status: evaluateRoomStatus(restored, settings.thresholds) };
            })
          );
        }
      }

      setAutomationQueue((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: 'executed' } : item))
      );
      setAutomationHistory((prev) => [
        {
          id: `HIST-${Date.now()}`,
          actionTitle: title,
          targetId,
          outcome: 'Simulated Execution Completed',
          executedAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      appendActivity('automation', 'Simulated Automation Executed', title);
    },
    [settings.thresholds, appendActivity]
  );

  const approveAutomation = useCallback(
    (actionId) => {
      setAutomationQueue((prev) =>
        prev.map((item) => (item.id === actionId ? { ...item, status: 'approved' } : item))
      );
    },
    []
  );

  const rejectAutomation = useCallback(
    (actionId) => {
      const target = automationQueue.find((a) => a.id === actionId);
      setAutomationQueue((prev) =>
        prev.map((item) => (item.id === actionId ? { ...item, status: 'rejected' } : item))
      );
      if (target) {
        setAutomationHistory((prev) => [
          {
            id: `HIST-${Date.now()}`,
            actionTitle: target.title,
            targetId: target.targetId,
            outcome: 'Rejected by Operator',
            executedAt: new Date().toISOString(),
          },
          ...prev,
        ]);
        appendActivity('automation', 'Automation Rejected', target.title);
      }
    },
    [automationQueue, appendActivity]
  );

  const enqueueInsightAutomation = useCallback(
    (insight) => {
      const payload = insight.automationPayload;
      if (!payload) return;
      const existing = automationQueue.find(
        (q) => q.targetId === payload.roomId && q.actionType === payload.type && q.status === 'pending'
      );
      if (existing) {
        executeAutomationAction(existing);
        return;
      }
      const newAction = {
        id: `AUTO-${Date.now()}`,
        title: payload.label,
        targetId: payload.roomId,
        targetType: payload.roomId.startsWith('AC') ? 'equipment' : 'room',
        actionType: payload.type,
        estimatedKwhDay: insight.estimatedDailyKwhSaved,
        reason: insight.explanation,
        status: 'approved',
        createdAt: new Date().toISOString(),
      };
      setAutomationQueue((prev) => [newAction, ...prev]);
      executeAutomationAction(newAction);
    },
    [automationQueue, executeAutomationAction]
  );

  const runWhatIf = useCallback(
    (params) => {
      setWhatIfParams(params);
      const result = runWhatIfSimulation(params);
      setWhatIfResult(result);
      appendActivity(
        'simulation',
        'What-If Optimization Simulation Run',
        `Estimated ${result.unitsSaved.toLocaleString()} kWh/mo saved (₹${result.monthlySavingsInr.toLocaleString()}/mo).`
      );
      return result;
    },
    [appendActivity]
  );

  const resetWhatIf = useCallback(() => {
    setWhatIfParams(DEFAULT_WHATIF_PARAMS);
    const result = runWhatIfSimulation(DEFAULT_WHATIF_PARAMS);
    setWhatIfResult(result);
    return result;
  }, []);

  const updateSettings = useCallback(
    (nextPartial) => {
      setSettings((prev) => ({
        ...prev,
        ...nextPartial,
        notifications: {
          ...prev.notifications,
          ...(nextPartial.notifications || {}),
        },
        thresholds: {
          ...prev.thresholds,
          ...(nextPartial.thresholds || {}),
        },
      }));
      appendActivity('settings', 'System Settings Updated', 'Configuration saved to local persistence.');
    },
    [appendActivity]
  );

  const resetAllData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSettings(DEFAULT_SETTINGS);
    setRooms(INITIAL_ROOMS);
    setEquipment(INITIAL_EQUIPMENT);
    setAlertStatusMap({});
    setAutomationQueue(INITIAL_AUTOMATION_QUEUE);
    setAutomationHistory([]);
    setActivities(INITIAL_ACTIVITIES);
    setWhatIfParams(DEFAULT_WHATIF_PARAMS);
    setWhatIfResult(runWhatIfSimulation(DEFAULT_WHATIF_PARAMS));
    setTelemetryStream(buildInitialStream(INITIAL_ROOMS));
    setSelectedRoomId('204');
    setSelectedWing('All Wings');
  }, []);

  const value = {
    settings,
    rooms,
    equipment,
    sensors,
    alerts,
    anomalies,
    operationsInsights,
    maintenanceInsights,
    prediction,
    buildingSummary,
    telemetryStream,
    activities,
    automationQueue,
    automationHistory,
    whatIfParams,
    whatIfResult,
    isSimulating,
    lastUpdated,
    selectedRoomId,
    selectedWing,
    searchQuery,
    setSelectedRoomId,
    setSelectedWing,
    setSearchQuery,
    toggleSimulation,
    triggerScenario,
    updateRoomControl,
    acknowledgeAlert,
    resolveAlert,
    approveAutomation,
    rejectAutomation,
    executeAutomationAction,
    enqueueInsightAutomation,
    runWhatIf,
    resetWhatIf,
    updateSettings,
    resetAllData,
  };

  return <BuildingContext.Provider value={value}>{children}</BuildingContext.Provider>;
}

export function useBuilding() {
  const ctx = useContext(BuildingContext);
  if (!ctx) {
    throw new Error('useBuilding must be used within a BuildingProvider');
  }
  return ctx;
}
