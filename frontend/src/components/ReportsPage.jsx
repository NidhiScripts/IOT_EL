import { useSecurity } from '../context/SecurityContext.jsx';
import { Download, FileText, BarChart2, Calendar, FileSpreadsheet } from 'lucide-react';
import { exportToCSV, exportToPDF, exportToExcel } from '../utils/exportHelpers.js';
import { motion } from 'framer-motion';

export default function ReportsPage() {
  const { events } = useSecurity();
  const today = new Date().toLocaleDateString('en-IN').split('/').join('-');

  const todayEvents  = events.filter(e => e.date === today);
  const weekEvents   = events.slice(0, Math.min(50, events.length));
  const monthEvents  = events;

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
