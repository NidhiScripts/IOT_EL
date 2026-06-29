import { useState } from 'react';
import { useSecurity } from '../context/SecurityContext.jsx';
import { Camera, ShieldAlert, Users, CheckCircle, XCircle, Clock, Image, AlertOctagon, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const THREAT_COLORS = {
  'LOW':      { color: 'var(--success)', bg: 'var(--success-dim)', border: 'rgba(34,197,94,0.2)' },
  'MEDIUM':   { color: 'var(--primary)', bg: 'var(--primary-dim)', border: 'rgba(59,130,246,0.2)' },
  'HIGH':     { color: 'var(--warning)', bg: 'var(--warning-dim)', border: 'rgba(245,158,11,0.2)' },
  'CRITICAL': { color: 'var(--danger)',  bg: 'var(--danger-dim)',  border: 'rgba(239,68,68,0.2)', pulse: true },
};

export default function AiSecurityPanel() {
  const { state, decisionLog } = useSecurity();
  const [selectedImage, setSelectedImage] = useState(null);
  const [isTriggering, setIsTriggering] = useState(false);

  // Filter decision logs to find events with images for the gallery
  const galleryImages = decisionLog
    .filter(log => log.image_path)
    .slice(0, 6);

  const handleTestTrigger = async () => {
    try {
      setIsTriggering(true);
      const res = await fetch('http://localhost:5001/api/test-trigger', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        console.log("Manual intrusion test triggered successfully");
      }
    } catch (err) {
      console.error("Error triggering test intrusion:", err);
    } finally {
      setTimeout(() => setIsTriggering(false), 2000);
    }
  };

  const activeThreat = THREAT_COLORS[state.threatLevel] || THREAT_COLORS['LOW'];
  const imageSrc = state.lastImagePath 
    ? (state.lastImagePath.startsWith('http') ? state.lastImagePath : `http://localhost:3001/${state.lastImagePath}`)
    : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      
      {/* Upper Grid - Camera Feed + AI Panel */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 16 }}>
        
        {/* Live Camera Widget */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="card"
          style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--primary-dim)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Camera size={15} color="var(--primary)" />
              </div>
              <div>
                <p className="section-title">Live Security Camera</p>
                <p className="section-subtitle">Webcam video stream & overlay</p>
              </div>
            </div>

            <button
              onClick={handleTestTrigger}
              disabled={isTriggering}
              className="btn btn-ghost"
              style={{
                fontSize: '0.75rem',
                padding: '6px 12px',
                color: isTriggering ? 'var(--text-muted)' : 'var(--danger)',
                border: `1px solid ${isTriggering ? 'var(--border)' : 'rgba(239,68,68,0.2)'}`,
                background: isTriggering ? 'var(--bg-elevated)' : 'var(--danger-dim)',
              }}
            >
              {isTriggering ? 'Analyzing...' : '📷 Test Capture'}
            </button>
          </div>

          {/* Camera Frame Screen */}
          <div
            style={{
              background: '#070D19',
              borderRadius: 12,
              border: `1px solid ${state.alarmStatus && state.systemStatus === 'LOCKED' ? 'var(--danger)' : 'var(--border)'}`,
              aspectRatio: '16/9',
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: state.alarmStatus && state.systemStatus === 'LOCKED' ? '0 0 15px rgba(239,68,68,0.15)' : 'none',
              transition: 'all 0.3s',
            }}
          >
            {imageSrc ? (
              <img
                src={`${imageSrc}?t=${Date.now()}`} // cache-buster
                alt="Live Camera feed"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 50, height: 50, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                  <Camera size={20} color="var(--text-muted)" />
                </div>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  WEBCAM STANDBY
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', maxWidth: 220 }}>
                  Camera activates automatically when PIR motion sensor triggers under Armed status.
                </div>
              </div>
            )}

            {/* Simulated Scanning Grid Overlay */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: 'linear-gradient(rgba(18, 150, 250, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(18, 150, 250, 0.05) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
                pointerEvents: 'none',
              }}
            />

            {/* LED Status Overlay */}
            <div
              style={{
                position: 'absolute',
                top: 12,
                left: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 8px',
                borderRadius: 6,
                background: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(4px)',
                fontSize: '0.65rem',
                fontWeight: 700,
                color: '#fff',
              }}
            >
              <div 
                className="status-dot dot-success" 
                style={{ 
                  width: 6, 
                  height: 6, 
                  background: state.motionDetected ? 'var(--danger)' : 'var(--success)',
                  animation: state.motionDetected ? 'ping 1s ease-in-out infinite' : 'none'
                }} 
              />
              CAM ACTIVE
            </div>

            {/* Watermark Alert Overlay if alarm triggered */}
            {state.alarmStatus && state.systemStatus === 'LOCKED' && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 12,
                  right: 12,
                  padding: '4px 10px',
                  borderRadius: 6,
                  background: 'var(--danger-dim)',
                  border: '1px solid var(--danger)',
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  color: 'var(--danger)',
                  letterSpacing: '0.05em',
                  animation: 'pulse 1.5s infinite',
                }}
              >
                ⚠️ SECURITY BREACH
              </div>
            )}
          </div>
        </motion.div>

        {/* AI Detection Result Widget */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="card"
          style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--purple-dim)', border: '1px solid rgba(139,92,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldAlert size={15} color="var(--purple)" />
            </div>
            <div>
              <p className="section-title">AI Threat Diagnostics</p>
              <p className="section-subtitle">Real-time neural network parser</p>
            </div>
          </div>

          {/* Diagnostics list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1, justifyContent: 'center' }}>
            
            {/* Threat level gauge */}
            <div style={{ padding: '14px 18px', borderRadius: 12, background: activeThreat.bg, border: `1px solid ${activeThreat.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>Threat Severity</span>
                <p style={{ fontSize: '1.2rem', fontWeight: 800, color: activeThreat.color, letterSpacing: '-0.02em', marginTop: 2 }}>
                  {state.threatLevel}
                </p>
              </div>
              <div 
                style={{ 
                  width: 14, 
                  height: 14, 
                  borderRadius: '50%', 
                  background: activeThreat.color,
                  animation: activeThreat.pulse ? 'ping 1s infinite' : 'none'
                }} 
              />
            </div>

            {/* AI Decision Indicator */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              
              <div style={{ padding: 12, background: 'var(--bg-elevated)', borderRadius: 10, border: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>AI Classification</span>
                <p style={{ fontSize: '0.85rem', fontWeight: 700, color: state.personCount > 0 ? 'var(--danger)' : state.motionDetected ? 'var(--warning)' : 'var(--text-secondary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                  {state.personCount > 0 ? (
                    <>
                      <AlertOctagon size={14} color="var(--danger)" /> Human Detected
                    </>
                  ) : state.motionDetected ? (
                    <>
                      <HelpCircle size={14} color="var(--warning)" /> False Alarm
                    </>
                  ) : (
                    'Standby'
                  )}
                </p>
              </div>

              <div style={{ padding: 12, background: 'var(--bg-elevated)', borderRadius: 10, border: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Person Count</span>
                <p style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'JetBrains Mono, monospace' }}>
                  <Users size={14} color="var(--primary)" /> {state.personCount}
                </p>
              </div>
              
            </div>

            {/* Confidence progress */}
            <div style={{ padding: 14, background: 'var(--bg-elevated)', borderRadius: 10, border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Detection Confidence</span>
                <span style={{ fontSize: '0.75rem', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: 'var(--primary)' }}>
                  {state.confidence}%
                </span>
              </div>
              <div className="progress-track" style={{ height: 5 }}>
                <div 
                  className="progress-fill" 
                  style={{ 
                    width: `${state.confidence}%`,
                    background: state.personCount > 0 ? 'var(--danger)' : 'var(--primary)'
                  }} 
                />
              </div>
            </div>

            {/* Quick stats details */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', background: 'rgba(255,255,255,0.02)', borderRadius: 6 }}>
                <span style={{ color: 'var(--text-muted)' }}>Latest Alert:</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'JetBrains Mono, monospace' }}>{state.lastAlertTime}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', background: 'rgba(255,255,255,0.02)', borderRadius: 6 }}>
                <span style={{ color: 'var(--text-muted)' }}>Wrong Passwords:</span>
                <span style={{ fontWeight: 600, color: state.wrongAttempts > 0 ? 'var(--danger)' : 'var(--text-primary)' }}>{state.wrongAttempts}</span>
              </div>
            </div>

          </div>
        </motion.div>
      </div>

      {/* Row 2: Intrusion statistics counts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16 }}>
        {[
          { label: 'Humans Confirmed', value: state.humanDetectionCount, color: 'var(--danger)', bg: 'var(--danger-dim)', border: 'rgba(239,68,68,0.2)', icon: AlertOctagon },
          { label: 'False Alarms', value: state.falseAlarmCount, color: 'var(--warning)', bg: 'var(--warning-dim)', border: 'rgba(245,158,11,0.2)', icon: HelpCircle },
          { label: 'Login Successes', value: state.correctLogins, color: 'var(--success)', bg: 'var(--success-dim)', border: 'rgba(34,197,94,0.2)', icon: CheckCircle },
          { label: 'Access Blocked', value: state.wrongAttempts, color: 'var(--purple)', bg: 'var(--purple-dim)', border: 'rgba(139,92,246,0.2)', icon: XCircle },
        ].map(({ label, value, color, bg, border, icon: Icon }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
            style={{ padding: 16, borderRadius: 12, background: bg, border: `1px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <div>
              <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>{label}</span>
              <p className="metric-value-sm" style={{ color, fontSize: '1.25rem', fontWeight: 800, marginTop: 4 }}>{value}</p>
            </div>
            <Icon size={18} color={color} style={{ opacity: 0.8 }} />
          </motion.div>
        ))}
      </div>

      {/* Recent Captured Images Gallery */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="card"
        style={{ padding: 24 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--primary-dim)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Image size={15} color="var(--primary)" />
          </div>
          <div>
            <p className="section-title">Recent Captured Events</p>
            <p className="section-subtitle">Surveillance snapshot timeline</p>
          </div>
        </div>

        {galleryImages.length === 0 ? (
          <div style={{ padding: 24, textAlign: 'center', background: 'var(--bg-elevated)', borderRadius: 10, color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            No captured snapshots recorded yet.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12 }}>
            {galleryImages.map((imgLog) => {
              const fullPath = imgLog.image_path.startsWith('http') ? imgLog.image_path : `http://localhost:3001/${imgLog.image_path}`;
              const isHuman = imgLog.human_detected === 'Yes';
              
              return (
                <div
                  key={imgLog.id}
                  onClick={() => setSelectedImage(fullPath)}
                  style={{
                    position: 'relative',
                    aspectRatio: '1',
                    borderRadius: 8,
                    overflow: 'hidden',
                    border: `1px solid ${isHuman ? 'rgba(239,68,68,0.3)' : 'var(--border)'}`,
                    cursor: 'pointer',
                    background: '#000',
                  }}
                  className="gallery-item"
                >
                  <img
                    src={fullPath}
                    alt={`Snapshot #${imgLog.id}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      background: 'rgba(0, 0, 0, 0.75)',
                      padding: '4px 6px',
                      fontSize: '0.55rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      color: 'var(--text-secondary)',
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                  >
                    <span>#{imgLog.id}</span>
                    <span style={{ color: isHuman ? 'var(--danger)' : 'var(--text-muted)' }}>
                      {imgLog.timestamp.split(' ')[1]?.slice(0, 5) || imgLog.time || ''}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* AI Decision Log Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="card"
        style={{ overflow: 'hidden' }}
      >
        <div style={{ padding: '20px 20px 0', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--purple-dim)', border: '1px solid rgba(139,92,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldAlert size={15} color="var(--purple)" />
          </div>
          <div>
            <p className="section-title">AI Decision & Inference Log</p>
            <p className="section-subtitle">Detailed neural logs stored in SQLite</p>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Timestamp</th>
                <th>Event Type</th>
                <th>Human Detected</th>
                <th>Threat Level</th>
                <th>Score</th>
                <th>Wrong PWs</th>
                <th>Alert Sent</th>
                <th>Snapshot</th>
              </tr>
            </thead>
            <tbody>
              {decisionLog.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>
                    No decisions logged in SQLite database yet.
                  </td>
                </tr>
              ) : (
                decisionLog.slice(0, 10).map((log) => {
                  const isHuman = log.human_detected === 'Yes';
                  const isWrongPw = log.event_type?.includes('Wrong');
                  const tColor = THREAT_COLORS[log.threat_level]?.color || 'var(--text-primary)';
                  const imgUrl = log.image_path ? (log.image_path.startsWith('http') ? log.image_path : `http://localhost:3001/${log.image_path}`) : null;
                  
                  return (
                    <tr key={log.id}>
                      <td style={{ color: 'var(--primary)', fontWeight: 600 }}>#{String(log.id).padStart(3, '0')}</td>
                      <td style={{ fontSize: '0.72rem', fontFamily: 'JetBrains Mono, monospace' }}>{log.timestamp || '--'}</td>
                      <td>
                        <span style={{ fontSize: '0.72rem', color: isWrongPw ? 'var(--warning)' : isHuman ? 'var(--danger)' : 'var(--text-primary)' }}>
                          {log.event_type}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${isHuman ? 'badge-danger' : 'badge-success'}`} style={{ fontSize: '0.65rem' }}>
                          {log.human_detected}
                        </span>
                      </td>
                      <td>
                        <span style={{ color: tColor, fontWeight: 700, fontSize: '0.7rem' }}>
                          {log.threat_level}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.72rem' }}>
                        {isHuman ? `${log.confidence}% (${log.person_count}P)` : '--'}
                      </td>
                      <td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.72rem', textAlign: 'center', color: log.wrong_password_count > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>
                        {log.wrong_password_count}
                      </td>
                      <td>
                        <span className={`badge ${log.alert_sent === 'Yes' ? 'badge-danger' : 'badge-success'}`} style={{ fontSize: '0.65rem' }}>
                          {log.alert_sent === 'Yes' ? 'TELEGRAM' : 'NONE'}
                        </span>
                      </td>
                      <td>
                        {imgUrl ? (
                          <button
                            onClick={() => setSelectedImage(imgUrl)}
                            className="btn btn-ghost"
                            style={{ padding: '4px 8px', fontSize: '0.65rem', color: 'var(--primary)', border: '1px solid rgba(59,130,246,0.15)' }}
                          >
                            View Image
                          </button>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>--</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Image Modal Lightbox */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(5, 8, 15, 0.9)',
              backdropFilter: 'blur(8px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              style={{
                position: 'relative',
                maxWidth: '90%',
                maxHeight: '90%',
                borderRadius: 16,
                border: '1px solid var(--border)',
                background: 'var(--bg-surface)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-lg)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={selectedImage}
                alt="Inference Preview"
                style={{ display: 'block', maxWidth: '100%', maxHeight: '80vh', objectFit: 'contain' }}
              />
              <div style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>AI Inference Capture</span>
                <button
                  onClick={() => setSelectedImage(null)}
                  className="btn btn-ghost"
                  style={{ padding: '6px 12px', fontSize: '0.75rem', borderColor: 'var(--border)' }}
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
