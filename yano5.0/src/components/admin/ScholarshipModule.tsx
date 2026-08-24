import React, { useState } from 'react';
import {
  getScholarships,
  addScholarship,
  getScholarshipApplications,
  updateScholarshipAppStatus,
  updateScholarshipStatus,
  deleteScholarship,
  archiveRejectedScholarshipApp,
} from '../../services/storage';
import { Scholarship, ScholarshipStatus, ApplicationStatus } from '../../types';
import { Modal } from '../common/Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import { Award, Check, X, ArrowUpRight, Users, Clock, Search, Printer, BarChart2, UserX, Power, Archive, Eye, FileText, Image as ImageIcon, ExternalLink } from 'lucide-react';

export const ScholarshipModule: React.FC = () => {
  const [scholarships, setScholarships] = useState(getScholarships());
  const [applications, setApplications] = useState(getScholarshipApplications());

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [deadline, setDeadline] = useState(
    new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0]
  );
  const [amount, setAmount] = useState('');
  const [maxSlots, setMaxSlots] = useState<string | number>('');
  const [status, setStatus] = useState<ScholarshipStatus>('ACTIVE');

  // Modal / Detailed View
  const [selectedScholarship, setSelectedScholarship] = useState<Scholarship | null>(null);
  const [activeModalFilter, setActiveModalFilter] = useState<
    'TOTAL' | 'SCHOLARS' | 'PENDING' | 'REJECTED' | null
  >(null);

  // Tab view in applicant panel
  const [applicantTab, setApplicantTab] = useState<'PENDING' | 'REJECTED'>('PENDING');

  // Confirm Modal state
  const [confirmModalData, setConfirmModalData] = useState<{
    isOpen: boolean;
    type: 'REJECT' | 'DELETE_GRANT' | 'ARCHIVE_REJECTED_APP';
    id: string;
    title: string;
    message: string;
  }>({
    isOpen: false,
    type: 'REJECT',
    id: '',
    title: '',
    message: '',
  });

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // File / Image Preview Modal
  const [viewingFileModal, setViewingFileModal] = useState<{
    fileName: string;
    studentName: string;
    studentId: string;
    scholarshipTitle: string;
    attachmentUrl?: string;
    attachmentName?: string;
  } | null>(null);

  const refreshData = () => {
    setScholarships(getScholarships());
    setApplications(getScholarshipApplications());
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    addScholarship(
      {
        title,
        description,
        requirements,
        deadline,
        amount: amount.trim(),
        status,
        maxSlots: maxSlots ? Number(maxSlots) : 0,
      },
      'Avliccon Alpuerto (Admin)'
    );

    setTitle('');
    setDescription('');
    setRequirements('');
    setAmount('');
    setMaxSlots('');
    refreshData();
  };

  const handleAppReview = (appId: string, newStatus: ApplicationStatus) => {
    if (newStatus === 'REJECTED') {
      const app = applications.find((a) => a.id === appId);
      setConfirmModalData({
        isOpen: true,
        type: 'REJECT',
        id: appId,
        title: 'Confirm Applicant Rejection',
        message: `Are you sure you want to reject ${app?.studentName || 'this student'}'s scholarship application? This will be moved to Rejected Applicants.`,
      });
      return;
    }

    if (newStatus === 'ACCEPTED') {
      const targetApp = applications.find((a) => a.id === appId);
      if (targetApp) {
        const sch = scholarships.find((s) => s.id === targetApp.scholarshipId);
        if (sch && sch.maxSlots) {
          const approvedCount = applications.filter(
            (a) => a.scholarshipId === sch.id && a.status === 'ACCEPTED'
          ).length;
          if (approvedCount >= sch.maxSlots) {
            alert(`Capacity slot limit reached for "${sch.title}" (Max Slots: ${sch.maxSlots}). Cannot approve more applicants!`);
            return;
          }
        }
      }
    }

    updateScholarshipAppStatus(appId, newStatus, 'Reviewed by OSAS Admin', 'Avliccon Alpuerto (Admin)');
    refreshData();
  };

  const executeConfirmAction = () => {
    if (confirmModalData.type === 'REJECT') {
      updateScholarshipAppStatus(confirmModalData.id, 'REJECTED', 'Rejected by OSAS Admin', 'Avliccon Alpuerto (Admin)');
    } else if (confirmModalData.type === 'DELETE_GRANT') {
      deleteScholarship(confirmModalData.id, 'Avliccon Alpuerto (Admin)');
    } else if (confirmModalData.type === 'ARCHIVE_REJECTED_APP') {
      archiveRejectedScholarshipApp(confirmModalData.id, 'Avliccon Alpuerto (Admin)');
    }
    setConfirmModalData({ ...confirmModalData, isOpen: false });
    refreshData();
  };

  const handleToggleProgramStatus = (id: string, currentStatus: ScholarshipStatus) => {
    const nextStatus: ScholarshipStatus = currentStatus === 'ACTIVE' ? 'CLOSED' : 'ACTIVE';
    updateScholarshipStatus(id, nextStatus, 'Avliccon Alpuerto (Admin)');
    refreshData();
  };

  const totalScholarshipCount = scholarships.length;
  const scholarsCount = applications.filter((a) => a.status === 'ACCEPTED').length;
  const pendingApplicantsCount = applications.filter((a) => a.status === 'PENDING').length;
  const rejectedApplicantsCount = applications.filter((a) => a.status === 'REJECTED').length;

  const filteredScholarships = scholarships.filter((s) => {
    const matchesSearch =
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.amount.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModalData.isOpen}
        onClose={() => setConfirmModalData({ ...confirmModalData, isOpen: false })}
        onConfirm={executeConfirmAction}
        title={confirmModalData.title}
        message={confirmModalData.message}
        confirmText="Yes, Proceed"
        cancelText="Cancel"
        type="danger"
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div
          onClick={() => setActiveModalFilter('TOTAL')}
          className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Scholarship</p>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">{totalScholarshipCount}</h3>
        </div>

        <div
          onClick={() => setActiveModalFilter('SCHOLARS')}
          className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Scholars</p>
            <Users className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
          </div>
          <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{scholarsCount}</h3>
        </div>

        <div
          onClick={() => setActiveModalFilter('PENDING')}
          className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">Pending Applicants</p>
            <Clock className="w-4 h-4 text-amber-500 dark:text-amber-400" />
          </div>
          <h3 className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{pendingApplicantsCount}</h3>
        </div>

        <div
          onClick={() => {
            setStatusFilter('ACTIVE');
            setActiveModalFilter('ACTIVE');
          }}
          className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Active Programs</p>
            <Power className="w-4 h-4 text-blue-500 dark:text-blue-400" />
          </div>
          <h3 className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">
            {scholarships.filter((s) => s.status === 'ACTIVE').length}
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Create Scholarship Form (Col 5) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="p-2 bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 rounded-xl">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Create Scholarship Grant</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Auto-posts to student dashboard for 'Apply Now'</p>
            </div>
          </div>

          <form onSubmit={handleCreate} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Scholarship Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title..."
                className="w-full px-3.5 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Description *</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Scope & overview..."
                className="w-full p-3 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Requirements *</label>
              <textarea
                rows={3}
                required
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="1. GWA, 2. Good Moral, 3. ITR..."
                className="w-full p-3 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
              <div className="flex flex-col">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1 h-5 flex items-end">Deadline *</label>
                <input
                  type="date"
                  required
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full h-10 px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex flex-col">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1 h-5 flex items-end">Amount / Value (Optional)</label>
                <input
                  type="text"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. ₱10,000 / sem"
                  className="w-full h-10 px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex flex-col">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1 h-5 flex items-end">Max Slots (Optional)</label>
                <input
                  type="number"
                  min={1}
                  value={maxSlots}
                  onChange={(e) => setMaxSlots(e.target.value ? Number(e.target.value) : '')}
                  placeholder="Unlimited if empty"
                  className="w-full h-10 px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">Status *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ScholarshipStatus)}
                className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="ACTIVE">ACTIVE (Open for Student Applications)</option>
                <option value="CLOSED">CLOSED</option>
                <option value="DRAFT">DRAFT</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors uppercase tracking-wider cursor-pointer border border-amber-500"
            >
              Publish Scholarship Program
            </button>
          </form>
        </div>

        {/* Scholarships Directory & Pending Submissions (Col 7) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Applicants Panel (Pending & Rejected Applicants Tabs) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border-2 border-yellow-300 dark:border-yellow-500/60 shadow-sm p-5 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setApplicantTab('PENDING')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                    applicantTab === 'PENDING'
                      ? 'bg-amber-600 dark:bg-yellow-500 text-white dark:text-slate-950 border-amber-500 dark:border-yellow-400 shadow-xs'
                      : 'bg-amber-50 dark:bg-yellow-400/20 text-amber-800 dark:text-yellow-200 border-amber-200 dark:border-yellow-400/50 hover:bg-amber-100 dark:hover:bg-yellow-400/30'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" /> Pending ({pendingApplicantsCount})
                </button>
                <button
                  type="button"
                  onClick={() => setApplicantTab('REJECTED')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                    applicantTab === 'REJECTED'
                      ? 'bg-rose-600 text-white border-rose-500 shadow-xs'
                      : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/60'
                  }`}
                >
                  <UserX className="w-3.5 h-3.5" /> Rejected Applicants ({rejectedApplicantsCount})
                </button>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {applicantTab === 'PENDING' ? 'Requires OSAS Admin verification' : 'Rejected application records'}
              </span>
            </div>

            <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1 custom-scrollbar">
              {applicantTab === 'PENDING' ? (
                applications.filter((a) => a.status === 'PENDING').length === 0 ? (
                  <div className="text-center py-8 text-slate-400 dark:text-slate-500 space-y-1">
                    <p className="text-xs font-bold">No pending applicant reviews currently.</p>
                    <p className="text-[10px]">All scholarship submissions are fully processed.</p>
                  </div>
                ) : (
                  applications
                    .filter((a) => a.status === 'PENDING')
                    .map((app) => (
                      <div key={app.id} className="p-4 bg-amber-50/50 dark:bg-yellow-400/15 border border-amber-200 dark:border-yellow-400/40 rounded-2xl space-y-2 hover:bg-amber-50/90 dark:hover:bg-yellow-400/25 transition-colors">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-black text-slate-900 dark:text-yellow-100">{app.studentName}</h4>
                            <p className="text-[11px] text-slate-600 dark:text-yellow-200/90 font-semibold">
                              {app.studentEmail} • ID: {app.studentId}
                            </p>
                            <p className="text-[11px] text-amber-900 dark:text-yellow-300 font-extrabold mt-1">
                              Grant Applied: {app.scholarshipTitle}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 mt-2">
                              <span className="inline-flex items-center gap-1 text-[10px] text-amber-800 dark:text-yellow-200 font-bold bg-amber-100 dark:bg-yellow-400/20 px-2 py-0.5 rounded border border-amber-300 dark:border-yellow-400/50">
                                {app.attachmentUrl ? (
                                  <ImageIcon className="w-3 h-3 text-amber-600 dark:text-yellow-300" />
                                ) : (
                                  <FileText className="w-3 h-3 text-amber-600 dark:text-yellow-300" />
                                )}
                                {app.attachmentName ? `Attached: ${app.attachmentName}` : `Attached Doc: Scholarship_Application_${app.studentId}.pdf`}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setViewingFileModal({
                                    fileName: app.attachmentName || `Scholarship_Application_${app.studentId}.pdf`,
                                    studentName: app.studentName,
                                    studentId: app.studentId,
                                    scholarshipTitle: app.scholarshipTitle,
                                    attachmentUrl: app.attachmentUrl,
                                    attachmentName: app.attachmentName,
                                  })
                                }
                                className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 dark:bg-yellow-500 dark:hover:bg-yellow-400 text-white dark:text-slate-950 font-black text-[10px] rounded-lg flex items-center gap-1 cursor-pointer transition-colors shadow-xs border border-amber-500 dark:border-yellow-400"
                              >
                                <Eye className="w-3 h-3" /> {app.attachmentUrl ? 'View Attached Image' : 'View File'}
                              </button>
                            </div>
                          </div>
                          <span className="text-[10px] text-slate-700 dark:text-yellow-200 font-bold font-mono">
                            {new Date(app.appliedAt).toLocaleDateString()}
                          </span>
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-amber-200/80 dark:border-yellow-400/30">
                          <button
                            type="button"
                            onClick={() => handleAppReview(app.id, 'REJECTED')}
                            className="px-3 py-1.5 bg-red-100 dark:bg-red-950/80 hover:bg-red-200 dark:hover:bg-red-900/90 text-red-800 dark:text-red-200 font-bold text-xs rounded-xl border border-red-200 dark:border-red-800 transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAppReview(app.id, 'ACCEPTED')}
                            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs border border-emerald-500 transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" /> Accept Scholar
                          </button>
                        </div>
                      </div>
                    ))
                )
              ) : (
                applications.filter((a) => a.status === 'REJECTED').length === 0 ? (
                  <div className="text-center py-8 text-slate-400 dark:text-slate-500 space-y-1">
                    <p className="text-xs font-bold">No rejected applicants currently.</p>
                    <p className="text-[10px]">Rejected applications will be listed here.</p>
                  </div>
                ) : (
                  applications
                    .filter((a) => a.status === 'REJECTED')
                    .map((app) => (
                      <div key={app.id} className="p-4 bg-rose-50/50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-700/80 rounded-2xl space-y-2 hover:bg-rose-50/90 dark:hover:bg-rose-900/40 transition-colors">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs font-black text-slate-900 dark:text-rose-100">{app.studentName}</h4>
                              <span className="px-2 py-0.5 text-[9px] font-bold bg-rose-100 text-rose-800 rounded uppercase">
                                REJECTED
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 font-medium">
                              {app.studentEmail} • ID: {app.studentId}
                            </p>
                            <p className="text-[11px] text-rose-800 font-bold mt-1">
                              Grant Applied: {app.scholarshipTitle}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 mt-2">
                              <span className="inline-flex items-center gap-1 text-[10px] text-rose-700 font-semibold bg-rose-100/70 px-2 py-0.5 rounded border border-rose-200">
                                {app.attachmentUrl ? (
                                  <ImageIcon className="w-3 h-3 text-rose-600" />
                                ) : (
                                  <FileText className="w-3 h-3 text-rose-600" />
                                )}
                                {app.attachmentName ? `Attached: ${app.attachmentName}` : `Attached Doc: Scholarship_Application_${app.studentId}.pdf`}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setViewingFileModal({
                                    fileName: app.attachmentName || `Scholarship_Application_${app.studentId}.pdf`,
                                    studentName: app.studentName,
                                    studentId: app.studentId,
                                    scholarshipTitle: app.scholarshipTitle,
                                    attachmentUrl: app.attachmentUrl,
                                    attachmentName: app.attachmentName,
                                  })
                                }
                                className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] rounded-lg flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
                              >
                                <Eye className="w-3 h-3" /> {app.attachmentUrl ? 'View Attached Image' : 'View File'}
                              </button>
                            </div>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(app.appliedAt).toLocaleDateString()}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-rose-200/60 text-[11px]">
                          <span className="text-slate-500 italic">Notes: {app.adminNotes || 'Rejected by OSAS Admin'}</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmModalData({
                                  isOpen: true,
                                  type: 'ARCHIVE_REJECTED_APP',
                                  id: app.id,
                                  title: 'Confirm Archive Rejected Applicant',
                                  message: `Sigurado ka ba na gusto mong i-archive ang rejected scholarship application ni ${app.studentName}? Mapupunta ito sa System Settings Archive Vault.`,
                                })
                              }
                              className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] rounded-lg shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <Archive className="w-3 h-3" /> Archive
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAppReview(app.id, 'ACCEPTED')}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-lg shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3 h-3" /> Re-Approve
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                )
              )}
            </div>
          </div>

          {/* Programs Directory with Search */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs p-5 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Scholarship Directory</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{filteredScholarships.length} programs listed</p>
              </div>

              {/* Search & Filter */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-44">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search grant..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800"
                >
                  <option value="ALL">All Status</option>
                  <option value="ACTIVE">Active</option>
                  <option value="CLOSED">Closed</option>
                  <option value="DRAFT">Draft</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1 custom-scrollbar">
              {filteredScholarships.map((s) => {
                const approvedCount = applications.filter(
                  (a) => a.scholarshipId === s.id && a.status === 'ACCEPTED'
                ).length;
                return (
                  <div key={s.id} className="p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">{s.title}</h4>
                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded ${s.status === 'ACTIVE' ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}`}>
                          {s.status}
                        </span>
                        <span className="px-2 py-0.5 text-[9px] font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 rounded">
                          {approvedCount} / {s.maxSlots} Slots Filled
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">{s.amount} • Deadline: {s.deadline}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleProgramStatus(s.id, s.status)}
                        className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1 border ${
                          s.status === 'ACTIVE'
                            ? 'bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-500'
                        }`}
                        title={s.status === 'ACTIVE' ? 'Close scholarship program to new applicants' : 'Re-open scholarship program for applications'}
                      >
                        <Power className="w-3.5 h-3.5" />
                        {s.status === 'ACTIVE' ? 'Close' : 'Re-Open'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedScholarship(s)}
                        className="px-3 py-1.5 bg-amber-600 text-white font-bold text-xs rounded-xl hover:bg-amber-700 transition-colors shrink-0 cursor-pointer border border-amber-500 dark:border-amber-400"
                      >
                        View Details
                      </button>

                      {s.status === 'CLOSED' && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmModalData({
                              isOpen: true,
                              type: 'DELETE_GRANT',
                              id: s.id,
                              title: 'Confirm Archive Scholarship',
                              message: `Sigurado ka ba na gusto mong i-archive ang scholarship na "${s.title}"? Mapupunta ito sa System Settings Archive Vault.`,
                            })
                          }
                          className="ml-2 px-3 py-1.5 bg-slate-700 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-600 transition-colors shrink-0 cursor-pointer flex items-center gap-1"
                          title="Archive this closed scholarship"
                        >
                          <Archive className="w-3.5 h-3.5" /> Archive
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Pop-Up Modal for Scholarship View Details (Graph Summary & Print Option) */}
      {selectedScholarship && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedScholarship(null)}
          title={`Scholarship Grant File: ${selectedScholarship.title}`}
          subtitle="Official program record, applicant analytics, & printable summary"
          maxWidth="2xl"
        >
          <div className="space-y-4 print:p-0">
            {/* Header & Print Option */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600" />
                <h3 className="text-sm font-black text-slate-800">STU-SERVE Scholarship Grant Record</h3>
              </div>
              <button
                onClick={handlePrint}
                className="px-3 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-xl hover:bg-slate-900 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print Summary
              </button>
            </div>

            {/* Graph Summary Bar */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-amber-600" /> Applicant Distribution Graph Summary
                </span>
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                  {selectedScholarship.status}
                </span>
              </div>
              {(() => {
                const progApps = applications.filter((a) => a.scholarshipId === selectedScholarship.id);
                const progAccepted = progApps.filter((a) => a.status === 'ACCEPTED').length;
                const progPending = progApps.filter((a) => a.status === 'PENDING').length;
                const progTotal = progApps.length || 1;

                return (
                  <>
                    <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden flex">
                      <div
                        className="bg-emerald-500 h-full"
                        style={{ width: `${(progAccepted / progTotal) * 100}%` }}
                        title="Accepted Scholars"
                      />
                      <div
                        className="bg-amber-500 h-full"
                        style={{ width: `${(progPending / progTotal) * 100}%` }}
                        title="Pending Review"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-600">
                      <span className="text-emerald-700">{progAccepted} Accepted Scholars</span>
                      <span className="text-amber-700">{progPending} Pending Applications</span>
                      <span>Total Applicants: {progApps.length}</span>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Program Details */}
            <div className="grid grid-cols-2 gap-3 text-xs bg-white p-4 border border-slate-200 rounded-2xl">
              <div className="col-span-2">
                <span className="font-bold text-slate-400 text-[10px] uppercase">Scholarship Program Title</span>
                <p className="font-bold text-slate-900 text-sm">{selectedScholarship.title}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 text-[10px] uppercase">Grant Value</span>
                <p className="font-bold text-amber-700">{selectedScholarship.amount}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 text-[10px] uppercase">Deadline</span>
                <p className="font-mono text-slate-800">{selectedScholarship.deadline}</p>
              </div>
              <div className="col-span-2">
                <span className="font-bold text-slate-400 text-[10px] uppercase">Description</span>
                <p className="text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200 mt-1 leading-relaxed">
                  {selectedScholarship.description}
                </p>
              </div>
              <div className="col-span-2">
                <span className="font-bold text-slate-400 text-[10px] uppercase">Requirements Checklist</span>
                <p className="text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200 mt-1 leading-relaxed whitespace-pre-line font-mono text-[11px]">
                  {selectedScholarship.requirements}
                </p>
              </div>

              {/* Applicant List Roster */}
              <div className="col-span-2 pt-2 border-t border-slate-100 space-y-2">
                <span className="font-bold text-slate-900 text-xs uppercase tracking-wider block">
                  Registered Applicants Roster ({applications.filter((a) => a.scholarshipId === selectedScholarship.id).length})
                </span>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {applications
                    .filter((a) => a.scholarshipId === selectedScholarship.id)
                    .map((a) => (
                      <div key={a.id} className="p-2 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-slate-900">{a.studentName}</span>
                          <span className="text-[10px] text-slate-500 ml-2 font-mono">({a.studentEmail})</span>
                        </div>
                        <span
                          className={`px-2 py-0.5 text-[9px] font-bold rounded-full uppercase ${
                            a.status === 'ACCEPTED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : a.status === 'REJECTED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {a.status === 'ACCEPTED' ? 'APPROVED' : a.status}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Popups for Summary Cards */}
      {activeModalFilter && (
        <Modal
          isOpen={true}
          onClose={() => setActiveModalFilter(null)}
          title={`Scholarships Filtered List: ${activeModalFilter}`}
          subtitle="Detailed overview of program records and scholars"
          maxWidth="2xl"
        >
          <div className="space-y-3">
            {activeModalFilter === 'TOTAL' &&
              scholarships.map((s) => (
                <div key={s.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <h4 className="text-xs font-bold text-slate-900">{s.title}</h4>
                  <p className="text-xs text-slate-600 mt-1">{s.description}</p>
                </div>
              ))}

            {activeModalFilter === 'SCHOLARS' &&
              applications
                .filter((a) => a.status === 'ACCEPTED')
                .map((a) => (
                  <div key={a.id} className="p-3.5 bg-emerald-50/60 border border-emerald-200 rounded-xl flex justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{a.studentName} ({a.studentId})</h4>
                      <p className="text-[10px] text-slate-600">{a.scholarshipTitle}</p>
                    </div>
                    <span className="px-2 py-1 text-[10px] font-bold bg-emerald-200 text-emerald-800 rounded-full">
                      Accepted Scholar
                    </span>
                  </div>
                ))}

            {activeModalFilter === 'ACTIVE' &&
              scholarships
                .filter((s) => s.status === 'ACTIVE')
                .map((s) => (
                  <div key={s.id} className="p-3.5 bg-blue-50/60 border border-blue-200 rounded-xl">
                    <h4 className="text-xs font-bold text-slate-900">{s.title}</h4>
                    <p className="text-xs text-slate-600">{s.amount}</p>
                  </div>
                ))}

            {activeModalFilter === 'PENDING' &&
              applications
                .filter((a) => a.status === 'PENDING')
                .map((a) => (
                  <div key={a.id} className="p-3.5 bg-amber-50/60 border border-amber-200 rounded-xl">
                    <h4 className="text-xs font-bold text-slate-900">{a.studentName}</h4>
                    <p className="text-xs text-slate-600">{a.scholarshipTitle}</p>
                  </div>
                ))}
          </div>
        </Modal>
      )}

      {/* View PDF / Image Scholarship Application File Modal */}
      {viewingFileModal && (
        <Modal
          isOpen={true}
          onClose={() => setViewingFileModal(null)}
          title={
            viewingFileModal.attachmentUrl
              ? `Attached Document / Image: ${viewingFileModal.fileName}`
              : `Scholarship Application File: ${viewingFileModal.fileName}`
          }
          subtitle={`Submitted by ${viewingFileModal.studentName} (${viewingFileModal.studentId})`}
          maxWidth="lg"
        >
          <div className="space-y-4">
            {viewingFileModal.attachmentUrl ? (
              <div className="space-y-3">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-amber-600" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[280px]">
                        {viewingFileModal.fileName}
                      </h4>
                      <p className="text-[10px] text-slate-500">
                        {viewingFileModal.scholarshipTitle} • {viewingFileModal.studentName}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 rounded-full">
                    Student Attachment
                  </span>
                </div>

                <div className="bg-slate-950 p-2 rounded-2xl border border-slate-800 flex items-center justify-center max-h-[420px] overflow-auto">
                  <img
                    src={viewingFileModal.attachmentUrl}
                    alt={viewingFileModal.fileName}
                    className="max-h-[400px] w-auto max-w-full object-contain rounded-lg shadow-lg"
                  />
                </div>
              </div>
            ) : (
              <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-amber-400" />
                    <span className="font-bold text-xs">{viewingFileModal.fileName}</span>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-extrabold bg-emerald-500/20 text-emerald-400 rounded">
                    VERIFIED PDF
                  </span>
                </div>

                {/* Simulated Document Preview Container */}
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 text-slate-200 text-xs font-mono space-y-3 max-h-80 overflow-y-auto">
                  <div className="text-center border-b border-slate-700 pb-3">
                    <h3 className="font-black text-sm text-amber-400 uppercase tracking-widest">DIGOS CENTRAL COLLEGE</h3>
                    <p className="text-[10px] text-slate-400">Office of Student Affairs and Services (OSAS)</p>
                    <p className="text-xs font-bold text-white mt-1">SCHOLARSHIP GRANT APPLICATION & VERIFICATION FORM</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-sans">
                    <p><strong className="text-slate-400">Applicant:</strong> {viewingFileModal.studentName}</p>
                    <p><strong className="text-slate-400">Student ID:</strong> {viewingFileModal.studentId}</p>
                    <p><strong className="text-slate-400">Grant Applied:</strong> {viewingFileModal.scholarshipTitle}</p>
                    <p><strong className="text-slate-400">Verification:</strong> OSAS Registrar Validated</p>
                  </div>

                  <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 text-[11px] font-sans text-slate-300">
                    <p className="font-bold text-emerald-400 mb-1">Attached Verified Requirements:</p>
                    <ul className="list-disc list-inside space-y-0.5 text-[10px]">
                      <li>Official Transcript of Records / Grade Slip (GPA &gt;= 88%)</li>
                      <li>Barangay Certificate of Indigency / Parents' ITR</li>
                      <li>Certificate of Good Moral Character</li>
                      <li>Certificate of Matriculation & Study Load Form</li>
                    </ul>
                  </div>

                  <p className="text-[10px] text-slate-500 text-center italic">--- End of Official Document Preview ---</p>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setViewingFileModal(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs rounded-xl border border-slate-300 dark:border-slate-600 transition-colors cursor-pointer shadow-xs"
              >
                Close Preview
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

