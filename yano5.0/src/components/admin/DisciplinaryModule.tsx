import React, { useState, useEffect } from 'react';
import {
  getDisciplinaryReports,
  updateDisciplinaryReportStatus,
  createDisciplinaryRecordFromReport,
  archiveDisciplinaryReport,
  getDisciplinaryRecords,
  updateDisciplinaryStatus,
  deleteDisciplinaryRecord,
} from '../../services/storage';
import {
  DisciplinaryReport,
  DisciplinaryRecord,
  DisciplinaryReportStatus,
  IncidentType,
  DisciplinaryReporterRole,
  DisciplinaryActionTaken,
} from '../../types';
import { Modal } from '../common/Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  AlertOctagon,
  Search,
  Eye,
  CheckCircle2,
  Clock,
  Archive,
  User,
  FileText,
  ShieldAlert,
  Calendar,
  MapPin,
  MessageSquare,
  Sparkles,
  Paperclip,
  Check,
  X,
  Plus,
  AlertTriangle,
  FolderOpen,
  Shield,
  Tag,
} from 'lucide-react';

const INCIDENT_TYPES: IncidentType[] = [
  'Tobacco/Nicotine use',
  'Vaping',
  'Possession of Prohibited Items',
  'Discipline',
  'Others',
];

const REPORTER_ROLES: DisciplinaryReporterRole[] = [
  'Security Personnel',
  'Faculty/Staff',
  'OSAS Officer',
  'Student',
  'Anonymous Reporter',
];

const ACTION_TAKEN_OPTIONS: DisciplinaryActionTaken[] = [
  'Verbal Warning Issued',
  'Written Warning Issued',
  'Others',
];

export const DisciplinaryModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'reports' | 'records'>('reports');

  // Reports state
  const [reports, setReports] = useState<DisciplinaryReport[]>(() => getDisciplinaryReports());
  const [selectedReport, setSelectedReport] = useState<DisciplinaryReport | null>(null);
  const [reportSearchQuery, setReportSearchQuery] = useState('');
  const [reportStatusFilter, setReportStatusFilter] = useState<string>('ALL');
  const [reportTypeFilter, setReportTypeFilter] = useState<string>('ALL');

  // Investigation form state
  const [investigationStatus, setInvestigationStatus] = useState<DisciplinaryReportStatus>('UNDER_INVESTIGATION');
  const [investigationNotes, setInvestigationNotes] = useState('');

  // Disciplinary Records state
  const [records, setRecords] = useState<DisciplinaryRecord[]>(() => getDisciplinaryRecords());
  const [selectedRecord, setSelectedRecord] = useState<DisciplinaryRecord | null>(null);
  const [recordSearchQuery, setRecordSearchQuery] = useState('');
  const [recordStatusFilter, setRecordStatusFilter] = useState<string>('ALL');

  // Create Disciplinary Record from Report Modal state
  const [isCreatingRecord, setIsCreatingRecord] = useState(false);
  const [recordTargetReport, setRecordTargetReport] = useState<DisciplinaryReport | null>(null);
  const [recordStudentName, setRecordStudentName] = useState('');
  const [recordStudentId, setRecordStudentId] = useState('');
  const [recordOffenseType, setRecordOffenseType] = useState('Vaping');
  const [recordDescription, setRecordDescription] = useState('');
  const [recordReportedBy, setRecordReportedBy] = useState<DisciplinaryReporterRole>('Student');
  const [recordActionTaken, setRecordActionTaken] = useState<DisciplinaryActionTaken>('Verbal Warning Issued');
  const [recordActionTakenOther, setRecordActionTakenOther] = useState('');
  const [recordSanction, setRecordSanction] = useState('10 Hours Campus Community Service & Guidance Counseling');
  const [recordStartDate, setRecordStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [recordEndDate, setRecordEndDate] = useState(
    new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0]
  );
  const [recordInitialStatus, setRecordInitialStatus] = useState<'SANCTIONED' | 'COMPLETED'>('SANCTIONED');
  const [recordRemarks, setRecordRemarks] = useState('');

  // Confirmation Modals
  const [confirmArchiveReport, setConfirmArchiveReport] = useState<DisciplinaryReport | null>(null);
  const [confirmArchiveRecord, setConfirmArchiveRecord] = useState<DisciplinaryRecord | null>(null);

  const refreshAllData = () => {
    setReports(getDisciplinaryReports());
    setRecords(getDisciplinaryRecords());
  };

  useEffect(() => {
    window.addEventListener('osas_storage_updated', refreshAllData);
    window.addEventListener('storage', refreshAllData);
    return () => {
      window.removeEventListener('osas_storage_updated', refreshAllData);
      window.removeEventListener('storage', refreshAllData);
    };
  }, []);

  // When opening a report for review, sync form inputs
  const handleOpenReportReview = (rep: DisciplinaryReport) => {
    setSelectedReport(rep);
    setInvestigationStatus(rep.status || 'UNDER_INVESTIGATION');
    setInvestigationNotes(rep.investigationNotes || '');
  };

  const handleSaveInvestigation = () => {
    if (!selectedReport) return;
    updateDisciplinaryReportStatus(
      selectedReport.id,
      investigationStatus,
      investigationNotes,
      'Avliccon Alpuerto (Admin)'
    );
    setSelectedReport(null);
    refreshAllData();
  };

  const handleOpenCreateRecordModal = (rep: DisciplinaryReport) => {
    setRecordTargetReport(rep);
    setRecordStudentName(rep.reportedStudentName || '');
    setRecordStudentId(rep.reportedStudentId || `STD-${Date.now().toString().slice(-4)}`);
    setRecordOffenseType(rep.incidentType || 'Discipline');
    setRecordDescription(rep.description || '');
    setRecordReportedBy(rep.reporterRole || (rep.isAnonymousReporter ? 'Anonymous Reporter' : 'Student'));
    setRecordActionTaken(rep.actionTaken || 'Verbal Warning Issued');
    setRecordActionTakenOther(rep.actionTakenOther || '');
    setRecordSanction('15 Hours Community Service + Guidance Counseling Attendance');
    setRecordStartDate(new Date().toISOString().split('T')[0]);
    setRecordEndDate(new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0]);
    setRecordInitialStatus('SANCTIONED');
    setRecordRemarks(
      `Disciplinary record issued based on incident report #${rep.id} filed on ${new Date(
        rep.submittedAt
      ).toLocaleDateString()}. Violation established at ${rep.location}.`
    );
    setIsCreatingRecord(true);
  };

  const handleSaveDisciplinaryRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordTargetReport) return;

    if (!recordStudentName.trim() || !recordSanction.trim()) {
      alert('Please fill out student name and sanction.');
      return;
    }

    if (recordActionTaken === 'Others' && !recordActionTakenOther.trim()) {
      alert('Please specify custom Action Taken.');
      return;
    }

    createDisciplinaryRecordFromReport(
      recordTargetReport.id,
      {
        studentId: recordStudentId,
        studentName: recordStudentName,
        offenseType: recordOffenseType,
        description: recordDescription,
        sanction: recordSanction,
        startDate: recordStartDate,
        completionDate: recordEndDate,
        status: recordInitialStatus,
        remarks: recordRemarks,
        reportedBy: recordReportedBy,
        actionTaken: recordActionTaken,
        actionTakenOther: recordActionTaken === 'Others' ? recordActionTakenOther.trim() : undefined,
      },
      'Avliccon Alpuerto (Admin)'
    );

    setIsCreatingRecord(false);
    setRecordTargetReport(null);
    setSelectedReport(null);
    refreshAllData();
    setActiveTab('records');
  };

  const handleStatusChangeForRecord = (id: string, newStatus: 'SANCTIONED' | 'COMPLETED') => {
    updateDisciplinaryStatus(id, newStatus, 'Avliccon Alpuerto (Admin)');
    if (selectedRecord && selectedRecord.id === id) {
      setSelectedRecord({ ...selectedRecord, status: newStatus });
    }
    refreshAllData();
  };

  // Filtered Incident Reports (Excludes reports that have already been converted to official Disciplinary Records)
  const activeReports = reports.filter((rep) => !rep.linkedRecordId && rep.status !== 'SANCTIONED');

  const filteredReports = activeReports.filter((rep) => {
    const matchesSearch =
      (rep.reportedStudentName || '').toLowerCase().includes(reportSearchQuery.toLowerCase()) ||
      (rep.reportedStudentId || '').toLowerCase().includes(reportSearchQuery.toLowerCase()) ||
      (rep.reporterName || '').toLowerCase().includes(reportSearchQuery.toLowerCase()) ||
      (rep.incidentType || '').toLowerCase().includes(reportSearchQuery.toLowerCase()) ||
      (rep.location || '').toLowerCase().includes(reportSearchQuery.toLowerCase()) ||
      (rep.description || '').toLowerCase().includes(reportSearchQuery.toLowerCase());

    const matchesStatus = reportStatusFilter === 'ALL' || rep.status === reportStatusFilter;
    const matchesType = reportTypeFilter === 'ALL' || rep.incidentType === reportTypeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  // Filtered Disciplinary Records
  const filteredRecords = records.filter((rec) => {
    const matchesSearch =
      (rec.studentName || '').toLowerCase().includes(recordSearchQuery.toLowerCase()) ||
      (rec.studentId || '').toLowerCase().includes(recordSearchQuery.toLowerCase()) ||
      (rec.offenseType || '').toLowerCase().includes(recordSearchQuery.toLowerCase()) ||
      (rec.sanction || '').toLowerCase().includes(recordSearchQuery.toLowerCase()) ||
      (rec.remarks || '').toLowerCase().includes(recordSearchQuery.toLowerCase());

    const recStatus = rec.status || 'SANCTIONED';
    const matchesStatus = recordStatusFilter === 'ALL' || recStatus === recordStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const pendingReportsCount = activeReports.filter(
    (r) => r.status === 'SUBMITTED' || r.status === 'UNDER_INVESTIGATION'
  ).length;

  const activeSanctionsCount = records.filter((r) => (r.status || 'SANCTIONED') === 'SANCTIONED').length;

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-300 rounded-2xl">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider">
                Disciplinary Records & Incident Management
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Review student-submitted incident reports, conduct investigations, and issue official disciplinary sanctions
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-2">
            <div className="px-3.5 py-1.5 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-2xl flex items-center gap-2 text-xs">
              <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400" />
              <span className="text-red-950 dark:text-red-200 font-extrabold">{pendingReportsCount} Pending Reports</span>
            </div>
            <div className="px-3.5 py-1.5 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-center gap-2 text-xs">
              <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span className="text-amber-950 dark:text-amber-200 font-extrabold">{activeSanctionsCount} Active Sanctions</span>
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 pt-4 w-full">
          <button
            onClick={() => setActiveTab('reports')}
            className={`w-full sm:w-auto px-2 sm:px-4 py-2 sm:py-2.5 text-[11px] sm:text-xs font-black rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-1 sm:gap-2 text-center ${
              activeTab === 'reports'
                ? 'bg-red-600 text-white shadow-md shadow-red-500/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="whitespace-nowrap">Incident Reports</span>
            <span
              className={`px-1.5 sm:px-2 py-0.5 text-[10px] font-black rounded-full shrink-0 ${
                activeTab === 'reports' ? 'bg-white text-red-700' : 'bg-red-100 text-red-700'
              }`}
            >
              {activeReports.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('records')}
            className={`w-full sm:w-auto px-2 sm:px-4 py-2 sm:py-2.5 text-[11px] sm:text-xs font-black rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-1 sm:gap-2 text-center ${
              activeTab === 'records'
                ? 'bg-red-600 text-white shadow-md shadow-red-500/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="whitespace-nowrap">Official Records</span>
            <span
              className={`px-1.5 sm:px-2 py-0.5 text-[10px] font-black rounded-full shrink-0 ${
                activeTab === 'records' ? 'bg-white text-red-700' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {records.length}
            </span>
          </button>
        </div>
      </div>

      {/* TAB 1: STUDENT INCIDENT REPORTS */}
      {activeTab === 'reports' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-4">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                Submitted Incident Reports by Students
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {filteredReports.length} incident reports match filters
              </p>
            </div>

            {/* Filter Bar */}
            <div className="grid grid-cols-2 sm:flex sm:flex-nowrap items-center gap-2 w-full xl:w-auto">
              <div className="col-span-2 sm:col-span-1 relative flex-1 sm:w-52 md:w-60 min-w-0">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={reportSearchQuery}
                  onChange={(e) => setReportSearchQuery(e.target.value)}
                  placeholder="Search student, reporter, location..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <select
                value={reportTypeFilter}
                onChange={(e) => setReportTypeFilter(e.target.value)}
                className="col-span-1 w-full sm:w-auto shrink-0 px-2.5 sm:px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500 truncate text-left"
              >
                <option value="ALL">All Incident Types</option>
                {INCIDENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <select
                value={reportStatusFilter}
                onChange={(e) => setReportStatusFilter(e.target.value)}
                className="col-span-1 w-full sm:w-auto shrink-0 px-2.5 sm:px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500 truncate text-left"
              >
                <option value="ALL">All Statuses</option>
                <option value="SUBMITTED">Submitted (New)</option>
                <option value="UNDER_INVESTIGATION">Under Investigation</option>
                <option value="SANCTIONED">Sanctioned (Guilty)</option>
                <option value="RESOLVED">Resolved</option>
                <option value="DISMISSED">Dismissed</option>
              </select>
            </div>
          </div>

          {/* Reports Grid/List */}
          {filteredReports.length === 0 ? (
            <div className="py-12 text-center bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
              <AlertTriangle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-600 dark:text-slate-400">No incident reports found.</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Adjust filters or search query to find records.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredReports.map((rep) => {
                const isUnderInvest = rep.status === 'UNDER_INVESTIGATION';
                const isSanctioned = rep.status === 'SANCTIONED';
                const isSubmitted = rep.status === 'SUBMITTED';

                return (
                  <div
                    key={rep.id}
                    className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl flex flex-col justify-between gap-3 hover:border-red-300 dark:hover:border-red-700 transition-all shadow-2xs"
                  >
                    <div className="space-y-2">
                      {/* Badge & Status Row */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 text-[10px] font-black rounded-lg uppercase tracking-wider bg-red-100 dark:bg-red-950/80 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800">
                          {rep.incidentType}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 text-[9px] font-black rounded-full border ${
                            isSanctioned
                              ? 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 border-purple-300'
                              : isUnderInvest
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300 animate-pulse'
                              : isSubmitted
                              ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border-blue-300'
                              : rep.status === 'RESOLVED'
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-300'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-300'
                          }`}
                        >
                          {rep.status.replace('_', ' ')}
                        </span>
                      </div>

                      {/* Reported Student Details */}
                      <div>
                        <div className="text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase">
                          Reported Student:
                        </div>
                        <h4 className="text-xs font-black text-slate-900 dark:text-white">
                          {rep.reportedStudentName}
                          {rep.reportedStudentId ? ` (${rep.reportedStudentId})` : ''}
                        </h4>
                        {(rep.reportedStudentCourse || rep.reportedStudentYearLevel) && (
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">
                            {rep.reportedStudentCourse} {rep.reportedStudentYearLevel ? `• ${rep.reportedStudentYearLevel}` : ''}
                          </p>
                        )}
                      </div>

                      {/* Location & Time */}
                      <div className="flex items-center gap-3 text-[10px] text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1 font-semibold">
                          <MapPin className="w-3 h-3 text-red-500 shrink-0" />
                          {rep.location}
                        </span>
                        <span className="flex items-center gap-1 font-mono">
                          <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                          {new Date(rep.submittedAt).toLocaleDateString()} @{' '}
                          {new Date(rep.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Description Snippet */}
                      <p className="text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 line-clamp-2 leading-relaxed">
                        {rep.description}
                      </p>

                      {/* Reported By & Action Taken Row */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px]">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Reported By</span>
                          <span className="inline-flex items-center gap-1 font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                            {rep.isAnonymousReporter || rep.reporterRole === 'Anonymous Reporter' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[10px] border border-emerald-200 dark:border-emerald-800">
                                <Shield className="w-3 h-3 text-emerald-600" />
                                Anonymous Reporter
                              </span>
                            ) : (
                              <>
                                <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-semibold">
                                  {rep.reporterRole || 'Student'}
                                </span>
                                <span className="truncate">{rep.reporterName}</span>
                              </>
                            )}
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Action Taken</span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold text-[10px] border border-amber-200 dark:border-amber-800 mt-0.5">
                            <Tag className="w-3 h-3 text-amber-600" />
                            {rep.actionTaken === 'Others' && rep.actionTakenOther
                              ? rep.actionTakenOther
                              : rep.actionTaken || 'Verbal Warning Issued'}
                          </span>
                        </div>
                      </div>

                      {rep.evidenceFileName && (
                        <div className="flex items-center gap-1 text-[10px] text-blue-600 dark:text-blue-400 font-bold">
                          <Paperclip className="w-3 h-3" /> Evidence Attached: {rep.evidenceFileName}
                        </div>
                      )}

                      {/* Investigation Note Preview if any */}
                      {rep.investigationNotes && (
                        <div className="p-2 bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-xl text-[10px] text-amber-900 dark:text-amber-200">
                          <span className="font-black block uppercase">Admin Note:</span>
                          <span className="line-clamp-1">{rep.investigationNotes}</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                      <button
                        onClick={() => handleOpenReportReview(rep)}
                        className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Review & Investigate
                      </button>

                      <button
                        onClick={() => setConfirmArchiveReport(rep)}
                        className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition-colors cursor-pointer"
                        title="Archive Incident Report"
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: OFFICIAL DISCIPLINARY RECORDS LOG */}
      {activeTab === 'records' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                Official Disciplinary Records Log
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Official sanction orders issued against students ({filteredRecords.length} records)
              </p>
            </div>

            {/* Filter Bar */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={recordSearchQuery}
                  onChange={(e) => setRecordSearchQuery(e.target.value)}
                  placeholder="Search student, offense, sanction..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <select
                value={recordStatusFilter}
                onChange={(e) => setRecordStatusFilter(e.target.value)}
                className="px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800"
              >
                <option value="ALL">All Statuses</option>
                <option value="SANCTIONED">Sanctioned (Active)</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
          </div>

          {/* Records List */}
          {filteredRecords.length === 0 ? (
            <div className="py-12 text-center bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
              <ShieldAlert className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-600 dark:text-slate-400">No disciplinary records found.</p>
              <p className="text-[11px] text-slate-400 mt-0.5">All student records are clean or match no active filter.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRecords.map((rec) => {
                const recStatus = rec.status || 'SANCTIONED';
                const isCompleted = recStatus === 'COMPLETED';

                return (
                  <div
                    key={rec.id}
                    className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 text-[9px] font-black bg-red-100 dark:bg-red-950/80 text-red-800 dark:text-red-300 rounded border border-red-200 dark:border-red-800 uppercase tracking-wider">
                          {rec.offenseType}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 text-[9px] font-black rounded-full border ${
                            isCompleted
                              ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-300'
                              : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border-amber-300 animate-pulse'
                          }`}
                        >
                          {isCompleted ? 'COMPLETED' : 'SANCTIONED (ACTIVE)'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">Date Logged: {rec.dateLogged}</span>
                      </div>

                      <h4 className="text-xs font-black text-slate-900 dark:text-white">
                        {rec.studentName}{' '}
                        <span className="text-slate-500 font-mono text-[11px]">({rec.studentId})</span>
                      </h4>

                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1">{rec.description}</p>

                      <div className="p-2 bg-red-50/70 dark:bg-red-950/40 border border-red-100 dark:border-red-900/60 rounded-xl text-xs space-y-0.5">
                        <span className="text-[10px] font-black text-red-900 dark:text-red-300 uppercase">
                          Assigned Sanction:
                        </span>
                        <p className="font-bold text-red-700 dark:text-red-400 text-xs">{rec.sanction}</p>
                      </div>

                      {/* Reported By & Action Taken Row in Record List */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px]">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Reported By</span>
                          <span className="inline-flex items-center gap-1 font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                            {rec.reportedBy === 'Anonymous Reporter' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[10px] border border-emerald-200 dark:border-emerald-800">
                                <Shield className="w-3 h-3 text-emerald-600" />
                                Anonymous Reporter
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-semibold">
                                {rec.reportedBy || 'Student'}
                              </span>
                            )}
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Action Taken</span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold text-[10px] border border-amber-200 dark:border-amber-800 mt-0.5">
                            <Tag className="w-3 h-3 text-amber-600" />
                            {rec.actionTaken === 'Others' && rec.actionTakenOther
                              ? rec.actionTakenOther
                              : rec.actionTaken || 'Verbal Warning Issued'}
                          </span>
                        </div>
                      </div>

                      {rec.remarks && (
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 italic">
                          Remarks: {rec.remarks}
                        </p>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setSelectedRecord(rec)}
                        className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs rounded-xl border border-slate-300 dark:border-slate-600 transition-colors flex items-center gap-1 cursor-pointer shadow-xs"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>

                      <button
                        onClick={() => setConfirmArchiveRecord(rec)}
                        className="px-2.5 py-1.5 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-700 dark:text-amber-300 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1 border border-amber-200 dark:border-amber-800"
                        title="Archive Record"
                      >
                        <Archive className="w-3.5 h-3.5" /> Archive
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: REVIEW & INVESTIGATE REPORT MODAL */}
      {selectedReport && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedReport(null)}
          title={`Incident Report Review - #${selectedReport.id}`}
          subtitle={`Submitted on ${new Date(selectedReport.submittedAt).toLocaleString()}`}
          maxWidth="xl"
        >
          <div className="space-y-4 p-2 text-xs">
            {/* Header badges */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-500 dark:text-slate-400">Incident Category:</span>
                <span className="px-2.5 py-1 text-[10px] font-black rounded-lg uppercase bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800">
                  {selectedReport.incidentType}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-500 dark:text-slate-400">Current Status:</span>
                <span className="px-2.5 py-1 text-[10px] font-black rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  {selectedReport.status.replace('_', ' ')}
                </span>
              </div>
            </div>

            {/* Two-Column Information Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Reported Student Details */}
              <div className="p-3.5 bg-red-50/60 dark:bg-red-950/40 rounded-2xl border border-red-200 dark:border-red-900/60 space-y-1">
                <span className="text-[10px] font-black text-red-900 dark:text-red-300 uppercase tracking-wider block">
                  Reported Student (Alleged Offender)
                </span>
                <h4 className="text-sm font-black text-slate-900 dark:text-white">
                  {selectedReport.reportedStudentName}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Student ID: <strong>{selectedReport.reportedStudentId || 'Not provided'}</strong>
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Course & Year: <strong>{selectedReport.reportedStudentCourse || 'N/A'} - {selectedReport.reportedStudentYearLevel || 'N/A'}</strong>
                </p>
              </div>

              {/* Reporter Details */}
              <div className="p-3.5 bg-blue-50/60 dark:bg-blue-950/40 rounded-2xl border border-blue-200 dark:border-blue-900/60 space-y-1">
                <span className="text-[10px] font-black text-blue-900 dark:text-blue-300 uppercase tracking-wider block">
                  Reported By (Reporter / Complainant)
                </span>
                {selectedReport.isAnonymousReporter || selectedReport.reporterRole === 'Anonymous Reporter' ? (
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-xs rounded-lg border border-emerald-300 dark:border-emerald-800">
                      <Shield className="w-3.5 h-3.5 text-emerald-600" />
                      Anonymous Reporter (Protected Identity)
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Reporter identity is protected by Student Affairs policy.
                    </p>
                  </div>
                ) : (
                  <>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white">
                      {selectedReport.reporterName}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Role: <strong>{selectedReport.reporterRole || 'Student'}</strong>
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      ID Number: <strong>{selectedReport.reporterStudentId}</strong>
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Course & Year: <strong>{selectedReport.reporterCourse} - {selectedReport.reporterYearLevel}</strong>
                    </p>
                    {selectedReport.reporterContactNumber && (
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        Contact: <strong>{selectedReport.reporterContactNumber}</strong>
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Action Taken & Location Card */}
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase block">Action Taken</span>
                <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold text-xs border border-amber-200 dark:border-amber-800">
                  <Tag className="w-3 h-3 text-amber-600" />
                  {selectedReport.actionTaken === 'Others' && selectedReport.actionTakenOther
                    ? selectedReport.actionTakenOther
                    : selectedReport.actionTaken || 'Verbal Warning Issued'}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase block">Campus Location</span>
                <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  {selectedReport.location}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase block">Auto-Generated Timestamp</span>
                <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  {new Date(selectedReport.submittedAt).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Incident Description */}
            <div>
              <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase block mb-1">
                Incident Description & Narrative
              </span>
              <div className="p-3.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 leading-relaxed text-slate-800 dark:text-slate-200">
                {selectedReport.description}
              </div>
            </div>

            {/* Evidence details if any */}
            {selectedReport.evidenceFileName && (
              <div className="p-3.5 bg-indigo-50/60 dark:bg-indigo-950/40 rounded-2xl border border-indigo-200 dark:border-indigo-900/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Paperclip className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <span className="font-bold text-indigo-900 dark:text-indigo-200 block text-xs">
                      Attached Evidence: {selectedReport.evidenceFileName}
                    </span>
                    <span className="text-[10px] text-indigo-700 dark:text-indigo-300">
                      Uploaded by reporter during submission
                    </span>
                  </div>
                </div>
                <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/70 text-indigo-800 dark:text-indigo-200 text-[10px] font-bold rounded-md">
                  Verified File
                </span>
              </div>
            )}

            {/* Investigation Notes & Case Status Controls */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
              <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-blue-600" /> OSAS Admin Investigation & Action
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Update Report Status *
                  </label>
                  <select
                    value={investigationStatus}
                    onChange={(e) => setInvestigationStatus(e.target.value as DisciplinaryReportStatus)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold"
                  >
                    <option value="SUBMITTED">SUBMITTED (Pending Review)</option>
                    <option value="UNDER_INVESTIGATION">UNDER INVESTIGATION</option>
                    <option value="SANCTIONED">SANCTIONED (Violation Established)</option>
                    <option value="RESOLVED">RESOLVED (No Action / Settled)</option>
                    <option value="DISMISSED">DISMISSED (Invalid / Unproven)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Investigation Notes / Findings:
                </label>
                <textarea
                  rows={3}
                  value={investigationNotes}
                  onChange={(e) => setInvestigationNotes(e.target.value)}
                  placeholder="Record interview notes, witness statements, CCTV confirmation, guidance counsel feedback..."
                  className="w-full p-3 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={handleSaveInvestigation}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" /> Save Investigation Notes & Status
                </button>

                {/* Create Disciplinary Record button when violation is proven/established */}
                <button
                  type="button"
                  onClick={() => handleOpenCreateRecordModal(selectedReport)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5 uppercase tracking-wider"
                >
                  <AlertOctagon className="w-4 h-4" /> Create Disciplinary Record
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL 2: CREATE OFFICIAL DISCIPLINARY RECORD FROM REPORT */}
      {isCreatingRecord && recordTargetReport && (
        <Modal
          isOpen={true}
          onClose={() => setIsCreatingRecord(false)}
          title={`Issue Disciplinary Sanction - ${recordStudentName}`}
          subtitle={`Linked to Incident Report #${recordTargetReport.id}`}
          maxWidth="lg"
        >
          <form onSubmit={handleSaveDisciplinaryRecord} className="space-y-4 p-2 text-xs">
            <div className="p-3 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-2xl text-red-900 dark:text-red-200 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
              <p className="font-semibold text-xs leading-relaxed">
                Saving this record will officially record this violation onto the student&apos;s disciplinary history and automatically appear under the student&apos;s &quot;My Disciplinary Records&quot;.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Student Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={recordStudentName}
                  onChange={(e) => setRecordStudentName(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Student ID Number *
                </label>
                <input
                  type="text"
                  required
                  value={recordStudentId}
                  onChange={(e) => setRecordStudentId(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Offense Type / Category *
                </label>
                <select
                  value={recordOffenseType}
                  onChange={(e) => setRecordOffenseType(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                >
                  {INCIDENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                  <option value="Minor Offense - ID Tag Violation">Minor Offense - ID Tag Violation</option>
                  <option value="Minor Offense - Class Disruption">Minor Offense - Class Disruption</option>
                  <option value="Major Offense - Academic Dishonesty">Major Offense - Academic Dishonesty</option>
                  <option value="Major Offense - Physical Altercation">Major Offense - Physical Altercation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Initial Status *
                </label>
                <select
                  value={recordInitialStatus}
                  onChange={(e) => setRecordInitialStatus(e.target.value as 'SANCTIONED' | 'COMPLETED')}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                >
                  <option value="SANCTIONED">SANCTIONED (Active / Pending Sanction)</option>
                  <option value="COMPLETED">COMPLETED (Sanction Served)</option>
                </select>
              </div>
            </div>

            {/* Reported By & Action Taken Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Reported By *
                </label>
                <select
                  value={recordReportedBy}
                  onChange={(e) => setRecordReportedBy(e.target.value as DisciplinaryReporterRole)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                >
                  {REPORTER_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
                {recordReportedBy === 'Anonymous Reporter' && (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold mt-1 flex items-center gap-1">
                    <Shield className="w-3 h-3" /> Anonymous Reporter identity is protected.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Action Taken *
                </label>
                <select
                  value={recordActionTaken}
                  onChange={(e) => setRecordActionTaken(e.target.value as DisciplinaryActionTaken)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                >
                  {ACTION_TAKEN_OPTIONS.map((action) => (
                    <option key={action} value={action}>
                      {action}
                    </option>
                  ))}
                </select>
                {recordActionTaken === 'Others' && (
                  <input
                    type="text"
                    required
                    value={recordActionTakenOther}
                    onChange={(e) => setRecordActionTakenOther(e.target.value)}
                    placeholder="Specify action taken..."
                    className="w-full mt-1 px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Violation Details & Incident Summary *
              </label>
              <textarea
                rows={2}
                required
                value={recordDescription}
                onChange={(e) => setRecordDescription(e.target.value)}
                className="w-full p-3 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Imposed Sanction / Disciplinary Action *
              </label>
              <input
                type="text"
                required
                value={recordSanction}
                onChange={(e) => setRecordSanction(e.target.value)}
                placeholder="e.g. 15 Hours Campus Service + Guidance Counseling"
                className="w-full px-3.5 py-2 text-xs border border-red-300 dark:border-red-700 rounded-xl bg-white dark:bg-slate-800 text-red-700 dark:text-red-400 font-bold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Start Date *
                </label>
                <input
                  type="date"
                  required
                  value={recordStartDate}
                  onChange={(e) => setRecordStartDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  End / Completion Date *
                </label>
                <input
                  type="date"
                  required
                  value={recordEndDate}
                  onChange={(e) => setRecordEndDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Official Remarks & Administrative Notes
              </label>
              <textarea
                rows={2}
                value={recordRemarks}
                onChange={(e) => setRecordRemarks(e.target.value)}
                placeholder="Additional stipulations, hearing details, or conditions..."
                className="w-full p-3 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setIsCreatingRecord(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5 uppercase tracking-wider"
              >
                <CheckCircle2 className="w-4 h-4" /> Save & Issue Disciplinary Record
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL 3: VIEW DETAILED DISCIPLINARY RECORD MODAL */}
      {selectedRecord && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedRecord(null)}
          title={`Disciplinary Violation Record - ${selectedRecord.studentName}`}
          subtitle={`Record ID: ${selectedRecord.id}`}
          maxWidth="md"
        >
          <div className="space-y-3 p-2 text-xs">
            <div className="flex items-center justify-between p-3 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="font-bold text-slate-700 dark:text-slate-300">Case Status</span>
              <span
                className={`px-3 py-1 text-xs font-black rounded-full ${
                  (selectedRecord.status || 'SANCTIONED') === 'COMPLETED'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                }`}
              >
                {(selectedRecord.status || 'SANCTIONED') === 'COMPLETED' ? 'COMPLETED' : 'SANCTIONED (ACTIVE)'}
              </span>
            </div>

            <div className="p-3 bg-red-50 dark:bg-red-950/50 rounded-xl border border-red-200 dark:border-red-900/60 space-y-1">
              <span className="font-bold text-red-900 dark:text-red-300 uppercase text-[10px]">Offense Category</span>
              <p className="font-black text-red-800 dark:text-red-300 text-sm">{selectedRecord.offenseType}</p>
            </div>

            <div>
              <span className="font-bold text-slate-500 uppercase text-[10px]">Student Details</span>
              <p className="font-bold text-slate-900 dark:text-white">
                {selectedRecord.studentName} (ID: {selectedRecord.studentId})
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Reported By</span>
                <span className="inline-flex items-center gap-1 font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                  {selectedRecord.reportedBy === 'Anonymous Reporter' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[10px] border border-emerald-200 dark:border-emerald-800">
                      <Shield className="w-3 h-3 text-emerald-600" />
                      Anonymous Reporter
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-semibold">
                      {selectedRecord.reportedBy || 'Student'}
                    </span>
                  )}
                </span>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Action Taken</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold text-[10px] border border-amber-200 dark:border-amber-800 mt-0.5">
                  <Tag className="w-3 h-3 text-amber-600" />
                  {selectedRecord.actionTaken === 'Others' && selectedRecord.actionTakenOther
                    ? selectedRecord.actionTakenOther
                    : selectedRecord.actionTaken || 'Verbal Warning Issued'}
                </span>
              </div>
            </div>

            <div>
              <span className="font-bold text-slate-500 uppercase text-[10px]">Incident Description</span>
              <p className="text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200 dark:border-slate-700 leading-relaxed mt-1">
                {selectedRecord.description}
              </p>
            </div>

            <div>
              <span className="font-bold text-slate-500 uppercase text-[10px]">Imposed Sanction</span>
              <p className="font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-3 rounded-xl border border-red-100 dark:border-red-900/60 mt-1">
                {selectedRecord.sanction}
              </p>
            </div>

            {/* Toggle Status Buttons */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-2">
              <span className="font-bold text-slate-700 dark:text-slate-300 block">Update Case Status:</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleStatusChangeForRecord(selectedRecord.id, 'SANCTIONED')}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                    (selectedRecord.status || 'SANCTIONED') === 'SANCTIONED'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" /> Set Sanctioned (Active)
                </button>
                <button
                  onClick={() => handleStatusChangeForRecord(selectedRecord.id, 'COMPLETED')}
                  className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                    selectedRecord.status === 'COMPLETED'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Set Completed
                </button>
              </div>
            </div>

            <div className="pt-2 text-[10px] text-slate-400 flex justify-between">
              <span>Date Logged: {selectedRecord.dateLogged}</span>
              <span>Issued By: {selectedRecord.issuedBy}</span>
            </div>
          </div>
        </Modal>
      )}

      {/* CONFIRM ARCHIVE REPORT MODAL */}
      {confirmArchiveReport && (
        <ConfirmModal
          isOpen={true}
          onClose={() => setConfirmArchiveReport(null)}
          onConfirm={() => {
            archiveDisciplinaryReport(confirmArchiveReport.id, 'Dr. Maria Santos (Admin)');
            setConfirmArchiveReport(null);
            if (selectedReport?.id === confirmArchiveReport.id) {
              setSelectedReport(null);
            }
            refreshAllData();
          }}
          title="Archive Incident Report"
          message={`Sigurado ka ba na gusto mong i-archive ang incident report #${confirmArchiveReport.id} laban kay "${confirmArchiveReport.reportedStudentName}"?`}
          confirmText="Yes, Archive Report"
          confirmVariant="warning"
        />
      )}

      {/* CONFIRM ARCHIVE RECORD MODAL */}
      {confirmArchiveRecord && (
        <ConfirmModal
          isOpen={true}
          onClose={() => setConfirmArchiveRecord(null)}
          onConfirm={() => {
            deleteDisciplinaryRecord(confirmArchiveRecord.id, 'Avliccon Alpuerto (Admin)');
            setConfirmArchiveRecord(null);
            if (selectedRecord?.id === confirmArchiveRecord.id) {
              setSelectedRecord(null);
            }
            refreshAllData();
          }}
          title="Archive Disciplinary Record"
          message={`Sigurado ka ba na gusto mong i-archive ang disciplinary record para kay "${confirmArchiveRecord.studentName}"?`}
          confirmText="Yes, Archive Record"
          confirmVariant="warning"
        />
      )}
    </div>
  );
};
