import React, { useState } from 'react';
import {
  getSafetyReports,
  updateSafetyReportStatus,
  archiveSafetyReport,
  emergencyContactsList,
} from '../../services/storage';
import { SafetyReport, SafetyReportStatus } from '../../types';
import { Modal } from '../common/Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  ShieldAlert,
  PhoneCall,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Check,
  ArrowUpRight,
  Search,
  Printer,
  BarChart2,
  Archive,
} from 'lucide-react';

export const SafetyReportsModule: React.FC = () => {
  const [reports, setReports] = useState(getSafetyReports());
  const [selectedReport, setSelectedReport] = useState<SafetyReport | null>(null);
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false);
  const [actionNotes, setActionNotes] = useState('');
  const [modalFilter, setModalFilter] = useState<'ALL' | 'REPORTED' | 'RESOLVED' | 'ESCALATED' | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const totalReports = reports.length;
  const reportedCount = reports.filter((r) => r.status === 'REPORTED').length;
  const resolvedCount = reports.filter((r) => r.status === 'RESOLVED').length;
  const escalatedCount = reports.filter((r) => r.status === 'ESCALATED').length;

  const urgentReports = reports.filter((r) => r.isUrgent && r.status === 'REPORTED');

  const refreshData = () => {
    setReports(getSafetyReports());
  };

  const handleUpdateStatus = (id: string, newStatus: SafetyReportStatus) => {
    updateSafetyReportStatus(id, newStatus, actionNotes, 'Avliccon Alpuerto (Admin)');
    setActionNotes('');
    setSelectedReport(null);
    refreshData();
  };

  const handleConfirmArchive = () => {
    if (!selectedReport) return;
    archiveSafetyReport(selectedReport.id, 'Avliccon Alpuerto (Admin)');
    setShowArchiveConfirm(false);
    setSelectedReport(null);
    setActionNotes('');
    refreshData();
  };

  const filteredReports = reports.filter((r) => {
    const matchesSearch =
      r.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.involvedPersons.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredModalList = reports.filter((r) => {
    if (!modalFilter || modalFilter === 'ALL') return true;
    return r.status === modalFilter;
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-800 rounded-3xl p-6 text-white shadow-xl relative border-2 border-red-400/40">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 rounded-full text-xs font-black uppercase tracking-wider backdrop-blur-xs">
              <ShieldAlert className="w-4 h-4 text-yellow-300 animate-pulse" /> Urgent Emergency Center
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">Active Emergency Safety Alerts</h2>
            <p className="text-xs text-red-100 max-w-xl leading-relaxed">
              When students submit emergency reports, dispatches are emailed immediately to Admin's email for instant dispatch and action.
            </p>
          </div>
          <div className="hidden sm:flex flex-col items-end text-right shrink-0">
            <span className="text-3xl font-black text-yellow-300">{urgentReports.length}</span>
            <span className="text-[10px] text-red-200 font-bold uppercase tracking-wider">Urgent Pending</span>
          </div>
        </div>

        {urgentReports.length > 0 && (
          <div className="mt-4 pt-4 border-t border-white/20 space-y-2">
            <h4 className="text-xs font-bold text-yellow-200 uppercase tracking-wider">Active Urgent Incidents:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {urgentReports.map((r) => (
                <div
                  key={r.id}
                  onClick={() => setSelectedReport(r)}
                  className="p-3 bg-white/10 hover:bg-white/20 border border-white/30 rounded-2xl cursor-pointer transition-all flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-white line-clamp-1">{r.location}</p>
                    <p className="text-[11px] text-red-100 line-clamp-2 mt-0.5">{r.description}</p>
                    <span className="text-[9px] text-yellow-200 font-mono mt-1 block">
                      📧 Email Dispatched to Admin • {new Date(r.reportedAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <button className="px-2 py-1 bg-yellow-400 text-slate-900 font-extrabold text-[10px] rounded-lg shrink-0">
                    Review
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div
          onClick={() => setModalFilter('ALL')}
          className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Reports</p>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-1">{totalReports}</h3>
        </div>

        <div
          onClick={() => setModalFilter('REPORTED')}
          className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-amber-600 uppercase tracking-wider">Reported</p>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <h3 className="text-2xl font-black text-amber-600 mt-1">{reportedCount}</h3>
        </div>

        <div
          onClick={() => setModalFilter('RESOLVED')}
          className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Resolved</p>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <h3 className="text-2xl font-black text-emerald-600 mt-1">{resolvedCount}</h3>
        </div>

        <div
          onClick={() => setModalFilter('ESCALATED')}
          className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-purple-600 uppercase tracking-wider">Escalated</p>
            <AlertTriangle className="w-4 h-4 text-purple-500" />
          </div>
          <h3 className="text-2xl font-black text-purple-600 mt-1">{escalatedCount}</h3>
        </div>
      </div>

      {/* Search Bar & Status Filter Header */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search location, student, or description..."
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-xl text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-bold text-slate-500">Filter Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="REPORTED">Reported (Pending)</option>
            <option value="RESOLVED">Resolved</option>
            <option value="ESCALATED">Escalated</option>
          </select>
        </div>
      </div>

      {/* Main Reports Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Safety Incident Reports Log</h3>
          <span className="text-xs text-slate-500 font-medium">{filteredReports.length} Matching Records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                <th className="p-2.5">Report ID</th>
                <th className="p-2.5">Student</th>
                <th className="p-2.5">Location</th>
                <th className="p-2.5">Involved</th>
                <th className="p-2.5">Date & Time</th>
                <th className="p-2.5">Status</th>
                <th className="p-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-6 text-slate-400">
                    No safety reports found.
                  </td>
                </tr>
              ) : (
                filteredReports.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-2.5 font-mono text-[11px] font-bold text-slate-500">{r.id}</td>
                    <td className="p-2.5">
                      <span className="font-bold text-slate-900 block">{r.studentName}</span>
                      <span className="text-[10px] text-slate-400">{r.isAnonymous ? 'Anonymous' : r.studentId}</span>
                    </td>
                    <td className="p-2.5 font-semibold text-slate-800">{r.location}</td>
                    <td className="p-2.5 text-slate-600">{r.involvedPersons}</td>
                    <td className="p-2.5 text-slate-500 font-mono text-[10px]">
                      {new Date(r.reportedAt).toLocaleString()}
                    </td>
                    <td className="p-2.5">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                          r.status === 'REPORTED'
                            ? 'bg-amber-100 text-amber-800'
                            : r.status === 'RESOLVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="p-2.5 text-right">
                      <button
                        onClick={() => setSelectedReport(r)}
                        className="px-3 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold rounded-lg transition-colors cursor-pointer text-[11px]"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Modal with Graph Summary & Print Option */}
      {selectedReport && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedReport(null)}
          title={`Safety Incident Official Report - ${selectedReport.id}`}
          subtitle="Detailed investigation log with printable format"
          maxWidth="2xl"
        >
          <div className="space-y-4 print:p-0">
            {/* Printable Header Bar */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-600" />
                <h3 className="text-sm font-black text-slate-800">STU-SERVE Safety Incident File</h3>
              </div>
              <button
                onClick={handlePrint}
                className="px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-xl hover:bg-slate-900 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print Report
              </button>
            </div>

            {/* Visual Graph Summary Bar */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-blue-600" /> Incident Analytics & Status Bar
                </span>
                <span className="text-[10px] text-slate-500 font-bold uppercase">{selectedReport.status}</span>
              </div>
              <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden flex">
                <div
                  className="bg-emerald-500 h-full"
                  style={{ width: `${(resolvedCount / (totalReports || 1)) * 100}%` }}
                  title="Resolved"
                />
                <div
                  className="bg-amber-500 h-full"
                  style={{ width: `${(reportedCount / (totalReports || 1)) * 100}%` }}
                  title="Reported"
                />
                <div
                  className="bg-purple-500 h-full"
                  style={{ width: `${(escalatedCount / (totalReports || 1)) * 100}%` }}
                  title="Escalated"
                />
              </div>
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                <span className="text-emerald-700">{resolvedCount} Resolved</span>
                <span className="text-amber-700">{reportedCount} Pending</span>
                <span className="text-purple-700">{escalatedCount} Escalated</span>
              </div>
            </div>

            {/* Complete Report Details */}
            <div className="grid grid-cols-2 gap-3 text-xs bg-white p-4 border border-slate-200 rounded-2xl">
              <div>
                <span className="font-bold text-slate-400 text-[10px] uppercase">Reporter Student</span>
                <p className="font-bold text-slate-900">
                  {selectedReport.studentName} {selectedReport.isAnonymous ? '(Anonymous)' : `(${selectedReport.studentId})`}
                </p>
              </div>
              <div>
                <span className="font-bold text-slate-400 text-[10px] uppercase">Incident Location</span>
                <p className="font-bold text-slate-900">{selectedReport.location}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 text-[10px] uppercase">Involved Persons</span>
                <p className="text-slate-800">{selectedReport.involvedPersons}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 text-[10px] uppercase">Timestamp</span>
                <p className="font-mono text-slate-700">{new Date(selectedReport.reportedAt).toLocaleString()}</p>
              </div>
              <div className="col-span-2">
                <span className="font-bold text-slate-400 text-[10px] uppercase">Full Description</span>
                <p className="text-slate-800 bg-slate-50 p-3 rounded-xl border border-slate-200 mt-1 leading-relaxed">
                  {selectedReport.description}
                </p>
              </div>
            </div>

            {/* Action / Resolution Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Admin Resolution Action Notes</label>
              <textarea
                rows={2}
                value={actionNotes}
                onChange={(e) => setActionNotes(e.target.value)}
                placeholder="Enter actions taken or escalation notes..."
                className="w-full p-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => handleUpdateStatus(selectedReport.id, 'RESOLVED')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4 inline mr-1" /> Mark Resolved
              </button>
              <button
                onClick={() => handleUpdateStatus(selectedReport.id, 'ESCALATED')}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4 inline mr-1" /> Escalate
              </button>
              <button
                onClick={() => setShowArchiveConfirm(true)}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Archive className="w-4 h-4" /> Archive Report
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Archive Confirmation Modal */}
      <ConfirmModal
        isOpen={showArchiveConfirm}
        title="Archive Safety Incident Report"
        message={`Sigurado ka ba na gusto mong i-archive ang safety incident report na ito (${selectedReport?.id || ''})?`}
        confirmText="Archive Report"
        cancelText="Cancel"
        type="danger"
        icon="archive"
        onConfirm={handleConfirmArchive}
        onClose={() => setShowArchiveConfirm(false)}
      />

      {/* Modal Filter Category Print View */}
      {modalFilter && (
        <Modal
          isOpen={true}
          onClose={() => setModalFilter(null)}
          title={`Safety Incident Official Category Report — ${
            modalFilter === 'ALL'
              ? 'Total Reports'
              : modalFilter === 'REPORTED'
              ? 'Reported (Pending)'
              : modalFilter === 'RESOLVED'
              ? 'Resolved Incidents'
              : 'Escalated Incidents'
          }`}
          subtitle={`Summary list containing ${filteredModalList.length} incident record(s)`}
          maxWidth="3xl"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-600" />
                <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                  OSAS Safety Report Category: {modalFilter}
                </span>
              </div>
              <button
                onClick={handlePrint}
                className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <Printer className="w-4 h-4" /> Print {modalFilter} Report Category
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-200/60 text-slate-700 font-bold uppercase">
                      <th className="p-2">Report ID</th>
                      <th className="p-2">Student</th>
                      <th className="p-2">Location</th>
                      <th className="p-2">Involved</th>
                      <th className="p-2">Date</th>
                      <th className="p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-800">
                    {filteredModalList.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-4 text-slate-400">
                          No reports recorded in this category.
                        </td>
                      </tr>
                    ) : (
                      filteredModalList.map((r) => (
                        <tr key={r.id}>
                          <td className="p-2 font-mono font-bold text-slate-600">{r.id}</td>
                          <td className="p-2 font-bold">{r.studentName}</td>
                          <td className="p-2">{r.location}</td>
                          <td className="p-2">{r.involvedPersons}</td>
                          <td className="p-2 font-mono text-[11px]">{new Date(r.reportedAt).toLocaleDateString()}</td>
                          <td className="p-2 font-bold">{r.status}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

