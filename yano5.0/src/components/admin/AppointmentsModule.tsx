import React, { useState, useEffect } from 'react';
import {
  getAppointments,
  updateAppointmentByAdmin,
  markAppointmentDoneByAdmin,
  reApproveAppointment,
  archiveAppointment,
} from '../../services/storage';
import { Appointment } from '../../types';
import { Modal } from '../common/Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Calendar,
  Clock,
  Check,
  X,
  RefreshCw,
  Eye,
  CheckCircle2,
  User,
  Printer,
  RotateCcw,
  AlertTriangle,
  Send,
  Search,
  Archive,
} from 'lucide-react';

export const AppointmentsModule: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>(() => getAppointments('ADMIN'));
  const [selectedApp, setSelectedApp] = useState<Appointment | null>(null);
  const [confirmRejectId, setConfirmRejectId] = useState<string | null>(null);
  const [confirmArchiveApp, setConfirmArchiveApp] = useState<Appointment | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('02:00 PM');
  const [adminNotes, setAdminNotes] = useState('');

  const getRemainingExpirationText = (completedAt?: string) => {
    if (!completedAt) return '1 week expiration';
    const completedTime = new Date(completedAt).getTime();
    if (isNaN(completedTime)) return '1 week expiration';
    const oneWeek = 7 * 24 * 60 * 60 * 1000;
    const msLeft = completedTime + oneWeek - Date.now();
    if (msLeft <= 0) return 'Expiring to Vault now';
    const daysLeft = Math.floor(msLeft / (24 * 60 * 60 * 1000));
    const hoursLeft = Math.floor((msLeft % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    if (daysLeft > 0) {
      return `Expires in ${daysLeft}d ${hoursLeft}h (➔ Archive Vault)`;
    }
    return `Expires in ${hoursLeft}h (➔ Archive Vault)`;
  };

  const refreshList = () => {
    const fresh = getAppointments('ADMIN');
    setAppointments(fresh);
    setSelectedApp((prev) => {
      if (!prev) return null;
      const freshSelected = fresh.find((a) => a.id === prev.id);
      return freshSelected || prev;
    });
  };

  useEffect(() => {
    refreshList();
    const interval = setInterval(refreshList, 1000);
    window.addEventListener('osas_storage_updated', refreshList);
    window.addEventListener('storage', refreshList);
    return () => {
      clearInterval(interval);
      window.removeEventListener('osas_storage_updated', refreshList);
      window.removeEventListener('storage', refreshList);
    };
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleApprove = (id: string) => {
    updateAppointmentByAdmin(id, 'APPROVED', undefined, undefined, 'Approved by OSAS Admin', 'Avliccon Alpuerto');
    const fresh = getAppointments('ADMIN');
    setAppointments(fresh);
    const updated = fresh.find((a) => a.id === id);
    if (updated) setSelectedApp(updated);
  };

  const handleConfirmReject = () => {
    if (!confirmRejectId) return;
    updateAppointmentByAdmin(
      confirmRejectId,
      'REJECTED',
      undefined,
      undefined,
      'Appointment request declined by OSAS Admin. Please re-schedule or contact OSAS office.',
      'Avliccon Alpuerto'
    );
    const fresh = getAppointments('ADMIN');
    setAppointments(fresh);
    const updated = fresh.find((a) => a.id === confirmRejectId);
    if (updated) setSelectedApp(updated);
    setConfirmRejectId(null);
  };

  const handleReApprove = (id: string) => {
    reApproveAppointment(id, 'Avliccon Alpuerto');
    const fresh = getAppointments('ADMIN');
    setAppointments(fresh);
    const updated = fresh.find((a) => a.id === id);
    if (updated) setSelectedApp(updated);
  };

  const handleConfirmArchive = () => {
    if (!confirmArchiveApp) return;
    archiveAppointment(confirmArchiveApp.id, 'Avliccon Alpuerto');
    const fresh = getAppointments('ADMIN');
    setAppointments(fresh);
    setConfirmArchiveApp(null);
    setSelectedApp(null);
  };

  const handleRescheduleSubmit = (id: string) => {
    if (!rescheduleDate) {
      alert('Please select a preferred date for rescheduling.');
      return;
    }
    updateAppointmentByAdmin(
      id,
      'RESCHEDULED',
      rescheduleDate,
      rescheduleTime,
      adminNotes || 'Rescheduled by OSAS Admin due to conflict/session availability.',
      'Avliccon Alpuerto'
    );
    const fresh = getAppointments('ADMIN');
    setAppointments(fresh);
    const updated = fresh.find((a) => a.id === id);
    if (updated) setSelectedApp(updated);
  };

  const handleMarkDone = (id: string) => {
    markAppointmentDoneByAdmin(id, 'Avliccon Alpuerto');
    const fresh = getAppointments('ADMIN');
    setAppointments(fresh);
    const updated = fresh.find((a) => a.id === id);
    if (updated) setSelectedApp(updated);
  };

  const filteredAppointments = appointments.filter((a) => {
    const matchesSearch =
      (a.studentName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.studentId || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.studentEmail || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.description || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const rejectTargetApp = confirmRejectId ? appointments.find((a) => a.id === confirmRejectId) : null;

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 rounded-2xl">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider">
                Student Appointments Management
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage counseling sessions, real-time two-party completion tracking, and scheduling approvals
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search appointment..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="RESCHEDULED">Rescheduled</option>
              <option value="DONE_STUDENT">Student Marked Done</option>
              <option value="DONE_ADMIN">Admin Marked Done</option>
              <option value="COMPLETED">Completed</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        {/* Appointments Table */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-black uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                <th className="p-3.5">Student Details</th>
                <th className="p-3.5">Concern / Purpose</th>
                <th className="p-3.5">Schedule</th>
                <th className="p-3.5">Two-Party Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-slate-400">
                    No appointment requests found matching filters.
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((a) => {
                  const isCompleted = a.status === 'COMPLETED';
                  const isRejected = a.status === 'REJECTED';

                  return (
                    <tr key={a.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5">
                        <span className="font-black text-slate-900 dark:text-white block">{a.studentName}</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-400 font-mono">
                          {a.studentId} • {a.studentEmail}
                        </span>
                      </td>

                      <td className="p-3.5 max-w-xs">
                        <p className="line-clamp-2 text-slate-700 dark:text-slate-300">{a.description}</p>
                      </td>

                      <td className="p-3.5 font-mono text-[11px] text-blue-700 dark:text-blue-400 font-bold">
                        <div>
                          {a.preferredDate} ({a.preferredTime})
                        </div>
                        {a.adminPreferredDate && (
                          <div className="text-purple-700 dark:text-purple-400 text-[10px] mt-0.5">
                            ↳ Resched: {a.adminPreferredDate} @ {a.adminPreferredTime}
                          </div>
                        )}
                      </td>

                      <td className="p-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`px-2.5 py-1 text-[10px] font-black rounded-full border ${
                              isCompleted
                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-300'
                                : isRejected
                                ? 'bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 border-red-300'
                                : a.status === 'DONE_ADMIN'
                                ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border-blue-300'
                                : a.status === 'DONE_STUDENT'
                                ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300'
                                : a.status === 'APPROVED'
                                ? 'bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-300 border-cyan-300'
                                : a.status === 'RESCHEDULED'
                                ? 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 border-purple-300'
                                : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300'
                            }`}
                          >
                            {a.status === 'DONE_ADMIN'
                              ? 'Admin Done (Pending Student)'
                              : a.status === 'DONE_STUDENT'
                              ? 'Student Done (Pending Admin)'
                              : a.status}
                          </span>

                          {/* Live Student Done Indicator */}
                          {a.studentMarkedDone && !isCompleted && (
                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Student Confirmed Done
                            </span>
                          )}

                          {/* 1-Week Auto Expiration Indicator for Completed Appointments */}
                          {isCompleted && a.completedAt && (
                            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-amber-500" /> {getRemainingExpirationText(a.completedAt)}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => {
                            setSelectedApp(a);
                            setRescheduleDate(a.adminPreferredDate || a.preferredDate);
                            setRescheduleTime(a.adminPreferredTime || a.preferredTime);
                            setAdminNotes(a.adminNotes || '');
                          }}
                          className="px-3.5 py-1.5 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-bold rounded-xl border border-blue-200 dark:border-blue-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer text-xs shadow-2xs"
                        >
                          <Eye className="w-3.5 h-3.5" /> View Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW DETAILED APPOINTMENT MODAL */}
      {selectedApp && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedApp(null)}
          title={`Appointment Review - ${selectedApp.studentName}`}
          subtitle={`Appointment ID: #${selectedApp.id}`}
          maxWidth="lg"
        >
          <div className="space-y-4 p-2 text-xs">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-400 uppercase tracking-wider block text-[10px]">
                    Student Profile
                  </span>
                  <p className="font-black text-slate-900 dark:text-white text-sm">
                    {selectedApp.studentName}{' '}
                    <span className="text-slate-500 font-mono text-xs font-normal">({selectedApp.studentId})</span>
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{selectedApp.studentEmail}</p>
                </div>
                <span className="px-3 py-1 text-[11px] font-black bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 rounded-full border border-blue-200 dark:border-blue-800">
                  Status: {selectedApp.status}
                </span>
              </div>

              <div>
                <span className="font-bold text-slate-400 uppercase tracking-wider block text-[10px]">
                  Concern / Purpose of Counseling
                </span>
                <p className="text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700 mt-1 leading-relaxed">
                  {selectedApp.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div className="p-2.5 bg-blue-50/60 dark:bg-blue-950/40 rounded-xl border border-blue-100 dark:border-blue-900/40">
                  <span className="font-bold text-blue-900 dark:text-blue-300 uppercase tracking-wider block text-[10px]">
                    Student Preferred Schedule
                  </span>
                  <p className="font-mono text-blue-700 dark:text-blue-300 font-bold mt-0.5">
                    {selectedApp.preferredDate} @ {selectedApp.preferredTime}
                  </p>
                </div>

                {selectedApp.adminPreferredDate && (
                  <div className="p-2.5 bg-purple-50/60 dark:bg-purple-950/40 rounded-xl border border-purple-100 dark:border-purple-900/40">
                    <span className="font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wider block text-[10px]">
                      Admin Rescheduled Schedule
                    </span>
                    <p className="font-mono text-purple-700 dark:text-purple-300 font-bold mt-0.5">
                      {selectedApp.adminPreferredDate} @ {selectedApp.adminPreferredTime}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Reschedule Notes if present */}
            {(selectedApp.adminNotes || selectedApp.rescheduleReason) && (
              <div className="p-3 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-2xl space-y-1">
                <span className="font-black text-purple-900 dark:text-purple-300 block text-[11px]">
                  Reschedule Reason & Admin Notes:
                </span>
                <p className="text-purple-800 dark:text-purple-300 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-purple-100 dark:border-purple-900 text-xs">
                  {selectedApp.adminNotes || selectedApp.rescheduleReason}
                </p>
              </div>
            )}

            {/* Live Student Done Notification Banner */}
            {selectedApp.studentMarkedDone && selectedApp.status !== 'COMPLETED' && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/70 border-2 border-emerald-400 dark:border-emerald-700 rounded-2xl flex items-center gap-2.5 text-emerald-900 dark:text-emerald-200 animate-pulse">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div className="text-xs">
                  <strong className="block font-black text-emerald-800 dark:text-emerald-300">
                    🟢 Live Update: Nag-Mark Done na si Student sa kanyang portal!
                  </strong>
                  <span>I-click ang &quot;Mark Appointment Done&quot; sa ibaba upang maging Fully Completed ang appointment request.</span>
                </div>
              </div>
            )}

            {/* Real-time Two-Party Completion Status */}
            <div className="p-3.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-2xl space-y-1.5">
              <span className="font-black text-blue-900 dark:text-blue-200 flex items-center gap-1.5 text-xs">
                <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Two-Party Completion Protocol
              </span>
              <p className="text-blue-800 dark:text-blue-300 text-[11px] leading-relaxed">
                When Admin marks &quot;Done&quot;, the appointment stays in &quot;Done (Pending Student)&quot;. It will automatically update to &quot;Completed&quot; once both parties have confirmed completion.
              </p>
              <div className="flex items-center gap-4 pt-1 font-bold text-xs">
                <span className={selectedApp.adminMarkedDone ? 'text-emerald-600 dark:text-emerald-400 flex items-center gap-1' : 'text-slate-400 flex items-center gap-1'}>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Admin Marked Done: {selectedApp.adminMarkedDone ? '✓ Yes' : '⏳ Pending'}
                </span>
                <span className={selectedApp.studentMarkedDone ? 'text-emerald-600 dark:text-emerald-400 flex items-center gap-1' : 'text-slate-400 flex items-center gap-1'}>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Student Marked Done: {selectedApp.studentMarkedDone ? '✓ Yes' : '⏳ Pending'}
                </span>
              </div>
            </div>

            {/* Reschedule Section (Only if not COMPLETED & not REJECTED) */}
            {selectedApp.status !== 'COMPLETED' && selectedApp.status !== 'REJECTED' && (
              <div className="p-3.5 bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-purple-900 dark:text-purple-300 block">
                    Reschedule Appointment (Custom Date & Time)
                  </span>
                  <button
                    onClick={() => handleRescheduleSubmit(selectedApp.id)}
                    className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Apply Reschedule
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={rescheduleDate}
                    onChange={(e) => setRescheduleDate(e.target.value)}
                    className="px-3 py-1.5 text-xs border border-purple-300 dark:border-purple-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={rescheduleTime}
                    onChange={(e) => setRescheduleTime(e.target.value)}
                    placeholder="e.g. 02:00 PM"
                    className="px-3 py-1.5 text-xs border border-purple-300 dark:border-purple-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
                <input
                  type="text"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Optional admin note / reason for reschedule..."
                  className="w-full px-3 py-1.5 text-xs border border-purple-300 dark:border-purple-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
            )}

            {selectedApp.status === 'COMPLETED' && (
              <div className="space-y-2">
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-black text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Appointment Fully Completed & Verified
                    </span>
                    <span className="text-[11px] text-emerald-700 dark:text-emerald-300 block mt-0.5">
                      Completed: {selectedApp.completedAt ? new Date(selectedApp.completedAt).toLocaleString() : 'Recently'}
                    </span>
                  </div>
                  <button
                    onClick={handlePrint}
                    className="px-3 py-1.5 bg-slate-800 text-white font-bold text-xs rounded-xl hover:bg-slate-900 transition-colors flex items-center gap-1 cursor-pointer w-fit"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print Copy
                  </button>
                </div>

                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="text-amber-900 dark:text-amber-200">
                    <span className="font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      1-Week Expiration Policy: {getRemainingExpirationText(selectedApp.completedAt)}
                    </span>
                    <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5">
                      Completed appointments automatically expire after 1 week and move to <strong>System Settings &gt; System Archive Vault</strong>.
                    </p>
                  </div>
                  <button
                    onClick={() => setConfirmArchiveApp(selectedApp)}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1 shrink-0 w-fit"
                  >
                    <Archive className="w-3.5 h-3.5" /> Move to Vault Now
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
              <div>
                {selectedApp.status !== 'COMPLETED' && selectedApp.status !== 'REJECTED' && (
                  <button
                    onClick={() => handleMarkDone(selectedApp.id)}
                    disabled={selectedApp.adminMarkedDone}
                    className={`px-4 py-2.5 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 ${
                      selectedApp.adminMarkedDone
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 cursor-default'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {selectedApp.adminMarkedDone ? '✓ Admin Marked Done' : 'Mark Appointment "Done"'}
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selectedApp.status === 'REJECTED' && (
                  <>
                    <button
                      onClick={() => handleReApprove(selectedApp.id)}
                      className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-4 h-4" /> Re-Approve Appointment
                    </button>
                    <button
                      onClick={() => setConfirmArchiveApp(selectedApp)}
                      className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Archive className="w-4 h-4" /> Archive Appointment
                    </button>
                  </>
                )}

                {selectedApp.status !== 'COMPLETED' && selectedApp.status !== 'REJECTED' && (
                  <>
                    <button
                      onClick={() => setConfirmRejectId(selectedApp.id)}
                      className="px-3.5 py-2.5 bg-red-100 hover:bg-red-200 dark:bg-red-950/80 dark:hover:bg-red-900/80 text-red-700 dark:text-red-300 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" /> Reject Appointment
                    </button>

                    {(selectedApp.status === 'PENDING' || selectedApp.status === 'RESCHEDULED') && (
                      <button
                        onClick={() => handleApprove(selectedApp.id)}
                        className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <Check className="w-4 h-4" /> Approve Appointment
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* CONFIRMATION MODAL FOR REJECTING APPOINTMENT */}
      <ConfirmModal
        isOpen={!!confirmRejectId}
        onClose={() => setConfirmRejectId(null)}
        onConfirm={handleConfirmReject}
        title="Kumpirmahin ang Pag-Reject ng Appointment"
        message={
          rejectTargetApp
            ? `Sigurado ka ba na gusto mong i-reject ang appointment request na ito ni "${rejectTargetApp.studentName}"? Maaari mo pa rin itong i-re-approve sa hinaharap gamit ang Re-Approve button kung kinakailangan.`
            : 'Sigurado ka ba na gusto mong i-reject ang appointment request na ito? Maaari mo pa rin itong i-re-approve sa hinaharap.'
        }
        confirmText="Oo, I-reject ang Appointment"
        cancelText="Huwag, Kanselahin"
        type="danger"
        icon="alert"
      />

      {/* CONFIRMATION MODAL FOR ARCHIVING REJECTED APPOINTMENT */}
      {confirmArchiveApp && (
        <ConfirmModal
          isOpen={true}
          onClose={() => setConfirmArchiveApp(null)}
          onConfirm={handleConfirmArchive}
          title="Archive Rejected Appointment"
          message={`Sigurado ka ba na gusto mong i-archive ang rejected appointment record ni "${confirmArchiveApp.studentName}" (${confirmArchiveApp.studentId})? Ito ay ililipat sa System Settings Archive Vault kung saan maaari mo pa rin itong ma-restore o ma-purge.`}
          confirmText="Yes, archive records"
          cancelText="Cancel"
          type="danger"
          icon="trash"
        />
      )}
    </div>
  );
};
