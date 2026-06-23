import EventLogsTable from './EventLogsTable.jsx';
import { motion } from 'framer-motion';

export default function EventLogsPage() {
  return (
    <motion.div
      initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ duration:0.3 }}
      style={{ display:'flex', flexDirection:'column', gap:16 }}
    >
      <div>
        <h1 style={{ fontSize:'1.1rem', fontWeight:700, color:'var(--text-primary)' }}>Security Event Logs</h1>
        <p style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginTop:2 }}>
          Complete audit trail of all security events stored on SD Card
        </p>
      </div>
      <EventLogsTable />
    </motion.div>
  );
}
