import { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../services/api';
import { MdAdd, MdEdit, MdDelete, MdClose } from 'react-icons/md';
import toast from 'react-hot-toast';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try { const res = await getCategories(); setCategories(res.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); setForm({ name: '', description: '' }); setShowModal(true); };
  const openEdit = (cat) => { setEditing(cat.id); setForm({ name: cat.name, description: cat.description || '' }); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) { await updateCategory(editing, form); toast.success('Category updated'); }
      else { await createCategory(form); toast.success('Category created'); }
      setShowModal(false); loadData();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try { await deleteCategory(id); toast.success('Deleted'); loadData(); }
    catch (err) { toast.error('Failed to delete'); }
  };

  return (
    <Layout title="Categories">
      <div className="page-header">
        <div><h1 className="page-title">Categories</h1><p className="page-subtitle">{categories.length} categories</p></div>
        <button className="btn btn-primary" onClick={openAdd}><MdAdd /> Add Category</button>
      </div>

      {loading ? <div className="loading-spinner"><div className="spinner"></div></div> : (
        <div className="data-table-container">
          <table className="data-table">
            <thead><tr><th>Name</th><th>Description</th><th>Actions</th></tr></thead>
            <tbody>
              {categories.map(cat => (
                <tr key={cat.id}>
                  <td style={{ fontWeight: 600, color: 'var(--color-text-white)' }}>{cat.name}</td>
                  <td>{cat.description || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(cat)}><MdEdit /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(cat.id, cat.name)}><MdDelete /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && <tr><td colSpan="3" className="empty-state">No categories</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '450px' }}>
            <div className="modal-header"><h2>{editing ? 'Edit' : 'Add'} Category</h2><button className="modal-close" onClick={() => setShowModal(false)}><MdClose /></button></div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group"><label className="form-label">Name *</label><input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
                <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
              </div>
              <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Add'}</button></div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
