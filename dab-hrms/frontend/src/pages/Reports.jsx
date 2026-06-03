import React, { useState } from 'react';
import { employeeAPI } from '../services/api';

export default function Reports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generated, setGenerated] = useState(false);

  const generateReport = async () => {
    setLoading(true); setError(''); setGenerated(false);
    try {
      const res = await employeeAPI.getLeaveReport();
      setReport(res.data);
      setGenerated(true);
    } catch {
      setError('Failed to generate report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const printReport = () => window.print();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Reports</h2>
          <p className="text-sm text-gray-500">Generate employee status reports</p>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
            <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">Employee Leave Status Report</h3>
            <p className="text-sm text-gray-500 mt-0.5">Shows all employees currently on leave, grouped by department with totals.</p>
          </div>
          <div className="flex gap-2">
            {generated && (
              <button onClick={printReport} className="btn-secondary print:hidden">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                Print
              </button>
            )}
            <button onClick={generateReport} disabled={loading} className="btn-primary">
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Generating...</>
              ) : (
                <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>Generate Report</>
              )}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">{error}</div>
      )}

      {generated && report && (
        <div className="space-y-4 print:space-y-6">
          {/* Report Header */}
          <div className="card p-6 text-center border-b-4 border-blue-600 print:shadow-none">
            <h1 className="text-2xl font-bold text-gray-900">DAB ENTERPRISE LTD</h1>
            <p className="text-gray-500 text-sm mt-1">Kigali, Rwanda — Building Tools &amp; Construction Materials</p>
            <div className="mt-3 pt-3 border-t border-gray-100">
              <h2 className="text-lg font-semibold text-blue-700">Employee Leave Status Report</h2>
              <p className="text-sm text-gray-400 mt-1">Generated on {new Date().toLocaleDateString('en-RW', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
          </div>

          {/* Summary */}
          <div className="card p-5 bg-amber-50 border-amber-200">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-amber-200 flex items-center justify-center">
                <span className="text-amber-800 font-bold text-lg">{report.totalOnLeave}</span>
              </div>
              <div>
                <p className="font-semibold text-amber-900">Total Employees On Leave</p>
                <p className="text-sm text-amber-700">Across {report.departments.length} department{report.departments.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
          </div>

          {report.departments.length === 0 ? (
            <div className="card p-12 text-center text-gray-400">
              <svg className="w-12 h-12 mx-auto mb-3 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <p className="font-medium">No employees currently on leave</p>
              <p className="text-sm mt-1">All employees are accounted for.</p>
            </div>
          ) : (
            report.departments.map((dept) => (
              <div key={dept._id} className="card overflow-hidden">
                <div className="px-5 py-3 bg-blue-700 flex items-center justify-between">
                  <h3 className="font-semibold text-white">{dept.departmentName}</h3>
                  <span className="bg-white/20 text-white text-sm font-medium px-3 py-1 rounded-full">
                    {dept.count} employee{dept.count !== 1 ? 's' : ''} on leave
                  </span>
                </div>
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="table-header">#</th>
                      <th className="table-header">Full Name</th>
                      <th className="table-header">Position</th>
                      <th className="table-header">Email</th>
                      <th className="table-header">Telephone</th>
                      <th className="table-header">Hire Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {dept.employees.map((emp, idx) => (
                      <tr key={emp._id} className="hover:bg-amber-50/40 transition-colors">
                        <td className="table-cell text-gray-400 w-10">{idx + 1}</td>
                        <td className="table-cell font-medium text-gray-900">{emp.firstName} {emp.lastName}</td>
                        <td className="table-cell text-gray-600">{emp.position}</td>
                        <td className="table-cell text-gray-500">{emp.email}</td>
                        <td className="table-cell text-gray-500">{emp.telephone}</td>
                        <td className="table-cell text-gray-400">{new Date(emp.hireDate).toLocaleDateString('en-RW')}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50 border-t border-gray-100">
                    <tr>
                      <td colSpan={6} className="px-4 py-2 text-sm font-semibold text-gray-700 text-right">
                        Subtotal: {dept.count} employee{dept.count !== 1 ? 's' : ''} on leave in {dept.departmentName}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ))
          )}

          <div className="card p-4 text-center text-xs text-gray-400 print:block">
            <p>This report was automatically generated by the DAB Enterprise LTD HR Management System.</p>
            <p className="mt-1">Confidential — For internal use only.</p>
          </div>
        </div>
      )}
    </div>
  );
}
