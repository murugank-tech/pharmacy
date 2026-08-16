import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { getPurchases } from '../services/api';
import { MdAdd } from 'react-icons/md';

export default function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try { const res = await getPurchases(); setPurchases(res.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  return (
    <Layout title="Purchases">
      <div className="page-header">
        <div><h1 className="page-title">Purchase History</h1><p className="page-subtitle">{purchases.length} purchase records</p></div>
        <button className="btn btn-primary" onClick={() => navigate('/purchases/new')}><MdAdd /> New Purchase</button>
      </div>

      {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : (
        <div className="data-table-container">
          <table className="data-table">
            <thead><tr><th>Invoice #</th><th>Supplier</th><th>Date</th><th>Items</th><th>Total</th><th>Created By</th></tr></thead>
            <tbody>
              {purchases.map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600, color: 'var(--color-accent)' }}>{p.invoiceNumber || `PUR-${p.id}`}</td>
                  <td>{p.supplier?.name || '—'}</td>
                  <td>{p.purchaseDate}</td>
                  <td>{p.items?.length || 0} items</td>
                  <td style={{ fontWeight: 600 }}>₹{p.totalAmount?.toLocaleString('en-IN')}</td>
                  <td>{p.createdBy?.fullName || '—'}</td>
                </tr>
              ))}
              {purchases.length === 0 && <tr><td colSpan="6" className="empty-state">No purchases yet. Click "New Purchase" to add stock.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
