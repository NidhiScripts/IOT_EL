import { Shield, Activity, Bell, Clock } from 'lucide-react';
import { useSecurity } from '../context/SecurityContext.jsx';
import { motion } from 'framer-motion';

const CARD_CONFIGS = [
  {
    id: 'system-status',
    label: 'System Status',
    icon: Shield,
    getValue: (s) => s.systemStatus,
    getColor: (s) => s.systemStatus === 'LOCKED' ? 'success' : 'warning',
    getSub:   (s) => s.systemStatus === 'LOCKED' ? 'System is locked' : 'System is unlocked',
    getBadge: (s) => s.systemStatus === 'LOCKED' ? 'badge-success' : 'badge-warning',
  },
  {
    id: 'motion-status',
    label: 'Motion Status',
    icon: Activity,
    getValue: (s) => s.motionDetected ? 'Detected' : 'No Motion',
    getColor: (s) => s.motionDetected ? 'danger' : 'primary',
    getSub:   (s) => s.motionDetected ? 'PIR sensor triggered' : 'Area is clear',
    getBadge: (s) => s.motionDetected ? 'badge-danger' : 'badge-primary',
    blink: (s) => s.motionDetected,
  },
  {
    id: 'alarm-status',
    label: 'Alarm Status',
    icon: Bell,
    getValue: (s) => s.alarmStatus ? 'Alarm ON' : 'Alarm OFF',
    getColor: (s) => s.alarmStatus ? 'danger' : 'success',
    getSub:   (s) => s.alarmStatus ? 'Buzzer activated' : 'No alarm active',
    getBadge: (s) => s.alarmStatus ? 'badge-danger' : 'badge-success',
    blink: (s) => s.alarmStatus,
  },
  {
    id: 'rtc-time',
    label: 'RTC Time',
    icon: Clock,
    getValue: (s) => s.currentTime,
    getColor: () => 'primary',
    getSub:   (s) => s.currentDate,
    getBadge: () => 'badge-primary',
    mono: true,
  },
];

const colorVars = {
  success: { bg:'var(--success-dim)', color:'var(--success)', border:'rgba(34,197,94,0.2)'   },
  warning: { bg:'var(--warning-dim)', color:'var(--warning)', border:'rgba(245,158,11,0.2)' },
  danger:  { bg:'var(--danger-dim)',  color:'var(--danger)',  border:'rgba(239,68,68,0.2)'   },
  primary: { bg:'var(--primary-dim)', color:'var(--primary)', border:'rgba(59,130,246,0.2)'  },
};

export default function KPICards() {
  const { state } = useSecurity();

  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>
      {CARD_CONFIGS.map((cfg, i) => {
        const colorKey = cfg.getColor(state);
        const c = colorVars[colorKey];
        const Icon = cfg.icon;
        const blinking = cfg.blink?.(state);

        return (
          <motion.div
            key={cfg.id}
            id={cfg.id}
            initial={{ opacity:0, y:20 }}
            animate={{ opacity:1, y:0 }}
            transition={{ delay: i * 0.06, duration:0.4, ease:'easeOut' }}
            className={`kpi-card ${blinking ? 'danger-card' : ''}`}
          >
            {/* Icon */}
            <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:16 }}>
              <div style={{
                width:40, height:40, borderRadius:10,
                background: c.bg,
                border:`1px solid ${c.border}`,
                display:'flex', alignItems:'center', justifyContent:'center',
              }}>
                <Icon size={18} color={c.color} />
              </div>
              {/* Live dot */}
              <div className={`status-dot dot-${colorKey}`} />
            </div>

            {/* Label */}
            <p style={{ fontSize:'0.7rem', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:6 }}>
              {cfg.label}
            </p>

            {/* Value */}
            <p style={{
              fontFamily: cfg.mono ? 'JetBrains Mono,monospace' : 'Inter,sans-serif',
              fontSize: cfg.mono ? '1.3rem' : '1.1rem',
              fontWeight:700,
              color: blinking ? c.color : 'var(--text-primary)',
              letterSpacing: cfg.mono ? '0.03em' : '-0.01em',
              marginBottom:4,
              transition:'color 0.3s',
            }}>
              {cfg.getValue(state)}
            </p>

            {/* Sub */}
            <p style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>{cfg.getSub(state)}</p>

            {/* Bottom badge */}
            <div style={{ marginTop:14 }}>
              <span className={`badge ${cfg.getBadge(state)}`}>
                <div style={{
                  width:5, height:5, borderRadius:'50%', background:'currentColor',
                  animation: blinking ? 'ping 1s ease-in-out infinite' : 'none',
                }} />
                {cfg.getValue(state)}
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
