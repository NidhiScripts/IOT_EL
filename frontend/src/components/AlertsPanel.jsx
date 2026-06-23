import { useSecurity } from '../context/SecurityContext.jsx';
import { X, Shield, Zap, AlertTriangle, CheckCircle, Lock } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const CONFIGS = {
  'Motion Detected':              { icon:Zap,           type:'alert-primary', label:'Motion Detected'     },
  'Motion Detected / Intrusion':  { icon:AlertTriangle, type:'alert-danger',  label:'Intrusion Alert'     },
  'Wrong Password':               { icon:Lock,          type:'alert-warning', label:'Wrong Password'      },
  'Correct Password':             { icon:CheckCircle,   type:'alert-success', label:'Access Granted'      },
  'System Armed':                 { icon:Shield,        type:'alert-success', label:'System Armed'        },
  'System Disarmed':              { icon:Shield,        type:'alert-warning', label:'System Disarmed'     },
};

function getConfig(type) {
  return CONFIGS[type] || { icon:Shield, type:'alert-primary', label:type };
}

export default function AlertsPanel() {
  const { alerts, dismissAlert } = useSecurity();

  return (
    <div style={{ position:'fixed', top:72, right:16, zIndex:300, display:'flex', flexDirection:'column', gap:8, width:280 }}>
      <AnimatePresence mode="popLayout">
        {alerts.map(alert => {
          const cfg = getConfig(alert.type);
          const Icon = cfg.icon;
          return (
            <motion.div
              key={alert.id}
              layout
              initial={{ opacity:0, x:60, scale:0.9 }}
              animate={{ opacity:1, x:0, scale:1 }}
              exit={{ opacity:0, x:60, scale:0.9 }}
              transition={{ type:'spring', stiffness:400, damping:30 }}
              className={`alert-card ${cfg.type}`}
            >
              <div style={{
                width:30, height:30, borderRadius:8,
                display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
                background:'rgba(255,255,255,0.05)',
              }}>
                <Icon size={14} />
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <p style={{ fontSize:'0.78rem', fontWeight:600, color:'var(--text-primary)', lineHeight:1.3 }}>
                  {cfg.label}
                </p>
                <p style={{ fontSize:'0.68rem', color:'var(--text-muted)', fontFamily:'JetBrains Mono,monospace', marginTop:2 }}>
                  {alert.time}
                </p>
              </div>
              <button
                onClick={() => dismissAlert(alert.id)}
                style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', padding:2, flexShrink:0 }}
                onMouseEnter={e=>e.currentTarget.style.color='var(--text-primary)'}
                onMouseLeave={e=>e.currentTarget.style.color='var(--text-muted)'}
              >
                <X size={12} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
