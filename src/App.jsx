import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import { BuildingProvider } from './context/BuildingContext';
import AIIntelligencePage from './pages/AIIntelligencePage';
import DashboardPage from './pages/DashboardPage';
import DigitalTwinPage from './pages/DigitalTwinPage';
import EnergyAnalyticsPage from './pages/EnergyAnalyticsPage';
import IoTMonitoringPage from './pages/IoTMonitoringPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import WhatIfSimulationPage from './pages/WhatIfSimulationPage';

export default function App() {
  return (
    <BuildingProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="digital-twin" element={<DigitalTwinPage />} />
            <Route path="iot-monitoring" element={<IoTMonitoringPage />} />
            <Route path="ai-intelligence" element={<AIIntelligencePage />} />
            <Route path="energy-analytics" element={<EnergyAnalyticsPage />} />
            <Route path="what-if" element={<WhatIfSimulationPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </BuildingProvider>
  );
}
