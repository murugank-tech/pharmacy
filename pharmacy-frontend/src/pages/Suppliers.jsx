import { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier } from '../services/api';
import { MdAdd, MdEdit, MdDelete, MdSearch, MdClose, MdPhone, MdEmail } from 'react-icons/md';
import toast from 'react-hot-toast';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', company: '', phone: '', email: '', address: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try { const res = await getSuppliers(); setSuppliers(res.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const filtered = suppliers.filter(s => s.name?.toLowerCase().includes(search.toLowerCase()) || s.company?.toLowerCase().includes(search.toLowerCase()));

  const openAdd = () => { setEditing(null); setForm({ name: '', company: '', phone: '', email: '', address: '' }); setShowModal(true); };
  const openEdit = (s) => { setEditing(s.id); setForm({ name: s.name, company: s.company || '', phone: s.phone || '', email: s.email || '', address: s.address || '' }); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) { await updateSupplier(editing, form); toast.success('Supplier updated'); }
      else { await createSupplier(form); toast.success('Supplier added'); }
      setShowModal(false); loadData();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Deactivate "${name}"?`)) return;
    try { await deleteSupplier(id); toast.success('Supplier deactivated'); loadData(); }
    catch (err) { toast.error('Failed'); }
  };

  return (
    <Layout title="Suppliers">
      <div className="page-header">
        <div><h1 className="page-title">Suppliers</h1><p className="page-subtitle">{suppliers.length} suppliers</p></div>
        <button className="btn btn-primary" onClick={openAdd}><MdAdd /> Add Supplier</button>
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-bar" style={{ width: '320px' }}><MdSearch /><input placeholder="Search suppliers..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        </div>
      </div>

      {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : (
        <div className="data-table-container">
          <table className="data-table">
            <thead><tr><th>Supplier</th><th>Company</th><th>Contact</th><th>Address</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600, color: 'var(--color-text-white)' }}>{s.name}</td>
                  <td>{s.company || '—'}</td>
                  <td>
                    {s.phone && <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}><MdPhone size={12} /> {s.phone}</span>}
                    {s.email && <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}><MdEmail size={12} /> {s.email}</span>}
                  </td>
                  <td style={{ fontSize: '0.8rem', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.address || '—'}</td>
                  <td>{s.active ? <span className="badge badge-success">Active</span> : <span className="badge badge-danger">Inactive</span>}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}><MdEdit /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id, s.name)}><MdDelete /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan="6" className="empty-state">No suppliers found</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h2>{editing ? 'Edit' : 'Add'} Supplier</h2><button className="modal-close" onClick={() => setShowModal(false)}><MdClose /></button></div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Name *</label><input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
                  <div className="form-group"><label className="form-label">Company</label><input className="form-input" value={form.company} onChange={e => setForm({...form, company: e.target.value})} /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
                  <div className="form-group"><label className="form-label">Email</label><input type="email" className="form-input" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
                </div>
                <div className="form-group"><label className="form-label">Address</label><textarea className="form-textarea" value={form.address} onChange={e => setForm({...form, address: e.target.value})} /></div>
              </div>
              <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Add'}</button></div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
