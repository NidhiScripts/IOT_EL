import { useState } from 'react';
import { useSecurity } from './context/SecurityContext.jsx';
import LoginScreen from './components/LoginScreen.jsx';
import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './components/Dashboard.jsx';
import EventLogsPage from './components/EventLogsPage.jsx';
import ReportsPage from './components/ReportsPage.jsx';
import AlertsPanel from './components/AlertsPanel.jsx';
import FloatingEmergency from './components/FloatingEmergency.jsx';
import AlarmBanner from './components/AlarmBanner.jsx';

export default function App() {
  const { activeSection, state } = useSecurity();
  const [loggedIn, setLoggedIn] = useState(false);
  const [role, setRole]         = useState(null);

  if (!loggedIn) {
    return <LoginScreen onLogin={(r) => { setLoggedIn(true); setRole(r); }} />;
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100vh', background:'var(--bg-base)', overflow:'hidden' }}>
      {/* Top Navbar */}
      <Navbar role={role} onLogout={() => { setLoggedIn(false); setRole(null); }} />

      {/* Alarm Banner (intrusion alert) */}
      {state.alarmStatus && state.systemStatus === 'LOCKED' && <AlarmBanner />}

      {/* Body */}
      <div style={{ display:'flex', flex:1, overflow:'hidden' }}>
        <Sidebar />
        <main style={{ flex:1, overflowY:'auto', padding:'24px', display:'flex', flexDirection:'column', gap:'20px' }}>
          {activeSection === 'dashboard' && <Dashboard />}
          {activeSection === 'logs'      && <EventLogsPage />}
          {activeSection === 'reports'   && <ReportsPage />}
        </main>
      </div>

      {/* Overlays */}
      <AlertsPanel />
      <FloatingEmergency />
    </div>
  );
}
