import { TrendingUp, Calendar, Bell, Zap } from 'lucide-react';
import { useSecurity } from '../context/SecurityContext.jsx';
import { motion } from 'framer-motion';

export default function MetricsCard() {
  const { state } = useSecurity();

  const metrics = [
    { icon:TrendingUp, label:'Total Intrusions',    value:state.totalIntrusions,   color:'var(--danger)',   bg:'var(--danger-dim)',   border:'rgba(239,68,68,0.2)' },
    { icon:Calendar,   label:"Today's Intrusions",  value:state.todayIntrusions,   color:'var(--warning)',  bg:'var(--warning-dim)',  border:'rgba(245,158,11,0.2)' },
    { icon:Bell,       label:'Alarm Activations',   value:state.alarmActivations,  color:'var(--purple)',   bg:'var(--purple-dim)',   border:'rgba(139,92,246,0.2)' },
    { icon:Zap,        label:'Motion Events',       value:state.totalIntrusions + Math.floor(state.alarmActivations * 0.7), color:'var(--primary)', bg:'var(--primary-dim)', border:'rgba(59,130,246,0.2)' },
  ];

  return (
    <motion.div
      initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3, duration:0.4 }}
      className="card" style={{ padding:24 }}
    >
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
        <div style={{ width:34, height:34, borderRadius:8, background:'var(--danger-dim)', border:'1px solid rgba(239,68,68,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <TrendingUp size={15} color="var(--danger)" />
        </div>
        <div>
          <p className="section-title">Security Metrics</p>
          <p className="section-subtitle">Intrusion & alarm statistics</p>
        </div>
      </div>

      {/* 2×2 Grid */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
        {metrics.map(({ icon:Icon, label, value, color, bg, border }, i) => (
          <motion.div
            key={label}
            initial={{ opacity:0, scale:0.9 }}
            animate={{ opacity:1, scale:1 }}
            transition={{ delay:0.35 + i * 0.05, duration:0.3 }}
            style={{ padding:14, borderRadius:12, background:bg, border:`1px solid ${border}` }}
          >
            <div style={{ display:'flex', alignItems:'center', gap:5, marginBottom:8 }}>
              <Icon size={12} color={color} />
              <span style={{ fontSize:'0.65rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.07em', fontWeight:600 }}>
                {label}
              </span>
            </div>
            <p className="metric-value-sm" style={{ color }}>{value}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
