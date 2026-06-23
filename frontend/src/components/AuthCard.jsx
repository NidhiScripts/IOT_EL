import { KeyRound, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { useSecurity } from '../context/SecurityContext.jsx';
import { motion } from 'framer-motion';

function RingChart({ pct, color, size = 80, stroke = 8 }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width={size} height={size} className="ring-chart">
      <circle cx={size/2} cy={size/2} r={r} strokeWidth={stroke} className="ring-track" />
      <circle
        cx={size/2} cy={size/2} r={r}
        strokeWidth={stroke} stroke={color}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        className="ring-fill"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function AuthCard() {
  const { state } = useSecurity();
  const total = state.correctLogins + state.wrongAttempts;
  const rate = total > 0 ? Math.round((state.correctLogins / total) * 100) : 100;

  const rows = [
    { icon: CheckCircle2, label: 'Correct Attempts', value: state.correctLogins, color: 'var(--success)', pct: total > 0 ? (state.correctLogins / total) * 100 : 0, barColor:'var(--success)' },
    { icon: XCircle,      label: 'Wrong Attempts',   value: state.wrongAttempts, color: state.wrongAttempts > 0 ? 'var(--danger)' : 'var(--text-muted)',
      pct: total > 0 ? (state.wrongAttempts / total) * 100 : 0, barColor:'var(--danger)' },
    { icon: Clock,        label: 'Last Login',        value: state.lastLoginTime || '--:--:--', color: 'var(--primary)', pct: null },
  ];

  return (
    <motion.div
      initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.25, duration:0.4 }}
      className="card" style={{ padding:24 }}
    >
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:34, height:34, borderRadius:8, background:'var(--purple-dim)', border:'1px solid rgba(139,92,246,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <KeyRound size={15} color="var(--purple)" />
          </div>
          <div>
            <p className="section-title">Authentication</p>
            <p className="section-subtitle">Keypad access log</p>
          </div>
        </div>

        {/* Ring chart */}
        <div style={{ position:'relative', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <RingChart pct={rate} color={rate > 70 ? 'var(--success)' : rate > 40 ? 'var(--warning)' : 'var(--danger)'} />
          <div style={{ position:'absolute', textAlign:'center' }}>
            <div style={{ fontFamily:'JetBrains Mono,monospace', fontSize:'0.85rem', fontWeight:700, color:'var(--text-primary)' }}>{rate}%</div>
            <div style={{ fontSize:'0.55rem', color:'var(--text-muted)' }}>Success</div>
          </div>
        </div>
      </div>

      {/* Rows */}
      <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
        {rows.map(({ icon:Icon, label, value, color, pct, barColor }) => (
          <div key={label}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
              <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                <Icon size={13} color={color} />
                <span style={{ fontSize:'0.78rem', color:'var(--text-secondary)' }}>{label}</span>
              </div>
              <span style={{ fontFamily:'JetBrains Mono,monospace', fontSize:'0.82rem', fontWeight:600, color }}>
                {value}
              </span>
            </div>
            {pct !== null && (
              <div className="progress-track">
                <motion.div
                  className="progress-fill"
                  initial={{ width:0 }}
                  animate={{ width:`${pct}%` }}
                  transition={{ duration:0.8, ease:'easeOut', delay:0.3 }}
                  style={{ background: barColor }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
}
