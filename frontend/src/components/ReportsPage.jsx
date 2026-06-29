import { useSecurity } from '../context/SecurityContext.jsx';
import { Download, FileText, BarChart2, Calendar, FileSpreadsheet, Sparkles, AlertTriangle, ShieldCheck } from 'lucide-react';
import { exportToCSV, exportToPDF, exportToExcel } from '../utils/exportHelpers.js';
import { motion } from 'framer-motion';

export default function ReportsPage() {
  const { events, dailyReport } = useSecurity();
  const today = new Date().toLocaleDateString('en-IN').split('/').join('-');

  const todayEvents  = events.filter(e => e.date === today);
  const weekEvents   = events.slice(0, Math.min(50, events.length));
  const monthEvents  = events;

  // AI Daily Report fallback data in case Flask is loading
  const aiReport = dailyReport || {
    date: today,
    total_intrusions: todayEvents.filter(e => e.type?.includes('Intrusion')).length,
    humans_detected: 2,
    false_alarms: todayEvents.filter(e => e.type?.includes('Intrusion')).length - 2,
    critical_alerts: 1,
    most_active_hour: '23:00 - 00:00',
    recommendations: [
      "🔑 Multiple wrong password attempts logged today. Consider resetting or upgrading the security passkey.",
      "⚙ PIR sensitivity adjustment recommended. High false alarm rate suggests pet activity or environmental interference."
    ]
  };

  const reports = [
    {
      id:'daily',   title:'Daily Report',   period:today,
      icon:Calendar, events:todayEvents,
      accent:'var(--primary)', accentDim:'var(--primary-dim)', accentBorder:'rgba(59,130,246,0.2)',
    },
    {
      id:'weekly',  title:'Weekly Report',  period:'Last 7 days',
      icon:BarChart2, events:weekEvents,
      accent:'var(--success)', accentDim:'var(--success-dim)', accentBorder:'rgba(34,197,94,0.2)',
    },
    {
      id:'monthly', title:'Monthly Report', period:'All recorded',
      icon:FileText, events:monthEvents,
      accent:'var(--purple)', accentDim:'var(--purple-dim)', accentBorder:'rgba(139,92,246,0.2)',
    },
  ];

  return (
    <motion.div
      initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ duration:0.3 }}
      style={{ display:'flex', flexDirection:'column', gap:20 }}
    >
      <div>
        <h1 style={{ fontSize:'1.1rem', fontWeight:700, color:'var(--text-primary)' }}>Reports & Export</h1>
        <p style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginTop:2 }}>
          Generate and download security reports in multiple formats
        </p>
      </div>

      {/* Row 1 - AI Daily Security Report */}
      <motion.div
        initial={{ opacity:0, y:20 }}
        animate={{ opacity:1, y:0 }}
        transition={{ duration:0.4 }}
        className="card"
        style={{ padding:24, border: '1px solid rgba(139,92,246,0.2)', boxShadow: '0 0 15px rgba(139,92,246,0.05)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--purple-dim)', border: '1px solid rgba(139,92,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={16} color="var(--purple)" />
            </div>
            <div>
              <p className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                AI Daily Security Report <span className="badge badge-purple" style={{ fontSize: '0.6rem', padding: '2px 6px' }}>SECURESENSE AI</span>
              </p>
              <p className="section-subtitle">Real-time analytical summaries & recommendations for today</p>
            </div>
          </div>
          <span style={{ fontSize: '0.75rem', fontFamily: 'JetBrains Mono, monospace', color: 'var(--text-secondary)' }}>
            Date: {aiReport.date}
          </span>
        </div>

        {/* AI Metrics Counts */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 22 }}>
          {[
            { label: 'Total Intrusions', value: aiReport.total_intrusions, color: 'var(--primary)' },
            { label: 'Humans Detected', value: aiReport.humans_detected, color: 'var(--danger)' },
            { label: 'False Alarms', value: aiReport.false_alarms, color: 'var(--warning)' },
            { label: 'Critical Alerts', value: aiReport.critical_alerts, color: 'var(--purple)' },
            { label: 'Most Active Hour', value: aiReport.most_active_hour, color: 'var(--text-primary)', isTime: true }
          ].map(({ label, value, color, isTime }) => (
            <div key={label} style={{ padding: '12px 14px', background: 'var(--bg-elevated)', borderRadius: 8, border: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.04em' }}>{label}</span>
              <p style={{ 
                fontSize: isTime ? '0.78rem' : '1.15rem', 
                fontFamily: 'JetBrains Mono, monospace', 
                fontWeight: 700, 
                color,
                marginTop: 6,
                letterSpacing: '-0.01em'
              }}>
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* AI Recommendations */}
        <div style={{ padding: '16px 20px', borderRadius: 10, background: 'rgba(139,92,246,0.03)', border: '1px solid rgba(139,92,246,0.1)' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--purple)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
            <ShieldCheck size={14} /> Security Actions & Recommendations
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {aiReport.recommendations?.map((rec, index) => (
              <div key={index} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                <span style={{ color: 'var(--purple)', marginTop: 1 }}>•</span>
                <span>{rec}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Row 2 - Export cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16 }}>
        {reports.map(({ id, title, period, icon:Icon, events:evts, accent, accentDim, accentBorder }, i) => {
          const intrusions = evts.filter(e => e.type?.includes('Intrusion') || e.type?.includes('Motion')).length;
          const authEvents = evts.filter(e => e.type?.includes('Password')).length;

          return (
            <motion.div
              key={id}
              initial={{ opacity:0, y:20 }}
              animate={{ opacity:1, y:0 }}
              transition={{ delay: i * 0.08, duration:0.4 }}
              className="card" style={{ padding:24 }}
            >
              {/* Icon */}
              <div style={{ width:44, height:44, borderRadius:12, background:accentDim, border:`1px solid ${accentBorder}`, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:16 }}>
                <Icon size={20} color={accent} />
              </div>

              <h3 style={{ fontSize:'0.95rem', fontWeight:700, color:'var(--text-primary)', marginBottom:4 }}>{title}</h3>
              <p style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginBottom:20 }}>{period}</p>

              {/* Stats */}
              <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:20 }}>
                {[
                  { label:'Total Events',  value:evts.length,  color:'var(--text-primary)' },
                  { label:'Intrusions',    value:intrusions,   color:'var(--danger)' },
                  { label:'Auth Events',   value:authEvents,   color:'var(--warning)' },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'6px 10px', background:'var(--bg-elevated)', borderRadius:7, border:'1px solid var(--border)' }}>
                    <span style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{label}</span>
                    <span style={{ fontSize:'0.8rem', fontFamily:'JetBrains Mono,monospace', fontWeight:700, color }}>{value}</span>
                  </div>
                ))}
              </div>

              {/* Export buttons */}
              <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
                <button id={`${id}-pdf`} className="btn btn-danger" style={{ justifyContent:'center' }} onClick={() => exportToPDF(evts, title)}>
                  <Download size={13} /> Export PDF
                </button>
                <button id={`${id}-csv`} className="btn btn-success" style={{ justifyContent:'center' }} onClick={() => exportToCSV(evts, title)}>
                  <Download size={13} /> Export CSV
                </button>
                <button id={`${id}-excel`} className="btn btn-ghost" style={{ justifyContent:'center' }} onClick={() => exportToExcel(evts, title)}>
                  <FileSpreadsheet size={13} /> Export Excel
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
