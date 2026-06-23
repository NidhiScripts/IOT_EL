import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import { useSecurity } from '../context/SecurityContext.jsx';
import { Activity, BarChart2 } from 'lucide-react';
import { motion } from 'framer-motion';

const TT_STYLE = {
  contentStyle: {
    background:'#1A2437', border:'1px solid rgba(255,255,255,0.06)',
    borderRadius:10, color:'#E2E8F0', fontSize:12,
    fontFamily:'JetBrains Mono,monospace', boxShadow:'0 8px 24px rgba(0,0,0,0.4)',
  },
  cursor:{ stroke:'rgba(255,255,255,0.06)', strokeWidth:1 },
  labelStyle:{ color:'#94A3B8' },
};

const WEEK_DATA = [
  { day:'Mon', intrusions:2, alarms:1 },
  { day:'Tue', intrusions:1, alarms:1 },
  { day:'Wed', intrusions:4, alarms:3 },
  { day:'Thu', intrusions:0, alarms:0 },
  { day:'Fri', intrusions:3, alarms:2 },
  { day:'Sat', intrusions:5, alarms:4 },
  { day:'Sun', intrusions:8, alarms:5 },
];

const axisStyle = { tick:{ fill:'#4B5563', fontSize:11, fontFamily:'JetBrains Mono,monospace' }, axisLine:false, tickLine:false };

export default function AnalyticsCharts() {
  const { motionHistory } = useSecurity();

  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
      {/* Live Motion Area */}
      <motion.div
        initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.35, duration:0.4 }}
        className="card" style={{ padding:24 }}
      >
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
          <div style={{ width:34, height:34, borderRadius:8, background:'var(--primary-dim)', border:'1px solid rgba(59,130,246,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Activity size={15} color="var(--primary)" />
          </div>
          <div>
            <p className="section-title">Live Motion Activity</p>
            <p className="section-subtitle">Real-time PIR sensor data</p>
          </div>
          <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:6, padding:'4px 10px', borderRadius:6, background:'var(--success-dim)', border:'1px solid rgba(34,197,94,0.2)' }}>
            <div className="status-dot dot-success" style={{ width:6, height:6 }} />
            <span style={{ fontSize:'0.68rem', fontWeight:600, color:'var(--success)' }}>LIVE</span>
          </div>
        </div>

        <div style={{ height:200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={motionHistory} margin={{ top:4, right:4, left:-20, bottom:0 }}>
              <defs>
                <linearGradient id="motGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.25}/>
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="intGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#EF4444" stopOpacity={0.25}/>
                  <stop offset="100%" stopColor="#EF4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="t" {...axisStyle} />
              <YAxis {...axisStyle} domain={[0,1]} allowDecimals={false} />
              <Tooltip {...TT_STYLE} />
              <Legend wrapperStyle={{ fontSize:11, color:'#64748B', paddingTop:8 }} />
              <Area type="monotone" dataKey="motion"    stroke="#3B82F6" fill="url(#motGrad)" strokeWidth={2} name="Motion"    dot={false} isAnimationActive={false} />
              <Area type="monotone" dataKey="intrusion" stroke="#EF4444" fill="url(#intGrad)" strokeWidth={2} name="Intrusion" dot={false} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Weekly Bar */}
      <motion.div
        initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.4, duration:0.4 }}
        className="card" style={{ padding:24 }}
      >
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
          <div style={{ width:34, height:34, borderRadius:8, background:'var(--success-dim)', border:'1px solid rgba(34,197,94,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <BarChart2 size={15} color="var(--success)" />
          </div>
          <div>
            <p className="section-title">Intrusion Trend</p>
            <p className="section-subtitle">Daily intrusion history</p>
          </div>
        </div>

        <div style={{ height:200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={WEEK_DATA} barGap={4} margin={{ top:4, right:4, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="day" {...axisStyle} />
              <YAxis {...axisStyle} />
              <Tooltip {...TT_STYLE} />
              <Legend wrapperStyle={{ fontSize:11, color:'#64748B', paddingTop:8 }} />
              <Bar dataKey="intrusions" fill="#3B82F6" name="Intrusions" radius={[4,4,0,0]} maxBarSize={28} />
              <Bar dataKey="alarms"     fill="#EF4444" name="Alarms"     radius={[4,4,0,0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}
