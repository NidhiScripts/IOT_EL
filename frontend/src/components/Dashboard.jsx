import SystemOverviewCards from './SystemOverviewCards.jsx';
import AuthCard from './AuthCard.jsx';
import MetricsCard from './MetricsCard.jsx';
import AiSecurityPanel from './AiSecurityPanel.jsx';
import AnalyticsCharts from './AnalyticsCharts.jsx';
import FloorMap from './FloorMap.jsx';
import RealtimeAlerts from './RealtimeAlerts.jsx';
import EventLogsTable from './EventLogsTable.jsx';

export default function Dashboard() {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
      {/* Row 1 – KPI Cards */}
      <SystemOverviewCards />

      {/* Row 2 – Auth + Metrics */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <AuthCard />
        <MetricsCard />
      </div>

      {/* Row 3 – AI Video Capture & Intelligence Diagnostics */}
      <AiSecurityPanel />

      {/* Row 4 – Charts */}
      <AnalyticsCharts />

      {/* Row 5 – Floor Map + Alerts */}
      <div style={{ display:'grid', gridTemplateColumns:'1.2fr 1fr', gap:16 }}>
        <FloorMap />
        <RealtimeAlerts />
      </div>

      {/* Row 6 – Recent Event Logs */}
      <EventLogsTable compact limit={8} />
    </div>
  );
}
