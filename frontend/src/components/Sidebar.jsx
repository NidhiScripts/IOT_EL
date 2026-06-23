import { LayoutDashboard, FileText, BarChart2, Shield } from 'lucide-react';
import { useSecurity } from '../context/SecurityContext.jsx';
import { motion } from 'framer-motion';

const NAV = [
  { id:'dashboard', label:'Dashboard',  icon:LayoutDashboard },
  { id:'logs',      label:'Event Logs', icon:FileText        },
  { id:'reports',   label:'Reports',    icon:BarChart2       },
];

export default function Sidebar() {
  const { activeSection, setActiveSection, state } = useSecurity();

  return (
    <aside className="sidebar">
      {/* Logo + version */}
      <div style={{ padding:'4px 4px 16px', borderBottom:'1px solid var(--border)', marginBottom:8 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <div style={{
            width:28, height:28, borderRadius:6,
            background:'linear-gradient(135deg,#3B82F6,#8B5CF6)',
            display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
          }}>
            <Shield size={14} color="white" />
          </div>
          <div className="nav-label">
            <div style={{ fontSize:'0.775rem', fontWeight:700, color:'var(--text-primary)' }}>SecureSense</div>
            <div style={{ fontSize:'0.65rem', color:'var(--text-muted)' }}>v2.0</div>
          </div>
        </div>
      </div>

      {/* System status pill */}
      <div style={{ padding:'8px 4px', marginBottom:8 }} className="nav-label">
        <div style={{
          padding:'7px 10px', borderRadius:8,
          background: state.systemStatus === 'LOCKED' ? 'var(--success-dim)' : 'var(--warning-dim)',
          border:`1px solid ${state.systemStatus === 'LOCKED' ? 'rgba(34,197,94,0.2)' : 'rgba(245,158,11,0.2)'}`,
          display:'flex', alignItems:'center', gap:6,
        }}>
          <div className={`status-dot ${state.systemStatus === 'LOCKED' ? 'dot-success' : 'dot-warning'}`} />
          <span style={{
            fontSize:'0.7rem', fontWeight:700,
            color: state.systemStatus === 'LOCKED' ? 'var(--success)' : 'var(--warning)',
            letterSpacing:'0.05em',
          }}>
            {state.systemStatus}
          </span>
        </div>
      </div>

      {/* Nav links */}
      <nav style={{ flex:1, display:'flex', flexDirection:'column', gap:2 }}>
        {NAV.map(({ id, label, icon:Icon }) => (
          <button
            key={id}
            onClick={() => setActiveSection(id)}
            className={`nav-item ${activeSection === id ? 'active' : ''}`}
          >
            <Icon size={16} style={{ flexShrink:0 }} />
            <span className="nav-label">{label}</span>
            {activeSection === id && (
              <motion.div
                layoutId="activeIndicator"
                style={{
                  marginLeft:'auto', width:4, height:16,
                  background:'var(--primary)', borderRadius:99,
                }}
              />
            )}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ borderTop:'1px solid var(--border)', paddingTop:12, marginTop:8 }} className="nav-label">
        <div style={{ fontSize:'0.7rem', color:'var(--text-muted)', padding:'0 4px' }}>
          <div style={{ fontFamily:'JetBrains Mono,monospace', marginBottom:2 }}>
            {state.demoMode ? '● DEMO MODE' : `● ${state.connectedPort || 'Serial'}`}
          </div>
          <div>IoT Security v2.0</div>
        </div>
      </div>
    </aside>
  );
}
