import { useSecurity } from '../context/SecurityContext.jsx';
import { Home, MapPin, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FloorMap() {
  const { state } = useSecurity();
  const motionDetected = state.motionDetected;
  const armed = state.systemStatus === 'LOCKED';
  const alert = motionDetected && armed;

  return (
    <motion.div
      initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.45, duration:0.4 }}
      className="card" style={{ padding:24 }}
    >
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:34, height:34, borderRadius:8, background:'var(--primary-dim)', border:'1px solid rgba(59,130,246,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Home size={15} color="var(--primary)" />
          </div>
          <div>
            <p className="section-title">Smart Home Floor Plan</p>
            <p className="section-subtitle">PIR coverage zone</p>
          </div>
        </div>

        <AnimatePresence>
          {alert && (
            <motion.div
              initial={{ opacity:0, scale:0.8 }}
              animate={{ opacity:1, scale:1 }}
              exit={{ opacity:0, scale:0.8 }}
              className="badge badge-danger"
            >
              <AlertTriangle size={10} />
              INTRUDER
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Map */}
      <div style={{
        background:'var(--bg-elevated)', borderRadius:12,
        border:'1px solid var(--border)', overflow:'hidden',
        position:'relative', aspectRatio:'4/3',
      }}>
        <svg viewBox="0 0 400 300" width="100%" height="100%" style={{ fontFamily:'Inter,sans-serif' }}>
          {/* Base */}
          <rect width="400" height="300" fill="#0F1929" />

          {/* Grid lines */}
          {[...Array(10)].map((_,i) => (
            <line key={`v${i}`} x1={i*40} y1="0" x2={i*40} y2="300" stroke="rgba(255,255,255,0.025)" strokeWidth="1"/>
          ))}
          {[...Array(8)].map((_,i) => (
            <line key={`h${i}`} x1="0" y1={i*40} x2="400" y2={i*40} stroke="rgba(255,255,255,0.025)" strokeWidth="1"/>
          ))}

          {/* House outline */}
          <rect x="24" y="24" width="352" height="252" rx="6"
            fill="none" stroke="rgba(59,130,246,0.2)" strokeWidth="1.5" strokeDasharray="8,4"/>

          {/* ─── Living Room (PIR room) ─── */}
          <rect x="32" y="32" width="184" height="152" rx="6"
            fill={alert ? 'rgba(239,68,68,0.12)' : 'rgba(59,130,246,0.05)'}
            stroke={alert ? 'rgba(239,68,68,0.6)' : 'rgba(59,130,246,0.2)'}
            strokeWidth="1.5"
            style={{ transition:'all 0.4s ease' }}
          />
          {alert && (
            <rect x="32" y="32" width="184" height="152" rx="6"
              fill="none" stroke="rgba(239,68,68,0.4)" strokeWidth="3"
              style={{ filter:'blur(2px)' }}
            />
          )}
          <text x="124" y="106" textAnchor="middle" fill={alert ? 'rgba(239,68,68,0.8)' : 'rgba(148,163,184,0.7)'} fontSize="11" fontWeight="600" style={{ transition:'fill 0.3s' }}>
            Living Room
          </text>
          <text x="124" y="122" textAnchor="middle" fill={alert ? 'rgba(239,68,68,0.6)' : 'rgba(71,85,105,0.8)'} fontSize="9">
            {alert ? '⚠ MOTION DETECTED' : 'Clear'}
          </text>

          {/* ─── Bedroom ─── */}
          <rect x="224" y="32" width="160" height="152" rx="6"
            fill="rgba(34,197,94,0.04)" stroke="rgba(34,197,94,0.15)" strokeWidth="1.5"/>
          <text x="304" y="112" textAnchor="middle" fill="rgba(148,163,184,0.6)" fontSize="11" fontWeight="600">Bedroom</text>
          <text x="304" y="128" textAnchor="middle" fill="rgba(71,85,105,0.8)" fontSize="9">Clear</text>

          {/* ─── Kitchen ─── */}
          <rect x="32" y="192" width="116" height="80" rx="6"
            fill="rgba(139,92,246,0.04)" stroke="rgba(139,92,246,0.15)" strokeWidth="1.5"/>
          <text x="90" y="236" textAnchor="middle" fill="rgba(148,163,184,0.6)" fontSize="11" fontWeight="600">Kitchen</text>

          {/* ─── Bathroom ─── */}
          <rect x="156" y="192" width="96" height="80" rx="6"
            fill="rgba(59,130,246,0.04)" stroke="rgba(59,130,246,0.1)" strokeWidth="1.5"/>
          <text x="204" y="236" textAnchor="middle" fill="rgba(148,163,184,0.6)" fontSize="10" fontWeight="600">Bath</text>

          {/* ─── Storage ─── */}
          <rect x="260" y="192" width="124" height="80" rx="6"
            fill="rgba(245,158,11,0.04)" stroke="rgba(245,158,11,0.12)" strokeWidth="1.5"/>
          <text x="322" y="236" textAnchor="middle" fill="rgba(148,163,184,0.6)" fontSize="11" fontWeight="600">Storage</text>

          {/* ─── PIR Sensor ─── */}
          <circle cx="62" cy="62" r="12"
            fill={alert ? 'rgba(239,68,68,0.25)' : 'rgba(59,130,246,0.2)'}
            stroke={alert ? '#EF4444' : '#3B82F6'}
            strokeWidth="2" style={{ transition:'all 0.3s' }}
          />
          {alert && (
            <>
              <circle cx="62" cy="62" r="22" fill="none" stroke="rgba(239,68,68,0.3)" strokeWidth="1.5" className="pir-pulse"/>
              <circle cx="62" cy="62" r="32" fill="none" stroke="rgba(239,68,68,0.15)" strokeWidth="1" className="pir-pulse" style={{ animationDelay:'0.3s' }}/>
            </>
          )}
          <text x="62" y="66" textAnchor="middle" fill={alert ? '#EF4444' : '#3B82F6'} fontSize="8" fontWeight="700">PIR</text>

          {/* PIR Coverage Cone */}
          <path d="M 62 62 L 200 40 L 208 180 L 50 180 Z"
            fill={alert ? 'rgba(239,68,68,0.06)' : 'rgba(59,130,246,0.04)'}
            stroke={alert ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.08)'}
            strokeWidth="0.5" style={{ transition:'all 0.4s' }}
          />

          {/* ─── Keypad (door) ─── */}
          <rect x="374" y="156" width="14" height="22" rx="3"
            fill="rgba(34,197,94,0.2)" stroke="rgba(34,197,94,0.5)" strokeWidth="1"/>
          <text x="381" y="170" textAnchor="middle" fill="rgba(34,197,94,0.8)" fontSize="5.5" fontWeight="700">KEY</text>

          {/* ─── Door indicator ─── */}
          <line x1="384" y1="118" x2="384" y2="152" stroke="rgba(148,163,184,0.25)" strokeWidth="2"/>
          <text x="376" y="138" fill="rgba(100,116,139,0.6)" fontSize="7" textAnchor="middle">DOOR</text>
        </svg>

        {/* Status badge overlay */}
        <div style={{
          position:'absolute', top:10, right:10,
          padding:'4px 8px', borderRadius:6, fontSize:'0.7rem', fontWeight:700,
          background: armed ? 'rgba(34,197,94,0.15)' : 'rgba(245,158,11,0.15)',
          border:`1px solid ${armed ? 'rgba(34,197,94,0.3)' : 'rgba(245,158,11,0.3)'}`,
          color: armed ? 'var(--success)' : 'var(--warning)',
        }}>
          {armed ? '🔒 LOCKED' : '🔓 UNLOCKED'}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display:'flex', gap:16, marginTop:12 }}>
        {[
          { color:'#3B82F6', label:'PIR Sensor' },
          { color:'#22C55E', label:'Keypad' },
          { color:'#EF4444', label:'Motion Zone' },
        ].map(({ color, label }) => (
          <div key={label} style={{ display:'flex', alignItems:'center', gap:5 }}>
            <div style={{ width:8, height:8, borderRadius:'50%', background:color, opacity:0.7 }} />
            <span style={{ fontSize:'0.7rem', color:'var(--text-muted)' }}>{label}</span>
          </div>
        ))}
        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:4 }}>
          <MapPin size={10} color="var(--text-muted)" />
          <span style={{ fontSize:'0.7rem', color:'var(--text-muted)' }}>Living Room · NW</span>
        </div>
      </div>
    </motion.div>
  );
}
