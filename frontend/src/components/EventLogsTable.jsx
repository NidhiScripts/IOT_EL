import { useState, useMemo } from 'react';
import { useSecurity } from '../context/SecurityContext.jsx';
import { FileText, Search, Download, ChevronUp, ChevronDown, ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from 'lucide-react';
import { exportToCSV, exportToPDF } from '../utils/exportHelpers.js';
import { motion } from 'framer-motion';

const TYPE_BADGE = {
  'Motion Detected':             'badge-primary',
  'Motion Detected / Intrusion': 'badge-danger',
  'Wrong Password':              'badge-warning',
  'Correct Password':            'badge-success',
  'System Armed':                'badge-success',
  'System Disarmed':             'badge-warning',
};

const PAGE_SIZE = 10;

export default function EventLogsTable({ compact, limit }) {
  const { events } = useSecurity();
  const [search, setSearch]     = useState('');
  const [sortKey, setSortKey]   = useState('id');
  const [sortDir, setSortDir]   = useState('desc');
  const [typeFilter, setType]   = useState('All');
  const [page, setPage]         = useState(1);

  const types = useMemo(() => ['All', ...new Set(events.map(e => e.type))], [events]);

  const filtered = useMemo(() => {
    let list = [...events];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(e =>
        e.type?.toLowerCase().includes(q) ||
        e.date?.includes(q) || e.time?.includes(q) || e.id?.includes(q)
      );
    }
    if (typeFilter !== 'All') list = list.filter(e => e.type === typeFilter);
    list.sort((a, b) => {
      const va = a[sortKey] || '', vb = b[sortKey] || '';
      return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
    });
    return list;
  }, [events, search, typeFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage   = Math.min(page, totalPages);
  const paginated  = compact ? filtered.slice(0, limit || 8) : filtered.slice((safePage-1)*PAGE_SIZE, safePage*PAGE_SIZE);

  const sort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
    setPage(1);
  };
  const SortIcon = ({ k }) => sortKey === k
    ? (sortDir === 'asc' ? <ChevronUp size={11} /> : <ChevronDown size={11} />)
    : null;

  return (
    <motion.div
      initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay: compact ? 0 : 0.1, duration:0.4 }}
      className="card" style={{ overflow:'hidden' }}
    >
      {/* Header */}
      <div style={{ padding:'20px 20px 0', display:'flex', flexWrap:'wrap', gap:10, alignItems:'center', marginBottom:16 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, flex:'1 1 auto' }}>
          <div style={{ width:34, height:34, borderRadius:8, background:'var(--primary-dim)', border:'1px solid rgba(59,130,246,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <FileText size={15} color="var(--primary)" />
          </div>
          <div>
            <p className="section-title">{compact ? 'Recent Events' : 'Security Event Logs'}</p>
            <p className="section-subtitle">{filtered.length} events</p>
          </div>
        </div>

        {!compact && (
          <>
            {/* Search */}
            <div style={{ position:'relative' }}>
              <Search size={13} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
              <input
                className="input-field"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search events…"
                style={{ paddingLeft:30, width:180 }}
              />
            </div>

            {/* Type filter */}
            <select
              className="input-field"
              value={typeFilter}
              onChange={e => { setType(e.target.value); setPage(1); }}
              style={{ width:160, cursor:'pointer' }}
            >
              {types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </>
        )}

        {/* Export buttons */}
        <button id="export-csv" className="btn btn-ghost" onClick={() => exportToCSV(filtered)}>
          <Download size={12} /> CSV
        </button>
        <button id="export-pdf" className="btn btn-ghost" onClick={() => exportToPDF(filtered)}>
          <Download size={12} /> PDF
        </button>
      </div>

      {/* Table */}
      <div style={{ overflowX:'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              {[
                { key:'id',   label:'Event ID' },
                { key:'date', label:'Date'      },
                { key:'time', label:'Time'      },
                { key:'type', label:'Event Type'},
              ].map(({ key, label }) => (
                <th key={key} onClick={() => !compact && sort(key)} style={{ cursor: compact ? 'default' : 'pointer' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4 }}>
                    {label} <SortIcon k={key} />
                  </div>
                </th>
              ))}
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign:'center', padding:40, color:'var(--text-muted)' }}>No events found</td></tr>
            ) : paginated.map(ev => {
              const badgeCls = TYPE_BADGE[ev.type] || 'badge-primary';
              const isIntrusion = ev.type?.includes('Intrusion') || ev.type?.includes('Detected');
              return (
                <tr key={ev.id}>
                  <td style={{ color:'var(--primary)', fontWeight:600 }}>#{ev.id}</td>
                  <td>{ev.date}</td>
                  <td>{ev.time}</td>
                  <td>
                    <span className={`badge ${badgeCls}`} style={{ fontSize:'0.68rem' }}>{ev.type}</span>
                  </td>
                  <td>
                    <span className={`badge ${isIntrusion ? 'badge-danger' : 'badge-success'}`} style={{ fontSize:'0.65rem' }}>
                      {isIntrusion ? 'Alert' : 'OK'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination (non-compact) */}
      {!compact && (
        <div style={{ padding:'12px 20px', borderTop:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between', gap:8 }}>
          <span style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>
            Page {safePage} of {totalPages} · {filtered.length} rows
          </span>
          <div style={{ display:'flex', gap:4 }}>
            {[
              { icon:ChevronsLeft,  fn:() => setPage(1),          disabled: safePage === 1 },
              { icon:ChevronLeft,   fn:() => setPage(p => Math.max(1,p-1)), disabled: safePage === 1 },
              { icon:ChevronRight,  fn:() => setPage(p => Math.min(totalPages,p+1)), disabled: safePage === totalPages },
              { icon:ChevronsRight, fn:() => setPage(totalPages), disabled: safePage === totalPages },
            ].map(({ icon:Icon, fn, disabled }, i) => (
              <button key={i} className="page-btn" onClick={fn} disabled={disabled}>
                <Icon size={12} />
              </button>
            ))}
          </div>
        </div>
      )}

      {compact && events.length > (limit || 8) && (
        <div style={{ padding:'10px 20px', borderTop:'1px solid var(--border)', textAlign:'center' }}>
          <span style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>{events.length - (limit||8)} more events in Event Logs</span>
        </div>
      )}
    </motion.div>
  );
}
