import React, { useState, useEffect, useCallback } from 'react';
import { userAPI, employeeAPI } from '../services/api';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import SearchBar from '../components/common/SearchBar';

const defaultForm = { username: '', password: '', confirmPassword: '', role: 'user', employeeId: '' };

export default function Users() {
  const [users, setUsers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null, name: '' });
  const [form, setForm] = useState(defaultForm);
  const [editId, setEditId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [userRes, empRes] = await Promise.all([
        userAPI.getAll(search ? { search } : {}),
        employeeAPI.getAll(),
      ]);
      setUsers(userRes.data);
      setEmployees(empRes.data);
    } catch { /* ignore */ }
    setLoading(false);
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchAll, 300);
    return () => clearTimeout(t);
  }, [fetchAll]);

  const openCreate = () => { setForm(defaultForm); setEditId(null); setFormError(''); setModalOpen(true); };
  const openEdit = (u) => {
    setForm({ username: u.username, password: '', confirmPassword: '', role: u.role, employeeId: u.employee?._id || '' });
    setEditId(u._id); setFormError(''); setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username) { setFormError('Username is required'); return; }
    if (!editId && !form.password) { setFormError('Password is required'); return; }
    if (form.password && form.password.length < 6) { setFormError('Password must be at least 6 characters'); return; }
    if (form.password && form.password !== form.confirmPassword) { setFormError('Passwords do not match'); return; }
    if (!editId && !form.employeeId) { setFormError('Employee is required'); return; }

    setSaving(true); setFormError('');
    try {
      const payload = { username: form.username, role: form.role };
      if (form.password) payload.password = form.password;
      if (!editId) payload.employeeId = form.employeeId;

      if (editId) await userAPI.update(editId, payload);
      else await userAPI.create(payload);

      setModalOpen(false);
      fetchAll();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await userAPI.delete(deleteDialog.id);
      setDeleteDialog({ open: false, id: null, name: '' });
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  const f = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const availableEmployees = employees.filter((emp) =>
    !users.some((u) => u.employee?._id === emp._id) || (editId && users.find((u) => u._id === editId)?.employee?._id === emp._id)
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">User Accounts</h2>
          <p className="text-sm text-gray-500">{users.length} account{users.length !== 1 ? 's' : ''} found</p>
        </div>
        <div className="flex items-center gap-3">
          <SearchBar value={search} onChange={setSearch} placeholder="Search users..." />
          <button onClick={openCreate} className="btn-primary flex-shrink-0">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Add User
          </button>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[600px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="table-header">#</th>
              <th className="table-header">Username</th>
              <th className="table-header">Role</th>
              <th className="table-header">Linked Employee</th>
              <th className="table-header">Department</th>
              <th className="table-header">Created</th>
              <th className="table-header text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={7} className="text-center py-12"><div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" /></td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-12 text-gray-400">No users found</td></tr>
            ) : users.map((u, i) => (
              <tr key={u._id} className="hover:bg-gray-50/80 transition-colors">
                <td className="table-cell text-gray-400 w-10">{i + 1}</td>
                <td className="table-cell">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {u.username[0].toUpperCase()}
                    </div>
                    <span className="font-medium text-gray-900">{u.username}</span>
                  </div>
                </td>
                <td className="table-cell">
                  <span className={`badge ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="table-cell text-gray-600">
                  {u.employee ? `${u.employee.firstName} ${u.employee.lastName}` : '—'}
                </td>
                <td className="table-cell text-gray-500">{u.employee?.department?.name || '—'}</td>
                <td className="table-cell text-gray-400">{new Date(u.createdAt).toLocaleDateString('en-RW')}</td>
                <td className="table-cell text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => openEdit(u)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={() => setDeleteDialog({ open: true, id: u._id, name: u.username })} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit User Account' : 'Create User Account'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{formError}</div>}
          <div>
            <label className="label">Username *</label>
            <input className="input" type="text" value={form.username} onChange={(e) => f('username', e.target.value)} placeholder="e.g. jean.baptiste" />
          </div>
          <div>
            <label className="label">{editId ? 'New Password (leave blank to keep)' : 'Password *'}</label>
            <input className="input" type="password" value={form.password} onChange={(e) => f('password', e.target.value)} placeholder="Min. 6 characters" />
          </div>
          <div>
            <label className="label">Confirm Password</label>
            <input className="input" type="password" value={form.confirmPassword} onChange={(e) => f('confirmPassword', e.target.value)} placeholder="Repeat password" />
          </div>
          <div>
            <label className="label">Role</label>
            <select className="input" value={form.role} onChange={(e) => f('role', e.target.value)}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {!editId && (
            <div>
              <label className="label">Link to Employee *</label>
              <select className="input" value={form.employeeId} onChange={(e) => f('employeeId', e.target.value)}>
                <option value="">Select employee</option>
                {availableEmployees.map((emp) => (
                  <option key={emp._id} value={emp._id}>{emp.firstName} {emp.lastName} — {emp.department?.name || 'No dept'}</option>
                ))}
              </select>
            </div>
          )}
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
        title="Delete User Account"
        message={`Are you sure you want to delete the account "${deleteDialog.name}"?`}
        loading={deleting}
      />
    </div>
  );
}
