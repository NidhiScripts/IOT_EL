import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
  PieChart, Pie, Cell
} from 'recharts';
import { useSecurity } from '../context/SecurityContext.jsx';
import { Activity, BarChart2, ShieldAlert, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

const TT_STYLE = {
  contentStyle: {
    background: '#1A2437', border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: 10, color: '#E2E8F0', fontSize: 12,
    fontFamily: 'JetBrains Mono,monospace', boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
  },
  cursor: { stroke: 'rgba(255,255,255,0.06)', strokeWidth: 1 },
  labelStyle: { color: '#94A3B8' },
};

const axisStyle = { 
  tick: { fill: '#64748B', fontSize: 10, fontFamily: 'JetBrains Mono,monospace' }, 
  axisLine: false, 
  tickLine: false 
};

// Fallbacks for charts when SQLite query is empty
const MOCK_WEEK_DATA = [
  { day: 'Mon', intrusions: 2, alarms: 1 },
  { day: 'Tue', intrusions: 1, alarms: 1 },
  { day: 'Wed', intrusions: 4, alarms: 3 },
  { day: 'Thu', intrusions: 0, alarms: 0 },
  { day: 'Fri', intrusions: 3, alarms: 2 },
  { day: 'Sat', intrusions: 5, alarms: 4 },
  { day: 'Sun', intrusions: 8, alarms: 5 },
];

const MOCK_THREAT_DIST = [
  { name: 'LOW', value: 12 },
  { name: 'MEDIUM', value: 5 },
  { name: 'HIGH', value: 2 },
  { name: 'CRITICAL', value: 1 }
];

const THREAT_COLORS = {
  'LOW': '#22C55E',
  'MEDIUM': '#3B82F6',
  'HIGH': '#F59E0B',
  'CRITICAL': '#EF4444',
};

export default function AnalyticsCharts() {
  const { motionHistory, sqliteAnalytics } = useSecurity();

  // 1. Intrusion Trend Data
  const dailyData = sqliteAnalytics?.intrusions_per_day?.length > 0 
    ? sqliteAnalytics.intrusions_per_day.map(item => ({
        day: item.day.slice(5), // truncate YYYY-
        intrusions: item.intrusions,
        alarms: item.alarms
      }))
    : MOCK_WEEK_DATA;

  // 2. Threat Severity Data
  const threatData = sqliteAnalytics?.threat_distribution?.length > 0
    ? sqliteAnalytics.threat_distribution
    : MOCK_THREAT_DIST;

  // 3. False Alarm vs Human Detection Stats
  const statCounts = sqliteAnalytics?.statistics || { false_alarms: 5, human_detections: 3 };
  const loginCounts = sqliteAnalytics?.logins || { success: 15, failed: 2 };
  
  const comparisonData = [
    { name: 'Alerts Audit', 'False Alarms': statCounts.false_alarms, 'Human Confirmed': statCounts.human_detections },
    { name: 'Keypad Logins', 'Failed Passwords': loginCounts.failed, 'Successful Logins': loginCounts.success }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      
      {/* Row 1 - Live Motion + Weekly Trends */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        
        {/* Live Motion Area */}
        <motion.div
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, duration: 0.4 }}
          className="card" style={{ padding: 24 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--primary-dim)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Activity size={15} color="var(--primary)" />
            </div>
            <div>
              <p className="section-title">Live Motion Activity</p>
              <p className="section-subtitle">Real-time PIR sensor data</p>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 6, background: 'var(--success-dim)', border: '1px solid rgba(34,197,94,0.2)' }}>
              <div className="status-dot dot-success" style={{ width: 6, height: 6 }} />
              <span style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--success)' }}>LIVE</span>
            </div>
          </div>

          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={motionHistory} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="motGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="intGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EF4444" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="t" {...axisStyle} />
                <YAxis {...axisStyle} domain={[0, 1]} allowDecimals={false} />
                <Tooltip {...TT_STYLE} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#64748B', paddingTop: 8 }} />
                <Area type="monotone" dataKey="motion" stroke="#3B82F6" fill="url(#motGrad)" strokeWidth={2} name="Motion" dot={false} isAnimationActive={false} />
                <Area type="monotone" dataKey="intrusion" stroke="#EF4444" fill="url(#intGrad)" strokeWidth={2} name="Intrusion" dot={false} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Weekly Bar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25, duration: 0.4 }}
          className="card" style={{ padding: 24 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--success-dim)', border: '1px solid rgba(34,197,94,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BarChart2 size={15} color="var(--success)" />
            </div>
            <div>
              <p className="section-title">Intrusion Trend</p>
              <p className="section-subtitle">Daily intrusion database logs</p>
            </div>
          </div>

          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} barGap={4} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="day" {...axisStyle} />
                <YAxis {...axisStyle} />
                <Tooltip {...TT_STYLE} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#64748B', paddingTop: 8 }} />
                <Bar dataKey="intrusions" fill="#3B82F6" name="Intrusions (PIR)" radius={[4, 4, 0, 0]} maxBarSize={22} />
                <Bar dataKey="alarms" fill="#EF4444" name="Confirmed Threats" radius={[4, 4, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Row 2 - Threat Severity Distribution + False Alarms & Login Audits */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 16 }}>
        
        {/* False Alarms vs. Human Detections + Successful vs. Failed Logins */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.4 }}
          className="card" style={{ padding: 24 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--primary-dim)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BarChart3 size={15} color="var(--primary)" />
            </div>
            <div>
              <p className="section-title">Accuracy & Access Audit</p>
              <p className="section-subtitle">AI classification accuracy and entry logging</p>
            </div>
          </div>

          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} barGap={12} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="name" {...axisStyle} />
                <YAxis {...axisStyle} />
                <Tooltip {...TT_STYLE} />
                <Legend wrapperStyle={{ fontSize: 11, color: '#64748B', paddingTop: 8 }} />
                <Bar dataKey="False Alarms" fill="#F59E0B" radius={[4, 4, 0, 0]} maxBarSize={30} />
                <Bar dataKey="Human Confirmed" fill="#EF4444" radius={[4, 4, 0, 0]} maxBarSize={30} />
                <Bar dataKey="Failed Passwords" fill="#8B5CF6" radius={[4, 4, 0, 0]} maxBarSize={30} />
                <Bar dataKey="Successful Logins" fill="#22C55E" radius={[4, 4, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Threat Level Distribution Pie */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.4 }}
          className="card" style={{ padding: 24 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--purple-dim)', border: '1px solid rgba(139,92,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldAlert size={15} color="var(--purple)" />
            </div>
            <div>
              <p className="section-title">Threat Level Distribution</p>
              <p className="section-subtitle">Severity metrics distribution</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', height: 200 }}>
            <div style={{ width: '50%', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={threatData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {threatData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={THREAT_COLORS[entry.name] || '#64748B'} />
                    ))}
                  </Pie>
                  <Tooltip {...TT_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Custom Pie Legend */}
            <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: 8, paddingLeft: 12 }}>
              {threatData.map((entry) => {
                const color = THREAT_COLORS[entry.name] || '#64748B';
                return (
                  <div key={entry.name} style={{ display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '2px', background: color }} />
                      <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{entry.name}</span>
                    </div>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', color: 'var(--text-primary)', fontWeight: 700 }}>
                      {entry.value}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

    </div>
  );
}
