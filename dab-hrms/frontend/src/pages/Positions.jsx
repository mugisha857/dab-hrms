import React, { useState, useEffect, useCallback } from 'react';
import { positionAPI } from '../services/api';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import SearchBar from '../components/common/SearchBar';

export default function Positions() {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null, name: '' });
  const [form, setForm] = useState({ name: '', qualifications: '' });
  const [editId, setEditId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchPositions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await positionAPI.getAll(search ? { search } : {});
      setPositions(res.data);
    } catch { /* ignore */ }
    setLoading(false);
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchPositions, 300);
    return () => clearTimeout(t);
  }, [fetchPositions]);

  const openCreate = () => { setForm({ name: '', qualifications: '' }); setEditId(null); setFormError(''); setModalOpen(true); };
  const openEdit = (p) => { setForm({ name: p.name, qualifications: p.qualifications }); setEditId(p._id); setFormError(''); setModalOpen(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.qualifications.trim()) { setFormError('All fields are required'); return; }
    setSaving(true); setFormError('');
    try {
      if (editId) await positionAPI.update(editId, form);
      else await positionAPI.create(form);
      setModalOpen(false);
      fetchPositions();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await positionAPI.delete(deleteDialog.id);
      setDeleteDialog({ open: false, id: null, name: '' });
      fetchPositions();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Positions</h2>
          <p className="text-sm text-gray-500">{positions.length} position{positions.length !== 1 ? 's' : ''} found</p>
        </div>
        <div className="flex items-center gap-3">
          <SearchBar value={search} onChange={setSearch} placeholder="Search positions..." />
          <button onClick={openCreate} className="btn-primary flex-shrink-0">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Add Position
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="table-header">#</th>
              <th className="table-header">Position Name</th>
              <th className="table-header">Required Qualifications</th>
              <th className="table-header text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={4} className="text-center py-12"><div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" /></td></tr>
            ) : positions.length === 0 ? (
              <tr><td colSpan={4} className="text-center py-12 text-gray-400">No positions found</td></tr>
            ) : positions.map((p, i) => (
              <tr key={p._id} className="hover:bg-gray-50/80 transition-colors">
                <td className="table-cell text-gray-400 w-12">{i + 1}</td>
                <td className="table-cell font-medium text-gray-900">{p.name}</td>
                <td className="table-cell text-gray-500 max-w-xs">
                  <span className="line-clamp-2">{p.qualifications}</span>
                </td>
                <td className="table-cell text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => openEdit(p)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={() => setDeleteDialog({ open: true, id: p._id, name: p.name })} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Position' : 'Add Position'} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{formError}</div>}
          <div>
            <label className="label">Position Name *</label>
            <input className="input" type="text" placeholder="e.g. Sales Manager" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
          </div>
          <div>
            <label className="label">Required Qualifications *</label>
            <textarea className="input resize-none" rows={3} placeholder="Describe the required qualifications..."
              value={form.qualifications} onChange={(e) => setForm({ ...form, qualifications: e.target.value })} />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editId ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, id: null, name: '' })}
        onConfirm={handleDelete}
        title="Delete Position"
        message={`Are you sure you want to delete "${deleteDialog.name}"?`}
        loading={deleting}
      />
    </div>
  );
}
