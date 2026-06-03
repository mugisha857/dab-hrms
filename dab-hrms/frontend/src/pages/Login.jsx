import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('login');
  const [form, setForm] = useState({ username: '', password: '' });
  const [forgotForm, setForgotForm] = useState({ username: '' });
  const [resetForm, setResetForm] = useState({ token: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) { setError('All fields are required'); return; }
    setLoading(true); setError('');
    try {
      await login(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    if (!forgotForm.username) { setError('Username is required'); return; }
    setLoading(true); setError(''); setSuccess('');
    try {
      const res = await authAPI.forgotPassword(forgotForm);
      setSuccess(`Reset token: ${res.data.resetToken} — Copy this token and use it to reset your password.`);
      setTab('reset');
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (!resetForm.token || !resetForm.newPassword) { setError('All fields are required'); return; }
    if (resetForm.newPassword !== resetForm.confirm) { setError('Passwords do not match'); return; }
    if (resetForm.newPassword.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true); setError(''); setSuccess('');
    try {
      await authAPI.resetPassword({ token: resetForm.token, newPassword: resetForm.newPassword });
      setSuccess('Password reset successful! You can now log in.');
      setTab('login');
      setResetForm({ token: '', newPassword: '', confirm: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <svg className="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white">DAB Enterprise LTD</h1>
          <p className="text-blue-200 mt-1">Human Resource Management System</p>
          <p className="text-blue-300 text-sm mt-0.5">Kigali, Rwanda</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6">
            {[['login', 'Sign In'], ['forgot', 'Forgot Password'], ['reset', 'Reset Password']].map(([key, label]) => (
              <button key={key} onClick={() => { setTab(key); setError(''); setSuccess(''); }}
                className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all ${tab === key ? 'bg-white shadow text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}>
                {label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex gap-2">
              <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 px-4 py-3 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm break-all">
              {success}
            </div>
          )}

          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="label">Username</label>
                <input className="input" type="text" placeholder="Enter your username"
                  value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
              </div>
              <div>
                <label className="label">Password</label>
                <input className="input" type="password" placeholder="Enter your password"
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          )}

          {tab === 'forgot' && (
            <form onSubmit={handleForgot} className="space-y-4">
              <p className="text-sm text-gray-500">Enter your username to generate a password reset token.</p>
              <div>
                <label className="label">Username</label>
                <input className="input" type="text" placeholder="Enter your username"
                  value={forgotForm.username} onChange={(e) => setForgotForm({ username: e.target.value })} />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
                {loading ? 'Processing...' : 'Generate Reset Token'}
              </button>
            </form>
          )}

          {tab === 'reset' && (
            <form onSubmit={handleReset} className="space-y-4">
              <p className="text-sm text-gray-500">Enter the reset token you received and your new password.</p>
              <div>
                <label className="label">Reset Token</label>
                <input className="input" type="text" placeholder="Paste reset token"
                  value={resetForm.token} onChange={(e) => setResetForm({ ...resetForm, token: e.target.value })} />
              </div>
              <div>
                <label className="label">New Password</label>
                <input className="input" type="password" placeholder="Min. 6 characters"
                  value={resetForm.newPassword} onChange={(e) => setResetForm({ ...resetForm, newPassword: e.target.value })} />
              </div>
              <div>
                <label className="label">Confirm Password</label>
                <input className="input" type="password" placeholder="Repeat new password"
                  value={resetForm.confirm} onChange={(e) => setResetForm({ ...resetForm, confirm: e.target.value })} />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          )}

          <p className="text-center text-xs text-gray-400 mt-6">
            Building Tools &amp; Construction Materials • Kigali, Rwanda
          </p>
        </div>
      </div>
    </div>
  );
}
