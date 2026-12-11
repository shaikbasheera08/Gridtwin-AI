// Pure JavaScript AI & Analytics Engine for GridTwin AI
// All anomaly detection, predictive maintenance, operations agent reasoning,
// energy forecasting, and what-if optimization derive strictly from live building state.

export function evaluateRoomStatus(room, thresholds) {
  if (room.status === 'offline' || room.acStatus === 'OFFLINE') {
    return 'offline';
  }

  const spikeRatio = room.baselineKw > 0 ? (room.energyConsumption - room.baselineKw) / room.baselineKw : 0;
  const isUnoccupied = room.occupancy === 0;
  const acOnEmpty = isUnoccupied && room.acStatus === 'ON';
  const lightsOnEmpty = isUnoccupied && room.lightingStatus === 'ON';
  const highTemp = room.temperature !== null && room.temperature >= thresholds.highTempCelsius;
  const lowTemp = room.temperature !== null && room.temperature <= thresholds.lowTempCelsius;
  const highSpike = spikeRatio * 100 >= thresholds.energySpikePct;

  // Abnormal (Red) conditions
  if ((acOnEmpty && lightsOnEmpty) || highTemp || highSpike || room.equipmentHealth < 70) {
    return 'abnormal';
  }

  // Warning (Yellow) conditions
  if (acOnEmpty || lightsOnEmpty || lowTemp || spikeRatio * 100 >= thresholds.energySpikePct * 0.6 || room.equipmentHealth < 85) {
    return 'warning';
  }

  return 'normal';
}

export function detectAnomalies(rooms, equipment, thresholds) {
  const anomalies = [];
  const now = new Date().toISOString();

  rooms.forEach((room) => {
    if (room.status === 'offline') {
      anomalies.push({
        id: `ANOM-OFF-${room.id}`,
        roomId: room.id,
        roomName: room.name,
        floor: room.floor,
        type: 'Sensor / Telemetry Offline',
        severity: 'critical',
        metricValue: 'No Signal',
        baselineValue: 'Heartbeat < 30s',
        description: `Room ${room.id} (${room.name}) IoT gateway is offline and not reporting live telemetry.`,
        wastedKw: 0,
        timestamp: now,
      });
      return;
    }

    const isUnoccupied = room.occupancy === 0;
    const spikePct = room.baselineKw > 0 ? ((room.energyConsumption - room.baselineKw) / room.baselineKw) * 100 : 0;

    if (isUnoccupied && room.acStatus === 'ON' && room.lightingStatus === 'ON') {
      const wastedKw = Number((room.acLoadKw + room.lightingLoadKw + room.fanLoadKw).toFixed(2));
      anomalies.push({
        id: `ANOM-EMPTY-BOTH-${room.id}`,
        roomId: room.id,
        roomName: room.name,
        floor: room.floor,
        type: 'Empty Room HVAC + Lighting Waste',
        severity: 'critical',
        metricValue: `${wastedKw} kW idle`,
        baselineValue: '0.25 kW standby',
        description: `Room ${room.id} is currently unoccupied (0 occupants), but both AC (${room.acLoadKw.toFixed(1)} kW) and lighting (${room.lightingLoadKw.toFixed(1)} kW) remain active.`,
        wastedKw,
        timestamp: now,
      });
    } else if (isUnoccupied && room.acStatus === 'ON') {
      const wastedKw = Number((room.acLoadKw + room.fanLoadKw).toFixed(2));
      anomalies.push({
        id: `ANOM-EMPTY-AC-${room.id}`,
        roomId: room.id,
        roomName: room.name,
        floor: room.floor,
        type: 'Empty Room AC Running',
        severity: 'warning',
        metricValue: `${wastedKw} kW idle`,
        baselineValue: 'AC OFF when vacant',
        description: `Room ${room.id} has 0 occupants while AC unit ${room.acUnitId} continues cooling (${room.temperature}°C).`,
        wastedKw,
        timestamp: now,
      });
    } else if (isUnoccupied && room.lightingStatus === 'ON') {
      const wastedKw = Number(room.lightingLoadKw.toFixed(2));
      anomalies.push({
        id: `ANOM-EMPTY-LIGHT-${room.id}`,
        roomId: room.id,
        roomName: room.name,
        floor: room.floor,
        type: 'Empty Room Lights Active',
        severity: 'warning',
        metricValue: `${wastedKw} kW idle`,
        baselineValue: 'Lights OFF when vacant',
        description: `Room ${room.id} (${room.name}) is unoccupied, but lighting circuits remain ON (${wastedKw} kW).`,
        wastedKw,
        timestamp: now,
      });
    }

    if (spikePct >= thresholds.energySpikePct) {
      const excessKw = Number((room.energyConsumption - room.baselineKw).toFixed(2));
      anomalies.push({
        id: `ANOM-SPIKE-${room.id}`,
        roomId: room.id,
        roomName: room.name,
        floor: room.floor,
        type: 'Abnormal Power Spike',
        severity: 'critical',
        metricValue: `${room.energyConsumption.toFixed(2)} kW (+${spikePct.toFixed(0)}%)`,
        baselineValue: `${room.baselineKw.toFixed(2)} kW`,
        description: `Room ${room.id} load is ${spikePct.toFixed(1)}% above its historical baseline (${room.energyConsumption.toFixed(2)} kW vs ${room.baselineKw.toFixed(2)} kW).`,
        wastedKw: Math.max(0, excessKw),
        timestamp: now,
      });
    }

    if (room.temperature !== null && room.temperature >= thresholds.highTempCelsius) {
      anomalies.push({
        id: `ANOM-TEMP-HIGH-${room.id}`,
        roomId: room.id,
        roomName: room.name,
        floor: room.floor,
        type: 'Abnormal High Temperature',
        severity: 'critical',
        metricValue: `${room.temperature.toFixed(1)} °C`,
        baselineValue: `<= ${thresholds.highTempCelsius} °C`,
        description: `Thermal threshold exceeded in Room ${room.id} (${room.temperature.toFixed(1)}°C), indicating cooling underperformance or heavy thermal load.`,
        wastedKw: 0,
        timestamp: now,
      });
    } else if (room.temperature !== null && room.temperature <= thresholds.lowTempCelsius && room.acStatus === 'ON') {
      anomalies.push({
        id: `ANOM-TEMP-LOW-${room.id}`,
        roomId: room.id,
        roomName: room.name,
        floor: room.floor,
        type: 'Over-Cooling Detected',
        severity: 'warning',
        metricValue: `${room.temperature.toFixed(1)} °C`,
        baselineValue: `>= ${thresholds.lowTempCelsius} °C`,
        description: `Room ${room.id} is over-cooled at ${room.temperature.toFixed(1)}°C with AC still running, wasting compressor energy.`,
        wastedKw: Number((room.acLoadKw * 0.25).toFixed(2)),
        timestamp: now,
      });
    }
  });

  equipment.forEach((eq) => {
    const driftPct = eq.baselineKw > 0 ? ((eq.currentKw - eq.baselineKw) / eq.baselineKw) * 100 : 0;
    if (driftPct >= thresholds.equipmentDriftPct) {
      anomalies.push({
        id: `ANOM-EQ-${eq.id}`,
        roomId: eq.floorCoverage,
        roomName: eq.name,
        floor: null,
        type: 'Equipment Baseline Drift',
        severity: driftPct >= 28 ? 'critical' : 'warning',
        metricValue: `${eq.currentKw.toFixed(1)} kW (+${driftPct.toFixed(0)}%)`,
        baselineValue: `${eq.baselineKw.toFixed(1)} kW`,
        description: `${eq.id} is drawing ${driftPct.toFixed(1)}% above normal operating baseline, suggesting compressor/filter inefficiency.`,
        wastedKw: Number((eq.currentKw - eq.baselineKw).toFixed(2)),
        timestamp: now,
      });
    }
  });

  return anomalies;
}

export function generateOperationsInsights(rooms, equipment, tariffInr, thresholds) {
  const insights = [];

  rooms.forEach((room) => {
    if (room.status === 'offline') {
      insights.push({
        id: `OPS-OFF-${room.id}`,
        roomId: room.id,
        severity: 'critical',
        title: `Restore Telemetry Gateway in Room ${room.id}`,
        explanation: `Room ${room.id} (${room.name}) stopped transmitting sensor packets. Automated controls cannot verify occupancy or thermal safety.`,
        recommendedAction: `Dispatch IT/BMS technician to reset edge gateway node in Room ${room.id} or run remote ping diagnostics.`,
        estimatedDailyKwhSaved: 0,
        estimatedMonthlyInrSaved: 0,
        automationPayload: {
          type: 'maintenance_request',
          roomId: room.id,
          label: `Create Gateway Diagnostic Ticket for Room ${room.id}`,
        },
      });
      return;
    }

    const isUnoccupied = room.occupancy === 0;
    if (isUnoccupied && (room.acStatus === 'ON' || room.lightingStatus === 'ON')) {
      const both = room.acStatus === 'ON' && room.lightingStatus === 'ON';
      const wastedKw = (room.acStatus === 'ON' ? room.acLoadKw + room.fanLoadKw : 0) + (room.lightingStatus === 'ON' ? room.lightingLoadKw : 0);
      const estDailyKwh = Number((wastedKw * 8).toFixed(1));
      const estMonthlyInr = Math.round(estDailyKwh * 26 * tariffInr);

      insights.push({
        id: `OPS-WASTE-${room.id}`,
        roomId: room.id,
        severity: both ? 'critical' : 'warning',
        title: both
          ? `Unoccupied Cooling & Lighting Waste in Room ${room.id}`
          : room.acStatus === 'ON'
          ? `Unoccupied AC Running in Room ${room.id}`
          : `Unoccupied Lighting Active in Room ${room.id}`,
        explanation: both
          ? `Room ${room.id} is currently unoccupied, but its AC and lighting systems are operating (${wastedKw.toFixed(2)} kW draw). This condition indicates unnecessary electricity consumption.`
          : room.acStatus === 'ON'
          ? `Room ${room.id} has 0 occupants while its AC system remains ON (${wastedKw.toFixed(2)} kW draw).`
          : `Room ${room.id} has 0 occupants while lighting circuits remain ON (${wastedKw.toFixed(2)} kW draw).`,
        recommendedAction: `Verify room occupancy via PIR/timetable schedule and switch off unnecessary equipment in Room ${room.id}.`,
        estimatedDailyKwhSaved: estDailyKwh,
        estimatedMonthlyInrSaved: estMonthlyInr,
        automationPayload: {
          type: both ? 'shutdown_room_hvac_lights' : room.acStatus === 'ON' ? 'shutdown_ac' : 'shutdown_lights',
          roomId: room.id,
          label: both
            ? `Switch off AC & Lights in empty Room ${room.id}`
            : room.acStatus === 'ON'
            ? `Turn off AC in empty Room ${room.id}`
            : `Switch off Lights in empty Room ${room.id}`,
        },
      });
    }

    if (room.temperature !== null && room.temperature >= thresholds.highTempCelsius) {
      const estDailyKwh = Number((Math.max(0.8, room.energyConsumption - room.baselineKw) * 6).toFixed(1));
      const estMonthlyInr = Math.round(estDailyKwh * 26 * tariffInr);
      insights.push({
        id: `OPS-THERMAL-${room.id}`,
        roomId: room.id,
        severity: 'critical',
        title: `Thermal & Load Excursion in Room ${room.id}`,
        explanation: `Room ${room.id} (${room.name}) temperature reached ${room.temperature.toFixed(1)}°C while drawing ${room.energyConsumption.toFixed(2)} kW against a ${room.baselineKw.toFixed(2)} kW baseline.`,
        recommendedAction: `Balance airflow damper on ${room.acUnitId}, shift non-essential lab equipment schedule, and inspect condenser airflow.`,
        estimatedDailyKwhSaved: estDailyKwh,
        estimatedMonthlyInrSaved: estMonthlyInr,
        automationPayload: {
          type: 'adjust_schedule',
          roomId: room.id,
          label: `Optimize HVAC Airflow & Schedule for Room ${room.id}`,
        },
      });
    }
  });

  equipment.forEach((eq) => {
    const driftPct = eq.baselineKw > 0 ? ((eq.currentKw - eq.baselineKw) / eq.baselineKw) * 100 : 0;
    if (driftPct >= thresholds.equipmentDriftPct) {
      const excessKw = Math.max(0.5, eq.currentKw - eq.baselineKw);
      const estDailyKwh = Number((excessKw * 10).toFixed(1));
      const estMonthlyInr = Math.round(estDailyKwh * 26 * tariffInr);
      insights.push({
        id: `OPS-MAINT-${eq.id}`,
        roomId: eq.floorCoverage,
        severity: driftPct >= 28 ? 'critical' : 'warning',
        title: `${eq.id} Efficiency Degradation`,
        explanation: `${eq.id} (${eq.name}) is consuming ${driftPct.toFixed(1)}% more power (${eq.currentKw.toFixed(1)} kW vs ${eq.baselineKw.toFixed(1)} kW baseline) with filter health at ${eq.filterHealthPct}%.`,
        recommendedAction: `Schedule preventive coil cleaning and refrigerant pressure check for ${eq.id}.`,
        estimatedDailyKwhSaved: estDailyKwh,
        estimatedMonthlyInrSaved: estMonthlyInr,
        automationPayload: {
          type: 'maintenance_request',
          roomId: eq.id,
          label: `Generate Maintenance Work Order for ${eq.id}`,
        },
      });
    }
  });

  // Sort critical first, then highest savings
  const severityRank = { critical: 0, warning: 1, info: 2 };
  return insights.sort((a, b) => {
    if (severityRank[a.severity] !== severityRank[b.severity]) {
      return severityRank[a.severity] - severityRank[b.severity];
    }
    return b.estimatedMonthlyInrSaved - a.estimatedMonthlyInrSaved;
  });
}

export function analyzePredictiveMaintenance(equipment, thresholds) {
  return equipment.map((eq) => {
    const driftPct = eq.baselineKw > 0 ? ((eq.currentKw - eq.baselineKw) / eq.baselineKw) * 100 : 0;
    const needsInspection = driftPct >= thresholds.equipmentDriftPct || eq.filterHealthPct < 75 || eq.efficiencyPct < 80;
    const isUrgent = driftPct >= 28 || eq.filterHealthPct < 65 || eq.efficiencyPct < 72;

    let recommendation = `${eq.id} is operating within normal baseline bounds (${eq.efficiencyPct}% efficiency). Continue routine monitoring.`;
    if (isUrgent) {
      recommendation = `${eq.id} is consuming ${driftPct.toFixed(1)}% more energy than its normal operating baseline (${eq.currentKw.toFixed(1)} kW vs ${eq.baselineKw.toFixed(1)} kW). A maintenance inspection is strongly recommended to prevent further efficiency loss.`;
    } else if (needsInspection) {
      recommendation = `${eq.id} is showing moderate power drift (+${driftPct.toFixed(1)}% vs baseline) and ${eq.filterHealthPct}% filter health. A preventive maintenance inspection is recommended.`;
    }

    return {
      ...eq,
      driftPct: Number(driftPct.toFixed(1)),
      priority: isUrgent ? 'High' : needsInspection ? 'Medium' : 'Low',
      indicatorStatus: isUrgent ? 'critical' : needsInspection ? 'warning' : 'normal',
      recommendation,
    };
  });
}

export function forecastEnergyConsumption(rooms, monthlyHistory, tariffInr) {
  const currentTotalKw = rooms.reduce((sum, r) => sum + r.energyConsumption, 0);
  const totalBaselineKw = rooms.reduce((sum, r) => sum + (r.status === 'offline' ? 0 : r.baselineKw), 0);

  // Campus daily kWh uses weighted 24h duty cycle (avg load factor ~0.68 of peak daytime connected rooms + common plant)
  const liveDailyEstimateKwh = Math.round(currentTotalKw * 24 * 0.92);
  const baselineDailyKwh = Math.round(totalBaselineKw * 24 * 0.90);

  const avgHistoricalMonthly = Math.round(
    monthlyHistory.reduce((s, m) => s + m.actualKwh, 0) / Math.max(1, monthlyHistory.length)
  );

  // Blend historical trend with current live drift ratio
  const driftRatio = totalBaselineKw > 0 ? currentTotalKw / totalBaselineKw : 1;
  const clampedRatio = Math.min(1.35, Math.max(0.7, driftRatio));
  const predictedNext30DaysKwh = Math.round(avgHistoricalMonthly * (0.65 + 0.35 * clampedRatio));
  const predictedNext7DaysKwh = Math.round((predictedNext30DaysKwh / 30) * 7);

  const predicted30DaysCostInr = Math.round(predictedNext30DaysKwh * tariffInr);
  const predicted7DaysCostInr = Math.round(predictedNext7DaysKwh * tariffInr);

  // Build 7-day forecast series
  const dayNames = ['Day +1', 'Day +2', 'Day +3', 'Day +4', 'Day +5', 'Day +6', 'Day +7'];
  const weekdayFactors = [1.02, 1.04, 1.01, 1.05, 0.98, 0.68, 0.52];
  const dailyForecastSeries = dayNames.map((day, idx) => {
    const estimatedKwh = Math.round(liveDailyEstimateKwh * weekdayFactors[idx]);
    const baselineDayKwh = Math.round(baselineDailyKwh * weekdayFactors[idx]);
    return {
      day,
      estimatedKwh,
      baselineKwh: baselineDayKwh,
    };
  });

  const deltaPct = Number(((clampedRatio - 1) * 100).toFixed(1));
  const explanation =
    deltaPct > 5
      ? `Estimated consumption is trending ${deltaPct}% above historical baseline due to active unoccupied room loads and HVAC baseline drift.`
      : deltaPct < -3
      ? `Estimated consumption is trending ${Math.abs(deltaPct)}% below historical baseline owing to reduced idle HVAC and lighting demand.`
      : `Estimated consumption closely tracks the 6-month Smart Campus seasonal baseline (${avgHistoricalMonthly.toLocaleString()} kWh/month avg).`;

  return {
    isEstimate: true,
    liveDailyEstimateKwh,
    predictedNext7DaysKwh,
    predictedNext30DaysKwh,
    predicted7DaysCostInr,
    predicted30DaysCostInr,
    driftPct: deltaPct,
    dailyForecastSeries,
    explanation,
  };
}

export function buildAlertsFromAnalysis(anomalies, maintenanceInsights, existingAlertStatusMap) {
  const alerts = [];

  anomalies.forEach((anom) => {
    const prev = existingAlertStatusMap[anom.id];
    alerts.push({
      id: anom.id,
      roomId: String(anom.roomId),
      severity: anom.severity,
      category: anom.type,
      description: anom.description,
      recommendation:
        anom.severity === 'critical'
          ? `Immediate review recommended: inspect ${anom.roomId} and execute AI automation or maintenance dispatch.`
          : `Monitor and schedule corrective action for ${anom.roomId} to eliminate ${anom.wastedKw} kW idle draw.`,
      status: prev || 'active',
      timestamp: anom.timestamp,
      wastedKw: anom.wastedKw,
    });
  });

  maintenanceInsights
    .filter((m) => m.indicatorStatus !== 'normal')
    .forEach((m) => {
      const id = `ALT-PM-${m.id}`;
      // Avoid duplicating if already added as ANOM-EQ
      if (alerts.some((a) => a.id === `ANOM-EQ-${m.id}`)) return;
      const prev = existingAlertStatusMap[id];
      alerts.push({
        id,
        roomId: m.id,
        severity: m.indicatorStatus === 'critical' ? 'critical' : 'warning',
        category: 'Predictive Maintenance',
        description: m.recommendation,
        recommendation: `Schedule preventive maintenance inspection for ${m.id}.`,
        status: prev || 'active',
        timestamp: new Date().toISOString(),
        wastedKw: Math.max(0, Number((m.currentKw - m.baselineKw).toFixed(2))),
      });
    });

  // Always include an informational telemetry digest alert if none exist
  if (alerts.length === 0) {
    alerts.push({
      id: 'ALT-INFO-OPTIMAL',
      roomId: 'All Floors',
      severity: 'info',
      category: 'Campus Optimization',
      description: 'All monitored rooms and HVAC zones are currently operating within target thresholds.',
      recommendation: 'Continue automated occupancy scheduling to preserve baseline efficiency.',
      status: existingAlertStatusMap['ALT-INFO-OPTIMAL'] || 'active',
      timestamp: new Date().toISOString(),
      wastedKw: 0,
    });
  }

  return alerts;
}

// Section 10: Consistent Category-Specific What-If Optimization Simulator
// Never applies overlapping percentages across the whole building.
export function runWhatIfSimulation({
  monthlyKwh = 100000,
  tariffInr = 8,
  acReductionPct = 20,
  lightingReductionPct = 25,
  occupancyControl = true,
  equipmentOptimization = true,
}) {
  const safeMonthlyKwh = Math.max(1000, Number(monthlyKwh) || 100000);
  const safeTariff = Math.max(1, Number(tariffInr) || 8);
  const safeAcPct = Math.min(50, Math.max(0, Number(acReductionPct) || 0));
  const safeLightPct = Math.min(50, Math.max(0, Number(lightingReductionPct) || 0));

  // Category split (50% HVAC/AC, 22% Lighting, 28% Lab/Equipment & Auxiliary)
  const baseAcKwh = Math.round(safeMonthlyKwh * 0.5);
  const baseLightingKwh = Math.round(safeMonthlyKwh * 0.22);
  const baseEquipmentKwh = safeMonthlyKwh - baseAcKwh - baseLightingKwh;

  // AC category calculation (non-overlapping multiplicative reduction)
  const acAfterSlider = baseAcKwh * (1 - safeAcPct / 100);
  const acOccupancySavings = occupancyControl ? acAfterSlider * 0.14 : 0;
  const optimizedAcKwh = Math.round(acAfterSlider - acOccupancySavings);
  const acSavedKwh = baseAcKwh - optimizedAcKwh;

  // Lighting category calculation
  const lightAfterSlider = baseLightingKwh * (1 - safeLightPct / 100);
  const lightOccupancySavings = occupancyControl ? lightAfterSlider * 0.18 : 0;
  const optimizedLightingKwh = Math.round(lightAfterSlider - lightOccupancySavings);
  const lightingSavedKwh = baseLightingKwh - optimizedLightingKwh;

  // Equipment category calculation
  const equipmentSavingsFactor = equipmentOptimization ? 0.15 : 0;
  const optimizedEquipmentKwh = Math.round(baseEquipmentKwh * (1 - equipmentSavingsFactor));
  const equipmentSavedKwh = baseEquipmentKwh - optimizedEquipmentKwh;

  const optimizedKwh = optimizedAcKwh + optimizedLightingKwh + optimizedEquipmentKwh;
  const unitsSaved = safeMonthlyKwh - optimizedKwh;
  const reductionPct = Number(((unitsSaved / safeMonthlyKwh) * 100).toFixed(1));

  const currentCostInr = Math.round(safeMonthlyKwh * safeTariff);
  const optimizedCostInr = Math.round(optimizedKwh * safeTariff);
  const monthlySavingsInr = currentCostInr - optimizedCostInr;
  const annualSavingsInr = monthlySavingsInr * 12;
  const co2SavedKgMonth = Math.round(unitsSaved * 0.82);

  const explanations = [];
  if (safeAcPct > 0) {
    explanations.push(
      `AC usage optimization (${safeAcPct}% setpoint & chiller staging) reduces HVAC load from ${baseAcKwh.toLocaleString()} kWh to ${Math.round(acAfterSlider).toLocaleString()} kWh.`
    );
  }
  if (safeLightPct > 0) {
    explanations.push(
      `Lighting dimming & LED scheduling (${safeLightPct}%) cuts lighting load from ${baseLightingKwh.toLocaleString()} kWh to ${Math.round(lightAfterSlider).toLocaleString()} kWh.`
    );
  }
  if (occupancyControl) {
    explanations.push(
      `Occupancy-based automation eliminates idle room waste, saving an additional ${Math.round(acOccupancySavings + lightOccupancySavings).toLocaleString()} kWh/month across vacant AC (14% of remaining) and lighting (18% of remaining).`
    );
  }
  if (equipmentOptimization) {
    explanations.push(
      `Equipment standby scheduling & load balancing trims lab/auxiliary equipment power by 15% (${equipmentSavedKwh.toLocaleString()} kWh/month saved).`
    );
  }
  if (explanations.length === 0) {
    explanations.push('No optimization levers enabled. Increase sliders or enable automated controls to simulate savings.');
  }

  return {
    isSimulatedEstimate: true,
    inputs: {
      monthlyKwh: safeMonthlyKwh,
      tariffInr: safeTariff,
      acReductionPct: safeAcPct,
      lightingReductionPct: safeLightPct,
      occupancyControl,
      equipmentOptimization,
    },
    currentKwh: safeMonthlyKwh,
    optimizedKwh,
    unitsSaved,
    reductionPct,
    currentCostInr,
    optimizedCostInr,
    monthlySavingsInr,
    annualSavingsInr,
    co2SavedKgMonth,
    categories: [
      {
        category: 'AC / HVAC (50%)',
        beforeKwh: baseAcKwh,
        afterKwh: optimizedAcKwh,
        savedKwh: acSavedKwh,
        beforeCost: baseAcKwh * safeTariff,
        afterCost: optimizedAcKwh * safeTariff,
      },
      {
        category: 'Lighting (22%)',
        beforeKwh: baseLightingKwh,
        afterKwh: optimizedLightingKwh,
        savedKwh: lightingSavedKwh,
        beforeCost: baseLightingKwh * safeTariff,
        afterCost: optimizedLightingKwh * safeTariff,
      },
      {
        category: 'Equipment & Aux (28%)',
        beforeKwh: baseEquipmentKwh,
        afterKwh: optimizedEquipmentKwh,
        savedKwh: equipmentSavedKwh,
        beforeCost: baseEquipmentKwh * safeTariff,
        afterCost: optimizedEquipmentKwh * safeTariff,
      },
    ],
    explanations,
    runTimestamp: new Date().toISOString(),
  };
}
