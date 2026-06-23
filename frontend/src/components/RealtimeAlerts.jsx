import { useSecurity } from '../context/SecurityContext.jsx';
import { Bell, AlertTriangle, Lock, CheckCircle, Shield, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ICON_MAP = {
  'Motion Detected':              { icon:Zap,           color:'var(--primary)', bg:'var(--primary-dim)' },
  'Motion Detected / Intrusion':  { icon:AlertTriangle, color:'var(--danger)',  bg:'var(--danger-dim)'  },
  'Wrong Password':               { icon:Lock,          color:'var(--warning)', bg:'var(--warning-dim)' },
  'Correct Password':             { icon:CheckCircle,   color:'var(--success)', bg:'var(--success-dim)' },
  'System Armed':                 { icon:Shield,        color:'var(--success)', bg:'var(--success-dim)' },
  'System Disarmed':              { icon:Shield,        color:'var(--warning)', bg:'var(--warning-dim)' },
};
const defaultCfg = { icon:Bell, color:'var(--primary)', bg:'var(--primary-dim)' };

export default function RealtimeAlerts() {
  const { events } = useSecurity();
  const recent = events.slice(0, 7);

  return (
    <motion.div
      initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.5, duration:0.4 }}
      className="card" style={{ padding:24 }}
    >
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:34, height:34, borderRadius:8, background:'var(--danger-dim)', border:'1px solid rgba(239,68,68,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Bell size={15} color="var(--danger)" />
          </div>
          <div>
            <p className="section-title">Real-Time Alerts</p>
            <p className="section-subtitle">Security event stream</p>
          </div>
        </div>
        <div className="badge badge-primary">{events.length} total</div>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:6, maxHeight:320, overflowY:'auto' }}>
        <AnimatePresence mode="popLayout">
          {recent.length === 0 ? (
            <div style={{ textAlign:'center', padding:24, color:'var(--text-muted)', fontSize:'0.8rem' }}>
              No events recorded yet
            </div>
          ) : recent.map((ev, i) => {
            const cfg = ICON_MAP[ev.type] || defaultCfg;
            const Icon = cfg.icon;
            return (
              <motion.div
                key={ev.id}
                layout
                initial={{ opacity:0, x:-10 }}
                animate={{ opacity:1, x:0 }}
                exit={{ opacity:0 }}
                transition={{ delay: i * 0.03 }}
                style={{
                  display:'flex', alignItems:'center', gap:10,
                  padding:'9px 12px', borderRadius:10,
                  background:'var(--bg-elevated)', border:'1px solid var(--border)',
                  transition:'background 0.15s',
                }}
              >
                <div style={{ width:28, height:28, borderRadius:7, background:cfg.bg, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <Icon size={12} color={cfg.color} />
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ fontSize:'0.775rem', fontWeight:500, color:'var(--text-primary)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                    {ev.type}
                  </p>
                  <p style={{ fontSize:'0.68rem', color:'var(--text-muted)', fontFamily:'JetBrains Mono,monospace' }}>
                    {ev.date} · {ev.time}
                  </p>
                </div>
                <span style={{
                  fontFamily:'JetBrains Mono,monospace', fontSize:'0.68rem',
                  color:'var(--text-muted)', fontWeight:500,
                }}>
                  #{ev.id}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
