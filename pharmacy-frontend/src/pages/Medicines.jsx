import { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import { getMedicinesWithStock, createMedicine, updateMedicine, deleteMedicine, getCategories } from '../services/api';
import { MdAdd, MdEdit, MdDelete, MdSearch, MdClose } from 'react-icons/md';
import toast from 'react-hot-toast';

export default function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', genericName: '', category: null, manufacturer: '', dosageForm: 'Tablet', strength: '', unit: 'Strip of 10', reorderLevel: 10, prescriptionRequired: false });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [medRes, catRes] = await Promise.all([getMedicinesWithStock(), getCategories()]);
      setMedicines(medRes.data);
      setCategories(catRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const filtered = medicines.filter(m =>
    m.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.genericName?.toLowerCase().includes(search.toLowerCase()) ||
    m.manufacturer?.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', genericName: '', category: null, manufacturer: '', dosageForm: 'Tablet', strength: '', unit: 'Strip of 10', reorderLevel: 10, prescriptionRequired: false });
    setShowModal(true);
  };

  const openEdit = (med) => {
    setEditing(med.id);
    setForm({ name: med.name, genericName: med.genericName || '', category: { id: med.categoryId }, manufacturer: med.manufacturer || '', dosageForm: med.dosageForm || 'Tablet', strength: med.strength || '', unit: med.unit || 'Strip of 10', reorderLevel: med.reorderLevel || 10, prescriptionRequired: med.prescriptionRequired || false });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await updateMedicine(editing, form);
        toast.success('Medicine updated');
      } else {
        await createMedicine(form);
        toast.success('Medicine added');
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Deactivate "${name}"?`)) return;
    try {
      await deleteMedicine(id);
      toast.success('Medicine deactivated');
      loadData();
    } catch (err) { toast.error('Failed to deactivate'); }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'IN_STOCK': return <span className="badge badge-success">In Stock</span>;
      case 'LOW_STOCK': return <span className="badge badge-warning">Low Stock</span>;
      case 'OUT_OF_STOCK': return <span className="badge badge-danger">Out of Stock</span>;
      default: return <span className="badge badge-info">{status}</span>;
    }
  };

  return (
    <Layout title="Medicines">
      <div className="page-header">
        <div>
          <h1 className="page-title">Medicine Catalog</h1>
          <p className="page-subtitle">{medicines.length} medicines registered</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><MdAdd /> Add Medicine</button>
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-bar" style={{ width: '320px' }}>
            <MdSearch />
            <input placeholder="Search medicines..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
      </div>

      {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Category</th>
                <th>Manufacturer</th>
                <th>Form</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? filtered.map(med => (
                <tr key={med.id}>
                  <td>
                    <strong style={{ color: 'var(--color-text-white)' }}>{med.name}</strong>
                    {med.genericName && <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{med.genericName}</span>}
                  </td>
                  <td>{med.category || '—'}</td>
                  <td>{med.manufacturer || '—'}</td>
                  <td>{med.dosageForm} {med.strength}</td>
                  <td style={{ fontWeight: 700, color: med.totalStock <= (med.reorderLevel || 10) ? 'var(--color-warning)' : 'var(--color-text-primary)' }}>{med.totalStock}</td>
                  <td>{getStatusBadge(med.status)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(med)}><MdEdit /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(med.id, med.name)}><MdDelete /></button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="7" className="empty-state">No medicines found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? 'Edit Medicine' : 'Add Medicine'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><MdClose /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Medicine Name *</label>
                    <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Generic Name</label>
                    <input className="form-input" value={form.genericName} onChange={e => setForm({...form, genericName: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-select" value={form.category?.id || ''} onChange={e => setForm({...form, category: e.target.value ? { id: parseInt(e.target.value) } : null})}>
                      <option value="">Select category</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Manufacturer</label>
                    <input className="form-input" value={form.manufacturer} onChange={e => setForm({...form, manufacturer: e.target.value})} />
                  </div>
                </div>
                <div className="form-row-3">
                  <div className="form-group">
                    <label className="form-label">Dosage Form</label>
                    <select className="form-select" value={form.dosageForm} onChange={e => setForm({...form, dosageForm: e.target.value})}>
                      <option>Tablet</option><option>Capsule</option><option>Syrup</option><option>Injection</option><option>Cream</option><option>Drops</option><option>Inhaler</option><option>Powder</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Strength</label>
                    <input className="form-input" placeholder="e.g., 500mg" value={form.strength} onChange={e => setForm({...form, strength: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Unit</label>
                    <input className="form-input" placeholder="e.g., Strip of 10" value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Reorder Level</label>
                    <input type="number" className="form-input" value={form.reorderLevel} onChange={e => setForm({...form, reorderLevel: parseInt(e.target.value) || 0})} />
                  </div>
                  <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '8px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>
                      <input type="checkbox" checked={form.prescriptionRequired} onChange={e => setForm({...form, prescriptionRequired: e.target.checked})} />
                      Prescription Required
                    </label>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Add'} Medicine</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
