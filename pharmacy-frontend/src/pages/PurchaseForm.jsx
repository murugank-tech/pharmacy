import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { getActiveMedicines, getActiveSuppliers, createPurchase } from '../services/api';
import { MdAdd, MdDelete } from 'react-icons/md';
import toast from 'react-hot-toast';

export default function PurchaseForm() {
  const [medicines, setMedicines] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [supplierId, setSupplierId] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([getActiveMedicines(), getActiveSuppliers()]).then(([medRes, supRes]) => {
      setMedicines(medRes.data);
      setSuppliers(supRes.data);
    });
  }, []);

  const addItem = () => {
    setItems([...items, { medicineId: '', batchNumber: '', mfgDate: '', expiryDate: '', quantity: 1, purchasePrice: 0, sellingPrice: 0 }]);
  };

  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.purchasePrice), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supplierId) { toast.error('Select a supplier'); return; }
    if (items.length === 0) { toast.error('Add at least one item'); return; }

    setSubmitting(true);
    try {
      await createPurchase({
        supplierId: parseInt(supplierId),
        invoiceNumber: invoiceNumber || null,
        notes,
        items: items.map(item => ({
          ...item,
          medicineId: parseInt(item.medicineId),
          quantity: parseInt(item.quantity),
          purchasePrice: parseFloat(item.purchasePrice),
          sellingPrice: parseFloat(item.sellingPrice),
        }))
      });
      toast.success('Purchase created! Stock updated.');
      navigate('/purchases');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create purchase');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout title="New Purchase">
      <div className="page-header">
        <div><h1 className="page-title">New Purchase</h1><p className="page-subtitle">Add stock from supplier</p></div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 className="card-title" style={{ marginBottom: '16px' }}>Purchase Details</h3>
          <div className="form-row-3">
            <div className="form-group">
              <label className="form-label">Supplier *</label>
              <select className="form-select" value={supplierId} onChange={e => setSupplierId(e.target.value)} required>
                <option value="">Select supplier</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name} — {s.company}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Invoice Number</label>
              <input className="form-input" placeholder="e.g., SUP-INV-001" value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <input className="form-input" placeholder="Optional notes" value={notes} onChange={e => setNotes(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Purchase Items</h3>
            <button type="button" className="btn btn-primary btn-sm" onClick={addItem}><MdAdd /> Add Item</button>
          </div>

          {items.length > 0 ? (
            <div className="data-table-container" style={{ border: 'none' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Batch #</th>
                    <th>Mfg Date</th>
                    <th>Expiry Date</th>
                    <th>Qty</th>
                    <th>Purchase ₹</th>
                    <th>Selling ₹</th>
                    <th>Amount</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, i) => (
                    <tr key={i}>
                      <td>
                        <select className="form-select" value={item.medicineId} onChange={e => updateItem(i, 'medicineId', e.target.value)} required style={{ minWidth: '160px' }}>
                          <option value="">Select</option>
                          {medicines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                      </td>
                      <td><input className="form-input" value={item.batchNumber} onChange={e => updateItem(i, 'batchNumber', e.target.value)} required style={{ width: '100px' }} /></td>
                      <td><input type="date" className="form-input" value={item.mfgDate} onChange={e => updateItem(i, 'mfgDate', e.target.value)} style={{ width: '140px' }} /></td>
                      <td><input type="date" className="form-input" value={item.expiryDate} onChange={e => updateItem(i, 'expiryDate', e.target.value)} required style={{ width: '140px' }} /></td>
                      <td><input type="number" className="form-input" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} required style={{ width: '70px' }} /></td>
                      <td><input type="number" step="0.01" className="form-input" value={item.purchasePrice} onChange={e => updateItem(i, 'purchasePrice', e.target.value)} required style={{ width: '90px' }} /></td>
                      <td><input type="number" step="0.01" className="form-input" value={item.sellingPrice} onChange={e => updateItem(i, 'sellingPrice', e.target.value)} required style={{ width: '90px' }} /></td>
                      <td style={{ fontWeight: 600 }}>₹{(item.quantity * item.purchasePrice).toFixed(2)}</td>
                      <td><button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => removeItem(i)}><MdDelete /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state"><p>No items added. Click "Add Item" to start.</p></div>
          )}

          {items.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderTop: '1px solid var(--color-border)', marginTop: '16px' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                Total: <span style={{ color: 'var(--color-accent)' }}>₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => navigate('/purchases')}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Creating...' : 'Create Purchase'}</button>
              </div>
            </div>
          )}
        </div>
      </form>
    </Layout>
  );
}
