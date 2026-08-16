import { useState } from 'react';
import Layout from '../components/layout/Layout';
import { getMedicinesWithStock, getInventoryBatches, getSales } from '../services/api';
import { MdDownload, MdAssessment } from 'react-icons/md';
import toast from 'react-hot-toast';

export default function Reports() {
  const [reportType, setReportType] = useState('stock');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadReport = async (type) => {
    setReportType(type);
    setLoading(true);
    try {
      let res;
      switch (type) {
        case 'stock': res = await getMedicinesWithStock(); break;
        case 'inventory': res = await getInventoryBatches(); break;
        case 'sales': res = await getSales(); break;
        default: res = { data: [] };
      }
      setData(res.data);
    } catch (err) { console.error(err); toast.error('Failed to load report'); }
    finally { setLoading(false); }
  };

  const reports = [
    { key: 'stock', label: 'Stock Summary', desc: 'Current stock levels for all medicines' },
    { key: 'inventory', label: 'Batch Report', desc: 'All batches with expiry status' },
    { key: 'sales', label: 'Sales Report', desc: 'Complete sales history' },
  ];

  return (
    <Layout title="Reports">
      <div className="page-header">
        <div><h1 className="page-title">Reports</h1><p className="page-subtitle">Generate business reports</p></div>
      </div>

      {/* Report selector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {reports.map(r => (
          <div key={r.key} className="card" onClick={() => loadReport(r.key)} style={{ cursor: 'pointer', borderColor: reportType === r.key ? 'var(--color-accent)' : undefined }}>
            <MdAssessment size={24} color={reportType === r.key ? 'var(--color-accent)' : 'var(--color-text-muted)'} />
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-white)', marginTop: '8px' }}>{r.label}</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>{r.desc}</p>
          </div>
        ))}
      </div>

      {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : (
        data.length > 0 && (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  {reportType === 'stock' && <><th>Medicine</th><th>Category</th><th>Manufacturer</th><th>Stock</th><th>Status</th></>}
                  {reportType === 'inventory' && <><th>Medicine</th><th>Batch</th><th>Supplier</th><th>Expiry</th><th>Stock</th><th>Price</th><th>Status</th></>}
                  {reportType === 'sales' && <><th>Invoice</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th></>}
                </tr>
              </thead>
              <tbody>
                {reportType === 'stock' && data.map((m, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{m.name}</td>
                    <td>{m.category || '—'}</td>
                    <td>{m.manufacturer || '—'}</td>
                    <td style={{ fontWeight: 700 }}>{m.totalStock}</td>
                    <td><span className={`badge ${m.status === 'IN_STOCK' ? 'badge-success' : m.status === 'LOW_STOCK' ? 'badge-warning' : 'badge-danger'}`}>{m.status?.replace('_', ' ')}</span></td>
                  </tr>
                ))}
                {reportType === 'inventory' && data.map((b, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{b.medicineName}</td>
                    <td><span className="badge badge-info">{b.batchNumber}</span></td>
                    <td>{b.supplierName || '—'}</td>
                    <td>{b.expiryDate}</td>
                    <td style={{ fontWeight: 700 }}>{b.availableQuantity}</td>
                    <td>₹{b.sellingPrice}</td>
                    <td><span className={`badge ${b.expiryStatus === 'GOOD' ? 'badge-success' : b.expiryStatus === 'EXPIRED' ? 'badge-danger' : 'badge-warning'}`}>{b.expiryStatus}</span></td>
                  </tr>
                ))}
                {reportType === 'sales' && data.map((s, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600, color: 'var(--color-accent)' }}>{s.invoiceNumber}</td>
                    <td>{s.customerName || 'Walk-in'}</td>
                    <td style={{ fontSize: '0.8rem' }}>{new Date(s.saleDate).toLocaleString('en-IN')}</td>
                    <td style={{ fontWeight: 700 }}>₹{s.totalAmount?.toLocaleString('en-IN')}</td>
                    <td><span className="badge badge-info">{s.paymentMethod}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </Layout>
  );
}
