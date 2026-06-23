import { useState } from 'react';
import { Eye, EyeOff, Lock, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const USERS = [
  { username:'admin',    password:'admin123', role:'Admin'  },
  { username:'security', password:'sec2026',  role:'Viewer' },
];

export default function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    setTimeout(() => {
      const user = USERS.find(u => u.username === username && u.password === password);
      if (user) onLogin(user.role);
      else setError('Invalid username or password');
      setLoading(false);
    }, 700);
  };

  return (
    <div className="login-page">
      {/* Subtle bg gradients */}
      <div style={{ position:'absolute', inset:0, overflow:'hidden', pointerEvents:'none' }}>
        <div style={{ position:'absolute', top:'-20%', left:'-10%', width:'50%', height:'50%', background:'radial-gradient(ellipse, rgba(59,130,246,0.08) 0%, transparent 70%)', borderRadius:'50%' }} />
        <div style={{ position:'absolute', bottom:'-20%', right:'-10%', width:'50%', height:'50%', background:'radial-gradient(ellipse, rgba(139,92,246,0.07) 0%, transparent 70%)', borderRadius:'50%' }} />
      </div>

      <motion.div
        initial={{ opacity:0, y:24, scale:0.97 }}
        animate={{ opacity:1, y:0,  scale:1 }}
        transition={{ duration:0.5, ease:[0.22,1,0.36,1] }}
        className="login-card"
      >
        {/* Brand */}
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{
            width:52, height:52, borderRadius:14, margin:'0 auto 14px',
            background:'linear-gradient(135deg, #3B82F6, #8B5CF6)',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 8px 24px rgba(59,130,246,0.3)',
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L4 6v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V6l-8-4z" fill="white"/>
            </svg>
          </div>
          <h1 style={{ fontSize:'1.4rem', fontWeight:800, color:'var(--text-primary)', letterSpacing:'-0.02em' }}>SecureSense</h1>
          <p style={{ fontSize:'0.825rem', color:'var(--text-muted)', marginTop:4 }}>Smart Home Security Platform</p>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, marginTop:10 }}>
            <div className="status-dot dot-success" />
            <span style={{ fontSize:'0.72rem', color:'var(--success)', fontWeight:600 }}>System Online</span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <label style={{ display:'block', fontSize:'0.72rem', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:6 }}>
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="admin"
              required
              className="input-field"
              style={{ width:'100%', padding:'10px 14px' }}
            />
          </div>

          <div>
            <label style={{ display:'block', fontSize:'0.72rem', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:6 }}>
              Password
            </label>
            <div style={{ position:'relative' }}>
              <input
                id="password"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="input-field"
                style={{ width:'100%', padding:'10px 40px 10px 14px' }}
              />
              <button
                type="button"
                onClick={() => setShowPass(s=>!s)}
                style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', padding:0, display:'flex' }}
              >
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity:0, y:-6 }} animate={{ opacity:1, y:0 }}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'9px 12px', borderRadius:8, background:'var(--danger-dim)', border:'1px solid rgba(239,68,68,0.25)' }}
            >
              <AlertCircle size={13} color="var(--danger)" />
              <span style={{ fontSize:'0.775rem', color:'var(--danger)' }}>{error}</span>
            </motion.div>
          )}

          <button
            id="login-btn"
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ justifyContent:'center', padding:'11px', marginTop:4, fontSize:'0.875rem' }}
          >
            {loading ? (
              <>
                <div style={{ width:14, height:14, border:'2px solid rgba(255,255,255,0.3)', borderTop:'2px solid white', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />
                Authenticating…
              </>
            ) : (
              <>
                <Lock size={14} /> Access Dashboard
              </>
            )}
          </button>
        </form>

        {/* Hint */}
        <p style={{ textAlign:'center', fontSize:'0.7rem', color:'var(--text-muted)', marginTop:20, fontFamily:'JetBrains Mono,monospace' }}>
          admin / admin123 · security / sec2026
        </p>
      </motion.div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
