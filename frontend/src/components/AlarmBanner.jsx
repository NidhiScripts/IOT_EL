import { Siren } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSecurity } from '../context/SecurityContext.jsx';

export default function AlarmBanner() {
  const { state } = useSecurity();
  return (
    <motion.div
      initial={{ height:0, opacity:0 }}
      animate={{ height:'auto', opacity:1 }}
      exit={{ height:0, opacity:0 }}
      style={{ overflow:'hidden' }}
    >
      <div className="alarm-banner" style={{
        margin:'0 24px', borderRadius:'0 0 12px 12px',
        padding:'10px 20px', display:'flex', alignItems:'center', gap:12,
      }}>
        <Siren size={16} color="var(--danger)" className="animate-pulse" />
        <span style={{ fontSize:'0.825rem', fontWeight:600, color:'var(--danger)' }}>
          🚨 INTRUDER ALERT — Motion detected at {state.currentTime}. Alarm is active.
        </span>
        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:6 }}>
          <div className="status-dot dot-danger" />
          <span style={{ fontSize:'0.7rem', color:'var(--danger)', fontWeight:600 }}>ALARM ON</span>
        </div>
      </div>
    </motion.div>
  );
}
