import { useState } from 'react';
import { Siren, ShieldAlert, AlertOctagon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSecurity } from '../context/SecurityContext.jsx';

export default function FloatingEmergency() {
  const { state } = useSecurity();
  const [active, setActive] = useState(false);
  const [countdown, setCountdown] = useState(null);

  const trigger = () => {
    if (active) return;
    setActive(true);
    let c = 5;
    setCountdown(c);
    const iv = setInterval(() => {
      c--;
      setCountdown(c);
      if (c <= 0) {
        clearInterval(iv);
        setTimeout(() => { setActive(false); setCountdown(null); }, 800);
      }
    }, 1000);
  };

  return (
    <div className="floating-emergency">
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity:0, y:10 }}
            animate={{ opacity:1, y:0 }}
            exit={{ opacity:0, y:10 }}
            style={{
              position:'absolute', bottom:'calc(100% + 12px)', right:0,
              background:'var(--bg-elevated)', border:'1px solid rgba(239,68,68,0.3)',
              borderRadius:10, padding:'8px 12px', whiteSpace:'nowrap', width:180, textAlign:'center',
            }}
          >
            <p style={{ fontSize:'0.72rem', fontWeight:600, color:'var(--danger)' }}>Emergency Alert!</p>
            <p style={{ fontSize:'0.65rem', color:'var(--text-muted)' }}>Auto-reset in {countdown}s</p>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        id="emergency-btn"
        onClick={trigger}
        className={`emergency-btn ${active ? 'active' : ''}`}
        title="Emergency Alert"
      >
        {active ? <AlertOctagon size={28} /> : <ShieldAlert size={28} />}
        <span style={{ fontSize:'0.6rem', fontWeight:700, letterSpacing:'0.05em', textAlign:'center', lineHeight:1.2 }}>
          {active ? `ALERT\n${countdown}s` : 'EMERGENCY'}
        </span>
      </button>
    </div>
  );
}
