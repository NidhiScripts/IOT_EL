import { Sun, Moon, Bell, LogOut, Wifi, WifiOff, ChevronDown, User, Settings } from 'lucide-react';
import { useSecurity } from '../context/SecurityContext.jsx';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar({ role, onLogout }) {
  const { state, connected, theme, toggleTheme, alerts } = useSecurity();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen]     = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setProfileOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <nav className="navbar" style={{ display:'flex', alignItems:'center', padding:'0 24px', gap:'12px' }} ref={ref}>
      {/* Logo */}
      <div style={{ display:'flex', alignItems:'center', gap:'10px', flex:'0 0 auto' }}>
        <div style={{
          width:32, height:32, borderRadius:8,
          background:'linear-gradient(135deg, #3B82F6, #8B5CF6)',
          display:'flex', alignItems:'center', justifyContent:'center',
          boxShadow:'0 4px 12px rgba(59,130,246,0.3)',
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L4 6v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V6l-8-4z" fill="white" fillOpacity="0.9"/>
          </svg>
        </div>
        <span style={{ fontWeight:700, fontSize:'0.95rem', color:'var(--text-primary)', letterSpacing:'-0.01em' }}>
          SecureSense
        </span>
      </div>

      {/* Spacer */}
      <div style={{ flex:1 }} />

      {/* Connection Status */}
      <div style={{
        display:'flex', alignItems:'center', gap:6,
        padding:'5px 10px', borderRadius:8,
        background: connected ? 'var(--success-dim)' : 'var(--danger-dim)',
        border:`1px solid ${connected ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
      }}>
        <div className={`status-dot ${connected ? 'dot-success' : 'dot-danger'}`} />
        <span style={{ fontSize:'0.75rem', fontWeight:600, color: connected ? 'var(--success)' : 'var(--danger)' }}>
          {connected ? 'Live' : 'Offline'}
        </span>
        {connected ? <Wifi size={12} color="var(--success)" /> : <WifiOff size={12} color="var(--danger)" />}
      </div>

      {/* RTC Time */}
      <div style={{
        padding:'5px 12px', borderRadius:8,
        background:'var(--bg-elevated)',
        border:'1px solid var(--border)',
        display:'flex', flexDirection:'column', alignItems:'flex-end',
      }}>
        <span style={{ fontFamily:'JetBrains Mono,monospace', fontSize:'0.85rem', fontWeight:600, color:'var(--text-primary)', letterSpacing:'0.02em' }}>
          {state.currentTime}
        </span>
        <span style={{ fontSize:'0.65rem', color:'var(--text-muted)', fontFamily:'JetBrains Mono,monospace' }}>
          {state.currentDate}
        </span>
      </div>

      {/* Theme toggle */}
      <button
        id="theme-toggle"
        onClick={toggleTheme}
        style={{
          width:34, height:34, borderRadius:8, border:'1px solid var(--border)',
          background:'var(--bg-elevated)', cursor:'pointer',
          display:'flex', alignItems:'center', justifyContent:'center',
          color:'var(--text-secondary)', transition:'all 0.15s',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor='var(--border-hover)'; e.currentTarget.style.color='var(--text-primary)'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text-secondary)'; }}
      >
        {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
      </button>

      {/* Notifications */}
      <div style={{ position:'relative' }}>
        <button
          id="notif-btn"
          onClick={() => { setNotifOpen(o=>!o); setProfileOpen(false); }}
          style={{
            width:34, height:34, borderRadius:8, border:'1px solid var(--border)',
            background: alerts.length > 0 ? 'var(--danger-dim)' : 'var(--bg-elevated)',
            cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
            color: alerts.length > 0 ? 'var(--danger)' : 'var(--text-secondary)',
            position:'relative', transition:'all 0.15s',
          }}
        >
          <Bell size={15} />
          {alerts.length > 0 && (
            <span style={{
              position:'absolute', top:-4, right:-4,
              width:16, height:16, borderRadius:'50%',
              background:'var(--danger)', fontSize:'9px', fontWeight:700,
              color:'#fff', display:'flex', alignItems:'center', justifyContent:'center',
              border:'2px solid var(--bg-base)',
            }}>{alerts.length}</span>
          )}
        </button>

        <AnimatePresence>
          {notifOpen && (
            <motion.div
              initial={{ opacity:0, y:-8, scale:0.95 }}
              animate={{ opacity:1, y:0, scale:1 }}
              exit={{ opacity:0, y:-8, scale:0.95 }}
              transition={{ duration:0.15 }}
              style={{
                position:'absolute', top:'calc(100% + 8px)', right:0,
                width:300, background:'var(--bg-elevated)',
                border:'1px solid var(--border)', borderRadius:12,
                boxShadow:'var(--shadow-lg)', zIndex:200, overflow:'hidden',
              }}
            >
              <div style={{ padding:'12px 16px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <span style={{ fontSize:'0.8rem', fontWeight:600, color:'var(--text-primary)' }}>Recent Alerts</span>
                <span style={{ fontSize:'0.7rem', color:'var(--text-muted)' }}>{alerts.length} new</span>
              </div>
              <div style={{ maxHeight:280, overflowY:'auto' }}>
                {alerts.length === 0 ? (
                  <div style={{ padding:24, textAlign:'center', color:'var(--text-muted)', fontSize:'0.8rem' }}>No active alerts</div>
                ) : alerts.map(a => (
                  <div key={a.id} style={{ padding:'10px 16px', borderBottom:'1px solid var(--border)', display:'flex', gap:10 }}>
                    <div style={{ width:6, height:6, borderRadius:'50%', background:'var(--danger)', marginTop:5, flexShrink:0 }} />
                    <div>
                      <p style={{ fontSize:'0.8rem', color:'var(--text-primary)', fontWeight:500 }}>{a.type}</p>
                      <p style={{ fontSize:'0.7rem', color:'var(--text-muted)', fontFamily:'JetBrains Mono,monospace' }}>{a.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Profile menu */}
      <div style={{ position:'relative' }}>
        <button
          id="profile-btn"
          onClick={() => { setProfileOpen(o=>!o); setNotifOpen(false); }}
          style={{
            display:'flex', alignItems:'center', gap:8,
            padding:'5px 10px', borderRadius:8,
            background:'var(--bg-elevated)', border:'1px solid var(--border)',
            cursor:'pointer', transition:'all 0.15s',
          }}
          onMouseEnter={e=>e.currentTarget.style.borderColor='var(--border-hover)'}
          onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border)'}
        >
          <div style={{
            width:24, height:24, borderRadius:'50%',
            background:'linear-gradient(135deg,#3B82F6,#8B5CF6)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:'0.65rem', fontWeight:700, color:'#fff',
          }}>
            {role?.[0] || 'A'}
          </div>
          <span style={{ fontSize:'0.8rem', fontWeight:500, color:'var(--text-primary)' }}>{role}</span>
          <ChevronDown size={12} color="var(--text-muted)" />
        </button>

        <AnimatePresence>
          {profileOpen && (
            <motion.div
              initial={{ opacity:0, y:-8, scale:0.95 }}
              animate={{ opacity:1, y:0, scale:1 }}
              exit={{ opacity:0, y:-8, scale:0.95 }}
              transition={{ duration:0.15 }}
              style={{
                position:'absolute', top:'calc(100% + 8px)', right:0,
                width:180, background:'var(--bg-elevated)',
                border:'1px solid var(--border)', borderRadius:12,
                boxShadow:'var(--shadow-lg)', zIndex:200, overflow:'hidden', padding:4,
              }}
            >
              {[
                { icon: User,     label:'Profile',  fn: null },
                { icon: Settings, label:'Settings', fn: null },
                { icon: LogOut,   label:'Log out',  fn: onLogout, color:'var(--danger)' },
              ].map(({ icon:Icon, label, fn, color }) => (
                <button key={label} onClick={fn}
                  style={{
                    display:'flex', alignItems:'center', gap:8, width:'100%',
                    padding:'8px 10px', borderRadius:8, background:'transparent',
                    border:'none', cursor: fn ? 'pointer' : 'default',
                    color: color || 'var(--text-secondary)',
                    fontSize:'0.825rem', fontWeight:500, transition:'all 0.1s',
                  }}
                  onMouseEnter={e=>{ if(fn) e.currentTarget.style.background='rgba(255,255,255,0.05)'; }}
                  onMouseLeave={e=>e.currentTarget.style.background='transparent'}
                >
                  <Icon size={14} /> {label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}
