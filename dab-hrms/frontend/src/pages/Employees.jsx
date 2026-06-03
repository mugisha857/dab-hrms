import React, { useState, useEffect, useCallback } from 'react';
import { employeeAPI, departmentAPI, positionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import SearchBar from '../components/common/SearchBar';

const STATUS_OPTIONS = ['Active', 'On Leave', 'On Mission', 'Left', 'Blacklisted', 'Deceased'];
const GENDER_OPTIONS = ['Male', 'Female', 'Other'];

const statusColors = {
  Active: 'bg-green-100 text-green-700',
  'On Leave': 'bg-amber-100 text-amber-700',
  'On Mission': 'bg-blue-100 text-blue-700',
  Left: 'bg-gray-100 text-gray-600',
  Blacklisted: 'bg-red-100 text-red-700',
  Deceased: 'bg-purple-100 text-purple-700',
};

const defaultForm = {
  firstName: '', lastName: '', gender: '', dateOfBirth: '', email: '',
  telephone: '', address: '', hireDate: '', status: 'Active', department: '', position: '',
};

export default function Employees() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModal, setViewModal] = useState({ open: false, emp: null });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null, name: '' });
  const [form, setForm] = useState(defaultForm);
  const [editId, setEditId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filterStatus) params.status = filterStatus;
      if (filterDept) params.department = filterDept;
      const [empRes, deptRes, posRes] = await Promise.all([
        employeeAPI.getAll(params),
        departmentAPI.getAll(),
        positionAPI.getAll(),
      ]);
      setEmployees(empRes.data);
      setDepartments(deptRes.data);
      setPositions(posRes.data);
    } catch { /* ignore */ }
    setLoading(false);
  }, [search, filterStatus, filterDept]);

  useEffect(() => {
    const t = setTimeout(fetchAll, 300);
    return () => clearTimeout(t);
  }, [fetchAll]);

  const openCreate = () => { setForm(defaultForm); setEditId(null); setFormError(''); setModalOpen(true); };
  const openEdit = (emp) => {
    setForm({
      firstName: emp.firstName, lastName: emp.lastName, gender: emp.gender,
      dateOfBirth: emp.dateOfBirth?.slice(0, 10) || '',
      email: emp.email, telephone: emp.telephone, address: emp.address,
      hireDate: emp.hireDate?.slice(0, 10) || '',
      status: emp.status,
      department: emp.department?._id || '',
      position: emp.position?._id || '',
    });
    setEditId(emp._id); setFormError(''); setModalOpen(true);
  };

  const validateForm = () => {
    const req = ['firstName', 'lastName', 'gender', 'dateOfBirth', 'email', 'telephone', 'address', 'hireDate', 'department', 'position'];
    for (const f of req) if (!form[f]) return `${f.replace(/([A-Z])/g, ' $1')} is required`;
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return 'Invalid email address';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validateForm();
    if (err) { setFormError(err); return; }
    setSaving(true); setFormError('');
    try {
      if (editId) await employeeAPI.update(editId, form);
      else await employeeAPI.create(form);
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
      await employeeAPI.delete(deleteDialog.id);
      setDeleteDialog({ open: false, id: null, name: '' });
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  const f = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Employees</h2>
          <p className="text-sm text-gray-500">{employees.length} employee{employees.length !== 1 ? 's' : ''} found</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SearchBar value={search} onChange={setSearch} placeholder="Search employees..." />
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select value={filterDept} onChange={(e) => setFilterDept(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">All Departments</option>
            {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          {isAdmin && (
            <button onClick={openCreate} className="btn-primary flex-shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Add Employee
            </button>
          )}
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[700px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="table-header">#</th>
              <th className="table-header">Name</th>
              <th className="table-header">Department</th>
              <th className="table-header">Position</th>
              <th className="table-header">Status</th>
              <th className="table-header">Hire Date</th>
              <th className="table-header text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={7} className="text-center py-12"><div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" /></td></tr>
            ) : employees.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-12 text-gray-400">No employees found</td></tr>
            ) : employees.map((emp, i) => (
              <tr key={emp._id} className="hover:bg-gray-50/80 transition-colors">
                <td className="table-cell text-gray-400 w-10">{i + 1}</td>
                <td className="table-cell">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                      {emp.firstName[0]}{emp.lastName[0]}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{emp.firstName} {emp.lastName}</p>
                      <p className="text-xs text-gray-400">{emp.email}</p>
                    </div>
                  </div>
                </td>
                <td className="table-cell text-gray-600">{emp.department?.name || '—'}</td>
                <td className="table-cell text-gray-600">{emp.position?.name || '—'}</td>
                <td className="table-cell">
                  <span className={`badge ${statusColors[emp.status] || 'bg-gray-100 text-gray-600'}`}>{emp.status}</span>
                </td>
                <td className="table-cell text-gray-500">{new Date(emp.hireDate).toLocaleDateString('en-RW')}</td>
                <td className="table-cell text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => setViewModal({ open: true, emp })} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors" title="View">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    </button>
                    {isAdmin && <>
                      <button onClick={() => openEdit(emp)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      </button>
                      <button onClick={() => setDeleteDialog({ open: true, id: emp._id, name: `${emp.firstName} ${emp.lastName}` })} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* View Modal */}
      <Modal isOpen={viewModal.open} onClose={() => setViewModal({ open: false, emp: null })} title="Employee Details" size="lg">
        {viewModal.emp && (
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[
              ['First Name', viewModal.emp.firstName], ['Last Name', viewModal.emp.lastName],
              ['Gender', viewModal.emp.gender], ['Date of Birth', new Date(viewModal.emp.dateOfBirth).toLocaleDateString('en-RW')],
              ['Email', viewModal.emp.email], ['Telephone', viewModal.emp.telephone],
              ['Address', viewModal.emp.address], ['Hire Date', new Date(viewModal.emp.hireDate).toLocaleDateString('en-RW')],
              ['Department', viewModal.emp.department?.name || '—'], ['Position', viewModal.emp.position?.name || '—'],
              ['Status', viewModal.emp.status], ['Qualifications', viewModal.emp.position?.qualifications || '—'],
            ].map(([label, value]) => (
              <div key={label} className={label === 'Address' || label === 'Qualifications' ? 'col-span-2' : ''}>
                <p className="text-gray-400 text-xs font-medium uppercase tracking-wide mb-1">{label}</p>
                {label === 'Status' ? (
                  <span className={`badge ${statusColors[value] || 'bg-gray-100 text-gray-600'}`}>{value}</span>
                ) : (
                  <p className="text-gray-800 font-medium">{value}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Create/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Employee' : 'Register Employee'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{formError}</div>}
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">First Name *</label><input className="input" type="text" value={form.firstName} onChange={(e) => f('firstName', e.target.value)} placeholder="Jean" /></div>
            <div><label className="label">Last Name *</label><input className="input" type="text" value={form.lastName} onChange={(e) => f('lastName', e.target.value)} placeholder="Baptiste" /></div>
            <div>
              <label className="label">Gender *</label>
              <select className="input" value={form.gender} onChange={(e) => f('gender', e.target.value)}>
                <option value="">Select gender</option>
                {GENDER_OPTIONS.map((g) => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div><label className="label">Date of Birth *</label><input className="input" type="date" value={form.dateOfBirth} onChange={(e) => f('dateOfBirth', e.target.value)} /></div>
            <div><label className="label">Email *</label><input className="input" type="email" value={form.email} onChange={(e) => f('email', e.target.value)} placeholder="name@dabenterprise.rw" /></div>
            <div><label className="label">Telephone *</label><input className="input" type="text" value={form.telephone} onChange={(e) => f('telephone', e.target.value)} placeholder="+250788xxxxxx" /></div>
            <div className="col-span-2"><label className="label">Address *</label><input className="input" type="text" value={form.address} onChange={(e) => f('address', e.target.value)} placeholder="Street, Kigali, Rwanda" /></div>
            <div><label className="label">Hire Date *</label><input className="input" type="date" value={form.hireDate} onChange={(e) => f('hireDate', e.target.value)} /></div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => f('status', e.target.value)}>
                {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Department *</label>
              <select className="input" value={form.department} onChange={(e) => f('department', e.target.value)}>
                <option value="">Select department</option>
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Position *</label>
              <select className="input" value={form.position} onChange={(e) => f('position', e.target.value)}>
                <option value="">Select position</option>
                {positions.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editId ? 'Update' : 'Register'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, id: null, name: '' })}
        onConfirm={handleDelete}
        title="Delete Employee"
        message={`Are you sure you want to delete "${deleteDialog.name}"? This will also delete their user account.`}
        loading={deleting}
      />
    </div>
  );
}
