import { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import { getInventoryBatches } from '../services/api';
import { MdSearch, MdFilterList } from 'react-icons/md';

export default function Inventory() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try { const res = await getInventoryBatches(); setBatches(res.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const getExpiryBadge = (status) => {
    switch(status) {
      case 'EXPIRED': return <span className="badge badge-danger">Expired</span>;
      case 'EXPIRING_30': return <span className="badge badge-orange">Exp. 30d</span>;
      case 'EXPIRING_90': return <span className="badge badge-warning">Exp. 90d</span>;
      case 'GOOD': return <span className="badge badge-success">Good</span>;
      default: return <span className="badge badge-info">{status}</span>;
    }
  };

  const filtered = batches
    .filter(b => b.medicineName?.toLowerCase().includes(search.toLowerCase()) || b.batchNumber?.toLowerCase().includes(search.toLowerCase()))
    .filter(b => {
      if (filter === 'ALL') return true;
      return b.expiryStatus === filter;
    });

  const counts = {
    ALL: batches.length,
    EXPIRED: batches.filter(b => b.expiryStatus === 'EXPIRED').length,
    EXPIRING_30: batches.filter(b => b.expiryStatus === 'EXPIRING_30').length,
    EXPIRING_90: batches.filter(b => b.expiryStatus === 'EXPIRING_90').length,
    GOOD: batches.filter(b => b.expiryStatus === 'GOOD').length,
  };

  return (
    <Layout title="Inventory">
      <div className="page-header">
        <div><h1 className="page-title">Batch Inventory</h1><p className="page-subtitle">{batches.length} active batches</p></div>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
        {[
          { key: 'ALL', label: 'All', color: 'var(--color-info)' },
          { key: 'EXPIRED', label: 'Expired', color: 'var(--color-danger)' },
          { key: 'EXPIRING_30', label: 'Exp. 30 Days', color: 'var(--color-expiring-30)' },
          { key: 'EXPIRING_90', label: 'Exp. 90 Days', color: 'var(--color-warning)' },
          { key: 'GOOD', label: 'Good', color: 'var(--color-success)' },
        ].map(tab => (
          <button key={tab.key}
            className={`btn btn-sm ${filter === tab.key ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(tab.key)}
            style={filter === tab.key ? { background: tab.color, borderColor: tab.color } : {}}>
            {tab.label} ({counts[tab.key]})
          </button>
        ))}
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-bar" style={{ width: '320px' }}><MdSearch /><input placeholder="Search by medicine or batch..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        </div>
      </div>

      {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : (
        <div className="data-table-container">
          <table className="data-table">
            <thead><tr><th>Medicine</th><th>Batch #</th><th>Supplier</th><th>Mfg Date</th><th>Expiry Date</th><th>Purchase ₹</th><th>Selling ₹</th><th>Stock</th><th>Status</th></tr></thead>
            <tbody>
              {filtered.map((b, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600, color: 'var(--color-text-white)' }}>{b.medicineName}</td>
                  <td><span className="badge badge-info">{b.batchNumber}</span></td>
                  <td>{b.supplierName || '—'}</td>
                  <td style={{ fontSize: '0.8rem' }}>{b.mfgDate || '—'}</td>
                  <td style={{ fontSize: '0.8rem' }}>{b.expiryDate}</td>
                  <td>₹{b.purchasePrice}</td>
                  <td>₹{b.sellingPrice}</td>
                  <td style={{ fontWeight: 700 }}>{b.availableQuantity} / {b.quantity}</td>
                  <td>{getExpiryBadge(b.expiryStatus)}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan="9" className="empty-state">No batches match filter</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
