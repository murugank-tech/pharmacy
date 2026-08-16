import { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import { getSales, getSaleById } from '../services/api';
import { MdSearch, MdClose, MdReceipt } from 'react-icons/md';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try { const res = await getSales(); setSales(res.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const viewInvoice = async (id) => {
    try { const res = await getSaleById(id); setSelected(res.data); }
    catch (err) { console.error(err); }
  };

  const filtered = sales.filter(s =>
    s.invoiceNumber?.toLowerCase().includes(search.toLowerCase()) ||
    s.customerName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout title="Sales History">
      <div className="page-header">
        <div><h1 className="page-title">Sales History</h1><p className="page-subtitle">{sales.length} transactions</p></div>
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-bar" style={{ width: '320px' }}><MdSearch /><input placeholder="Search by invoice or customer..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        </div>
      </div>

      {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : (
        <div className="data-table-container">
          <table className="data-table">
            <thead><tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Items</th><th>Subtotal</th><th>Discount</th><th>Tax</th><th>Total</th><th>Payment</th><th></th></tr></thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600, color: 'var(--color-accent)' }}>{s.invoiceNumber}</td>
                  <td>{s.customerName || 'Walk-in'}</td>
                  <td style={{ fontSize: '0.8rem' }}>{new Date(s.saleDate).toLocaleString('en-IN')}</td>
                  <td>{s.items?.length || 0}</td>
                  <td>₹{s.subtotal?.toFixed(2)}</td>
                  <td>₹{s.discount?.toFixed(2)}</td>
                  <td>₹{s.tax?.toFixed(2)}</td>
                  <td style={{ fontWeight: 700, color: 'var(--color-text-white)' }}>₹{s.totalAmount?.toLocaleString('en-IN')}</td>
                  <td><span className="badge badge-info">{s.paymentMethod}</span></td>
                  <td><button className="btn btn-secondary btn-sm" onClick={() => viewInvoice(s.id)}><MdReceipt /></button></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan="10" className="empty-state">No sales found</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {/* Invoice Detail Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Invoice #{selected.invoiceNumber}</h2>
              <button className="modal-close" onClick={() => setSelected(null)}><MdClose /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                <div><span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Customer</span><p style={{ fontWeight: 600 }}>{selected.customerName || 'Walk-in'}</p></div>
                <div><span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Date</span><p style={{ fontWeight: 600 }}>{new Date(selected.saleDate).toLocaleString('en-IN')}</p></div>
                <div><span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Payment</span><p><span className="badge badge-info">{selected.paymentMethod}</span></p></div>
                <div><span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Billed By</span><p style={{ fontWeight: 600 }}>{selected.createdBy?.fullName || '—'}</p></div>
              </div>

              <div className="data-table-container" style={{ border: 'none' }}>
                <table className="data-table">
                  <thead><tr><th>Medicine</th><th>Batch</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
                  <tbody>
                    {selected.items?.map((item, i) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 600 }}>{item.medicine?.name}</td>
                        <td><span className="badge badge-info">{item.batch?.batchNumber}</span></td>
                        <td>{item.quantity}</td>
                        <td>₹{item.unitPrice?.toFixed(2)}</td>
                        <td style={{ fontWeight: 600 }}>₹{item.amount?.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--color-border)' }}>
                <div className="billing-total-row"><span>Subtotal</span><span>₹{selected.subtotal?.toFixed(2)}</span></div>
                <div className="billing-total-row"><span>Discount</span><span>-₹{selected.discount?.toFixed(2)}</span></div>
                <div className="billing-total-row"><span>Tax (GST)</span><span>₹{selected.tax?.toFixed(2)}</span></div>
                <div className="billing-total-row grand-total"><span>Total</span><span>₹{selected.totalAmount?.toLocaleString('en-IN')}</span></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
