import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  InterventionRecord,
  InterventionReferrerType,
  InterventionReasonType,
  InterventionStrategyType,
  InterventionStatus,
  User,
} from '../../types';
import {
  getInterventionRecords,
  addInterventionRecord,
  updateInterventionRecord,
  archiveInterventionRecord,
  getUsers,
} from '../../services/storage';
import { CollegeLogo } from '../common/CollegeLogo';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  HeartHandshake,
  Plus,
  Search,
  Filter,
  Eye,
  Printer,
  Archive,
  CheckCircle2,
  Clock,
  AlertCircle,
  User as UserIcon,
  Calendar,
  Phone,
  MapPin,
  GraduationCap,
  FileText,
  CheckSquare,
  Square,
  ArrowRight,
  Sparkles,
  RefreshCw,
  X,
  Edit3,
  SlidersHorizontal,
} from 'lucide-react';

interface InterventionModuleProps {
  currentUser?: User;
}

const REASON_OPTIONS: InterventionReasonType[] = [
  'Academic Concerns',
  'Behavioral Issues',
  'Mental Health Concerns',
  'Financial Concerns',
  'Family Problems',
  'Substance Use',
  'Attendance/Absenteeism',
  'Peer Conflict',
  'Others',
];

const STRATEGY_OPTIONS: InterventionStrategyType[] = [
  'Academic Advising',
  'Counseling Services',
  'Referral to Guidance Counselor',
  'Peer Mediation',
  'Parent/Guardian Conference',
  'Financial Assistance Referral',
  'Monitoring and Follow-up',
  'Others',
];

const REFERRER_OPTIONS: InterventionReferrerType[] = [
  'Faculty',
  'Counselor',
  'Parents/Guardian',
  'Self',
  'Peer',
  'Others',
];

export const InterventionModule: React.FC<InterventionModuleProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'records' | 'new-form'>('records');
  const [records, setRecords] = useState<InterventionRecord[]>([]);
  const [students, setStudents] = useState<User[]>([]);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterReason, setFilterReason] = useState<string>('ALL');
  const [filterReferrer, setFilterReferrer] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Modals
  const [selectedRecord, setSelectedRecord] = useState<InterventionRecord | null>(null);
  const [printRecord, setPrintRecord] = useState<InterventionRecord | null>(null);
  const [editRecord, setEditRecord] = useState<InterventionRecord | null>(null);
  const [archiveConfirmRecord, setArchiveConfirmRecord] = useState<InterventionRecord | null>(null);

  // Form State
  const [studentSearchInput, setStudentSearchInput] = useState('');
  const [showStudentSuggestions, setShowStudentSuggestions] = useState(false);
  const [selectedStudentUser, setSelectedStudentUser] = useState<User | null>(null);

  // Form Fields
  const [studentId, setStudentId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [course, setCourse] = useState('');
  const [yearLevel, setYearLevel] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [address, setAddress] = useState('');

  const [dateOfReferral, setDateOfReferral] = useState(new Date().toISOString().split('T')[0]);
  const [referredBy, setReferredBy] = useState<InterventionReferrerType>('Faculty');
  const [referredByOther, setReferredByOther] = useState('');
  const [nameOfReferrer, setNameOfReferrer] = useState('');
  const [relationshipToStudent, setRelationshipToStudent] = useState('');

  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [reasonsOther, setReasonsOther] = useState('');
  const [descriptionOfConcerns, setDescriptionOfConcerns] = useState('');

  const [selectedStrategies, setSelectedStrategies] = useState<string[]>([]);
  const [strategiesOther, setStrategiesOther] = useState('');
  const [nextSteps, setNextSteps] = useState('');
  const [responsibleParties, setResponsibleParties] = useState('');
  const [status, setStatus] = useState<InterventionStatus>('ACTIVE');

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load Data
  const loadData = () => {
    setRecords(getInterventionRecords('ADMIN'));
    const allUsers = getUsers();
    setStudents(allUsers.filter((u) => u.role === 'STUDENT'));
  };

  useEffect(() => {
    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  // Filtered Student Suggestions for Auto-population
  const studentSuggestions = useMemo(() => {
    if (!studentSearchInput.trim()) return [];
    const q = studentSearchInput.toLowerCase().trim();
    return students.filter(
      (s) =>
        (s.studentId && s.studentId.toLowerCase().includes(q)) ||
        s.fullName.toLowerCase().includes(q) ||
        (s.course && s.course.toLowerCase().includes(q))
    ).slice(0, 6);
  }, [students, studentSearchInput]);

  // Handle Select Student from Auto-complete
  const handleSelectStudent = (student: User) => {
    setSelectedStudentUser(student);
    setStudentSearchInput(`${student.fullName} (${student.studentId || 'No ID'})`);
    setStudentId(student.studentId || student.id);
    setStudentName(student.fullName);
    setCourse(student.course || 'BS Information Technology');
    setYearLevel(student.yearLevel || '1st Year');
    setContactNumber(student.contactNumber || '09171234567');
    setAddress(student.address || 'Davao City, Philippines');
    setShowStudentSuggestions(false);
    setFormError(null);
  };

  const handleClearSelectedStudent = () => {
    setSelectedStudentUser(null);
    setStudentSearchInput('');
    setStudentId('');
    setStudentName('');
    setCourse('');
    setYearLevel('');
    setContactNumber('');
    setAddress('');
  };

  // Toggle Checkboxes for Reasons
  const toggleReason = (reason: string) => {
    setSelectedReasons((prev) =>
      prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason]
    );
  };

  // Toggle Checkboxes for Strategies
  const toggleStrategy = (strategy: string) => {
    setSelectedStrategies((prev) =>
      prev.includes(strategy) ? prev.filter((s) => s !== strategy) : [...prev, strategy]
    );
  };

  // Reset Form
  const resetForm = () => {
    handleClearSelectedStudent();
    setDateOfReferral(new Date().toISOString().split('T')[0]);
    setReferredBy('Faculty');
    setReferredByOther('');
    setNameOfReferrer('');
    setRelationshipToStudent('');
    setSelectedReasons([]);
    setReasonsOther('');
    setDescriptionOfConcerns('');
    setSelectedStrategies([]);
    setStrategiesOther('');
    setNextSteps('');
    setResponsibleParties('');
    setStatus('ACTIVE');
    setFormError(null);
  };

  // Submit New Intervention Record
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!studentName.trim() || !studentId.trim()) {
      setFormError('Please select or enter valid Student Information (Student ID and Full Name are required).');
      return;
    }

    if (selectedReasons.length === 0 && !reasonsOther.trim()) {
      setFormError('Please select at least one Reason for Intervention.');
      return;
    }

    if (selectedReasons.includes('Others') && !reasonsOther.trim()) {
      setFormError('Please specify the other reason for intervention.');
      return;
    }

    if (!descriptionOfConcerns.trim()) {
      setFormError('Please provide a Description of Concerns.');
      return;
    }

    if (selectedStrategies.length === 0 && !strategiesOther.trim()) {
      setFormError('Please select at least one Intervention Strategy Implemented.');
      return;
    }

    if (selectedStrategies.includes('Others') && !strategiesOther.trim()) {
      setFormError('Please specify the other intervention strategy.');
      return;
    }

    if (!nextSteps.trim() || !responsibleParties.trim()) {
      setFormError('Please fill out the Follow-up Plan (Next Steps & Responsible Parties).');
      return;
    }

    setIsSubmitting(true);
    try {
      const createdByName = currentUser?.fullName || 'OSAS Administrator';
      addInterventionRecord(
        {
          studentId: studentId.trim(),
          studentName: studentName.trim(),
          course: course.trim() || 'N/A',
          yearLevel: yearLevel.trim() || 'N/A',
          contactNumber: contactNumber.trim() || 'N/A',
          address: address.trim() || 'N/A',
          dateOfReferral,
          referredBy,
          referredByOther: referredBy === 'Others' ? referredByOther.trim() : undefined,
          nameOfReferrer: nameOfReferrer.trim() || undefined,
          relationshipToStudent: relationshipToStudent.trim() || undefined,
          reasons: selectedReasons,
          reasonsOther: selectedReasons.includes('Others') ? reasonsOther.trim() : undefined,
          descriptionOfConcerns: descriptionOfConcerns.trim(),
          strategies: selectedStrategies,
          strategiesOther: selectedStrategies.includes('Others') ? strategiesOther.trim() : undefined,
          nextSteps: nextSteps.trim(),
          responsibleParties: responsibleParties.trim(),
          status,
        },
        createdByName
      );

      resetForm();
      loadData();
      setActiveTab('records');
    } catch (err: any) {
      setFormError(err.message || 'An error occurred while saving the record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Archive Record
  const handleArchive = (record: InterventionRecord) => {
    const adminName = currentUser?.fullName || 'OSAS Administrator';
    archiveInterventionRecord(record.id, adminName);
    setArchiveConfirmRecord(null);
    setSelectedRecord(null);
    loadData();
  };

  // Filtered Records
  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        rec.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.referredBy.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (rec.nameOfReferrer && rec.nameOfReferrer.toLowerCase().includes(searchQuery.toLowerCase())) ||
        rec.reasons.some((r) => r.toLowerCase().includes(searchQuery.toLowerCase())) ||
        rec.descriptionOfConcerns.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesReason =
        filterReason === 'ALL' || rec.reasons.includes(filterReason);

      const matchesReferrer =
        filterReferrer === 'ALL' || rec.referredBy === filterReferrer;

      const matchesStatus =
        filterStatus === 'ALL' || rec.status === filterStatus;

      return matchesSearch && matchesReason && matchesReferrer && matchesStatus;
    });
  }, [records, searchQuery, filterReason, filterReferrer, filterStatus]);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: records.length,
      active: records.filter((r) => r.status === 'ACTIVE').length,
      followUp: records.filter((r) => r.status === 'FOLLOW_UP_REQUIRED').length,
      resolved: records.filter((r) => r.status === 'RESOLVED').length,
    };
  }, [records]);

  // Trigger Native Print
  const handlePrintSlip = (record: InterventionRecord) => {
    setPrintRecord(record);
  };

  const getStatusBadge = (recStatus: InterventionStatus) => {
    switch (recStatus) {
      case 'ACTIVE':
        return (
          <span className="px-2.5 py-1 text-[11px] font-black uppercase tracking-wider rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800 flex items-center gap-1.5 w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
            Active Case
          </span>
        );
      case 'FOLLOW_UP_REQUIRED':
        return (
          <span className="px-2.5 py-1 text-[11px] font-black uppercase tracking-wider rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800 flex items-center gap-1.5 w-fit">
            <Clock className="w-3 h-3 text-amber-600" />
            Follow-up Required
          </span>
        );
      case 'RESOLVED':
        return (
          <span className="px-2.5 py-1 text-[11px] font-black uppercase tracking-wider rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5 w-fit">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Resolved
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800/80 rounded-2xl text-red-600 dark:text-red-400">
            <HeartHandshake className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Student Intervention Module
              </h2>
              <span className="px-2.5 py-0.5 text-[10px] font-black tracking-wider uppercase bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 rounded-full border border-red-200 dark:border-red-800">
                OSAS Guidance & Support
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Comprehensive student referral, behavioral assessment, counseling strategies, and academic follow-up management.
            </p>
          </div>
        </div>

        {/* Quick Tabs & Action */}
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto justify-end w-full sm:w-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('records');
              resetForm();
            }}
            className={`px-4 py-2.5 text-xs font-black rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'records'
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-md'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Intervention Records ({records.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('new-form');
            }}
            className={`px-4 py-2.5 text-xs font-black rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-md ${
              activeTab === 'new-form'
                ? 'bg-red-600 text-white ring-2 ring-red-400 ring-offset-2 dark:ring-offset-slate-900'
                : 'bg-red-600 hover:bg-red-700 text-white'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>New Intervention Record</span>
          </button>
        </div>
      </div>

      {/* TAB 1: INTERVENTION RECORDS LIST & VAULT */}
      {activeTab === 'records' && (
        <div className="space-y-6">
          {/* Summary Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-bold mb-1">
                <span>Total Recorded Cases</span>
                <HeartHandshake className="w-4 h-4 text-slate-400" />
              </div>
              <p className="text-2xl font-black text-slate-900 dark:text-white">{stats.total}</p>
            </div>

            <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 rounded-2xl border border-blue-100 dark:border-blue-900/40 shadow-2xs">
              <div className="flex items-center justify-between text-blue-700 dark:text-blue-300 text-xs font-bold mb-1">
                <span>Active Interventions</span>
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
              </div>
              <p className="text-2xl font-black text-blue-900 dark:text-blue-100">{stats.active}</p>
            </div>

            <div className="p-4 bg-amber-50/50 dark:bg-amber-950/20 rounded-2xl border border-amber-100 dark:border-amber-900/40 shadow-2xs">
              <div className="flex items-center justify-between text-amber-700 dark:text-amber-300 text-xs font-bold mb-1">
                <span>Follow-up Required</span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-2xl font-black text-amber-900 dark:text-amber-100">{stats.followUp}</p>
            </div>

            <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-100 dark:border-emerald-900/40 shadow-2xs">
              <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-1">
                <span>Resolved & Closed</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-black text-emerald-900 dark:text-emerald-100">{stats.resolved}</p>
            </div>
          </div>

          {/* Search and Filters Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="Search student, ID, referrer, reason..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              {/* Reason Filter */}
              <div>
                <select
                  value={filterReason}
                  onChange={(e) => setFilterReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="ALL">All Reasons for Intervention</option>
                  {REASON_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              {/* Referrer Filter */}
              <div>
                <select
                  value={filterReferrer}
                  onChange={(e) => setFilterReferrer(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="ALL">All Referrer Types</option>
                  {REFERRER_OPTIONS.map((ref) => (
                    <option key={ref} value={ref}>
                      Referred by: {ref}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200 font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="ACTIVE">Active Cases</option>
                  <option value="FOLLOW_UP_REQUIRED">Follow-up Required</option>
                  <option value="RESOLVED">Resolved Cases</option>
                </select>
              </div>
            </div>

            {/* Records List Display */}
            {filteredRecords.length === 0 ? (
              <div className="py-14 text-center space-y-3">
                <HeartHandshake className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  No intervention records found.
                </p>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  {searchQuery || filterReason !== 'ALL' || filterReferrer !== 'ALL' || filterStatus !== 'ALL'
                    ? 'No records match your selected filter criteria.'
                    : 'Click "New Intervention Record" to log your first case referral.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-5 bg-slate-50/70 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl transition-all shadow-2xs hover:shadow-md space-y-4"
                  >
                    {/* Top Row: Student info & Status */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200/60 dark:border-slate-700/60">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 flex items-center justify-center font-black text-sm">
                          {rec.studentName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-black text-slate-900 dark:text-white">
                              {rec.studentName}
                            </h3>
                            <span className="font-mono text-[11px] px-2 py-0.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded font-bold">
                              ID: {rec.studentId}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {rec.course} • {rec.yearLevel}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        {getStatusBadge(rec.status)}
                      </div>
                    </div>

                    {/* Middle Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      {/* Column 1: Referral Meta */}
                      <div className="p-3 bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                          Referral Information
                        </span>
                        <div className="text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1.5">
                          <UserIcon className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span>Referred By: <strong className="text-slate-900 dark:text-white">{rec.referredBy === 'Others' ? rec.referredByOther || 'Others' : rec.referredBy}</strong></span>
                        </div>
                        {rec.nameOfReferrer && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            Name: {rec.nameOfReferrer} ({rec.relationshipToStudent || 'Referrer'})
                          </div>
                        )}
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>Date of Referral: <strong>{rec.dateOfReferral}</strong></span>
                        </div>
                      </div>

                      {/* Column 2: Reasons */}
                      <div className="p-3 bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                          Reasons for Intervention
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {rec.reasons.map((reason) => (
                            <span
                              key={reason}
                              className="px-2 py-0.5 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 rounded text-[10px] font-bold border border-red-200/60 dark:border-red-800/40"
                            >
                              {reason === 'Others' && rec.reasonsOther ? `Other: ${rec.reasonsOther}` : reason}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Column 3: Strategies */}
                      <div className="p-3 bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                          Intervention Strategies
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {rec.strategies.map((strat) => (
                            <span
                              key={strat}
                              className="px-2 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 rounded text-[10px] font-bold border border-blue-200/60 dark:border-blue-800/40"
                            >
                              {strat === 'Others' && rec.strategiesOther ? `Other: ${rec.strategiesOther}` : strat}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Concern Description Excerpt */}
                    <div className="text-xs bg-white dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700/60 text-slate-600 dark:text-slate-300 italic line-clamp-2">
                      "{rec.descriptionOfConcerns}"
                    </div>

                    {/* Bottom Actions Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                      <span className="text-[10px] text-slate-400">
                        Logged on: {new Date(rec.createdAt).toLocaleDateString()} by {rec.createdBy}
                      </span>

                      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => setSelectedRecord(rec)}
                          className="w-full sm:w-auto min-h-[38px] px-3 py-2 sm:py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-slate-200 dark:border-slate-700"
                        >
                          <Eye className="w-3.5 h-3.5 text-blue-500" />
                          <span>View Details</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditRecord(rec)}
                          className="w-full sm:w-auto min-h-[38px] px-3 py-2 sm:py-1.5 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-200 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-amber-200 dark:border-amber-800"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                          <span>Update Status</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePrintSlip(rec)}
                          className="w-full sm:w-auto min-h-[38px] px-3 py-2 sm:py-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-indigo-200 dark:border-indigo-800"
                        >
                          <Printer className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Print Slip</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setArchiveConfirmRecord(rec)}
                          className="w-full sm:w-auto min-h-[38px] px-3 py-2 sm:py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/60 dark:hover:bg-red-900/60 text-red-700 dark:text-red-300 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-red-200 dark:border-red-800"
                        >
                          <Archive className="w-3.5 h-3.5 text-red-600" />
                          <span>Archive</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: INTERVENTION REFERRAL & CASE LOGGING FORM */}
      {activeTab === 'new-form' && (
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-8">
          {/* Form Header */}
          <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-red-600 dark:text-red-400">
                Official OSAS Guidance Instrument
              </span>
              <h3 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
                Student Intervention & Referral Form
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Please complete all 6 sections below to officially log a student intervention case.
              </p>
            </div>
          </div>

          {formError && (
            <div className="p-4 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-2xl text-red-800 dark:text-red-200 text-xs font-bold flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitForm} className="space-y-8">
            {/* SECTION 1: STUDENT INFORMATION (WITH AUTO-POPULATION) */}
            <div className="p-6 bg-slate-50/80 dark:bg-slate-800/40 rounded-3xl border border-slate-200 dark:border-slate-700/80 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center font-black text-xs">
                    1
                  </div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                    Student Information *
                  </h4>
                </div>
                {selectedStudentUser && (
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Student Auto-Populated
                  </span>
                )}
              </div>

              {/* Student Lookup Searchbox */}
              <div className="relative">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Search by Student ID or Full Name (Auto-populate from Database) *
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={studentSearchInput}
                    onChange={(e) => {
                      setStudentSearchInput(e.target.value);
                      setShowStudentSuggestions(true);
                    }}
                    onFocus={() => setShowStudentSuggestions(true)}
                    placeholder="Type student name or ID (e.g., Juan Dela Cruz, 2024-0101)..."
                    className="w-full pl-10 pr-10 py-2.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white font-bold focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                  {studentSearchInput && (
                    <button
                      type="button"
                      onClick={handleClearSelectedStudent}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Suggestions Dropdown */}
                {showStudentSuggestions && studentSuggestions.length > 0 && (
                  <div className="absolute z-20 top-full left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
                    <div className="p-2 bg-slate-50 dark:bg-slate-800/80 text-[10px] font-black uppercase tracking-wider text-slate-400">
                      Matching Students in Database (Click to Auto-fill)
                    </div>
                    {studentSuggestions.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectStudent(s)}
                        className="w-full px-4 py-2.5 text-left text-xs hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">
                            {s.fullName}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            ID: {s.studentId || s.id} • {s.course || 'BSIT'} ({s.yearLevel || '1st Year'})
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-red-600 dark:text-red-400 uppercase">
                          Select ➔
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Populated / Editable Student Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Student ID Number * {selectedStudentUser && <span className="text-emerald-600 font-semibold">(Read-Only)</span>}
                  </label>
                  <input
                    type="text"
                    required
                    readOnly={Boolean(selectedStudentUser)}
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g. 2024-0101"
                    className={`w-full px-3.5 py-2 text-xs border rounded-xl font-mono font-bold transition-colors ${
                      selectedStudentUser
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                        : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-300 dark:border-slate-600'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Student Full Name * {selectedStudentUser && <span className="text-emerald-600 font-semibold">(Read-Only)</span>}
                  </label>
                  <input
                    type="text"
                    required
                    readOnly={Boolean(selectedStudentUser)}
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Full name of student..."
                    className={`w-full px-3.5 py-2 text-xs border rounded-xl font-bold transition-colors ${
                      selectedStudentUser
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                        : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-300 dark:border-slate-600'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Course / Academic Program * {selectedStudentUser && <span className="text-emerald-600 font-semibold">(Read-Only)</span>}
                  </label>
                  <input
                    type="text"
                    required
                    readOnly={Boolean(selectedStudentUser)}
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    placeholder="e.g. BS Information Technology"
                    className={`w-full px-3.5 py-2 text-xs border rounded-xl transition-colors ${
                      selectedStudentUser
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                        : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-300 dark:border-slate-600'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Year Level * {selectedStudentUser && <span className="text-emerald-600 font-semibold">(Read-Only)</span>}
                  </label>
                  <input
                    type="text"
                    required
                    readOnly={Boolean(selectedStudentUser)}
                    value={yearLevel}
                    onChange={(e) => setYearLevel(e.target.value)}
                    placeholder="e.g. 3rd Year"
                    className={`w-full px-3.5 py-2 text-xs border rounded-xl transition-colors ${
                      selectedStudentUser
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                        : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-300 dark:border-slate-600'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Contact Number * {selectedStudentUser && <span className="text-emerald-600 font-semibold">(Read-Only)</span>}
                  </label>
                  <input
                    type="text"
                    required
                    readOnly={Boolean(selectedStudentUser)}
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="e.g. 09171234567"
                    className={`w-full px-3.5 py-2 text-xs border rounded-xl transition-colors ${
                      selectedStudentUser
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                        : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-300 dark:border-slate-600'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Complete Address * {selectedStudentUser && <span className="text-emerald-600 font-semibold">(Read-Only)</span>}
                  </label>
                  <input
                    type="text"
                    required
                    readOnly={Boolean(selectedStudentUser)}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. Brgy. San Jose, City Proper"
                    className={`w-full px-3.5 py-2 text-xs border rounded-xl transition-colors ${
                      selectedStudentUser
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                        : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-300 dark:border-slate-600'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* SECTION 2: REFERRAL INFORMATION */}
            <div className="p-6 bg-slate-50/80 dark:bg-slate-800/40 rounded-3xl border border-slate-200 dark:border-slate-700/80 space-y-5">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center font-black text-xs">
                  2
                </div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                  Referral Information *
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                {/* Auto Date of Referral (Non-editable) */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 h-5 flex items-center">
                    Date of Referral (Auto / Current) *
                  </label>
                  <input
                    type="date"
                    required
                    readOnly
                    value={dateOfReferral}
                    title="Date of Referral is auto-set to current date and non-editable"
                    className="w-full h-10 px-3.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold cursor-not-allowed"
                  />
                </div>

                {/* Referred By Dropdown */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 h-5 flex items-center">
                    Referred By *
                  </label>
                  <select
                    value={referredBy}
                    onChange={(e) => setReferredBy(e.target.value as InterventionReferrerType)}
                    className="w-full h-10 px-3.5 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold cursor-pointer focus:ring-2 focus:ring-red-500 focus:outline-none"
                  >
                    {REFERRER_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Name of Referrer */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 h-5 flex items-center">
                    Name of Referrer (Optional)
                  </label>
                  <input
                    type="text"
                    value={nameOfReferrer}
                    onChange={(e) => setNameOfReferrer(e.target.value)}
                    placeholder="e.g. Prof. Ricardo Gomez"
                    className="w-full h-10 px-3.5 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>

                {/* Relationship to Student */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 h-5 flex items-center">
                    Relationship to Student
                  </label>
                  <input
                    type="text"
                    value={relationshipToStudent}
                    onChange={(e) => setRelationshipToStudent(e.target.value)}
                    placeholder="e.g. Program Adviser, Parent, Friend"
                    className="w-full h-10 px-3.5 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Conditional "Please Specify" for Referred By Others */}
              {referredBy === 'Others' && (
                <div className="p-3 bg-red-50 dark:bg-red-950/40 rounded-xl border border-red-200 dark:border-red-800">
                  <label className="block text-xs font-bold text-red-900 dark:text-red-200 mb-1">
                    Please Specify Referrer *
                  </label>
                  <input
                    type="text"
                    required
                    value={referredByOther}
                    onChange={(e) => setReferredByOther(e.target.value)}
                    placeholder="Specify other referrer source (e.g. Community Leader, Clinic Nurse, Dorm Manager)..."
                    className="w-full px-3.5 py-2 text-xs border border-red-300 dark:border-red-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              )}
            </div>

            {/* SECTION 3: REASON FOR INTERVENTION (CHECKBOXES) */}
            <div className="p-6 bg-slate-50/80 dark:bg-slate-800/40 rounded-3xl border border-slate-200 dark:border-slate-700/80 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center font-black text-xs">
                    3
                  </div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                    Reason for Intervention *
                  </h4>
                </div>
                <span className="text-[11px] text-slate-400 font-bold">
                  (Select one or multiple options)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {REASON_OPTIONS.map((reason) => {
                  const isChecked = selectedReasons.includes(reason);
                  return (
                    <label
                      key={reason}
                      className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer select-none ${
                        isChecked
                          ? 'bg-red-50 dark:bg-red-950/50 border-red-300 dark:border-red-700 text-red-900 dark:text-red-100 shadow-2xs'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleReason(reason)}
                        className="w-4 h-4 mt-0.5 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer"
                      />
                      <span className="text-xs font-bold leading-tight">{reason}</span>
                    </label>
                  );
                })}
              </div>

              {/* Conditional Specify Other Reason */}
              {selectedReasons.includes('Others') && (
                <div className="p-3.5 bg-red-50/60 dark:bg-red-950/30 rounded-2xl border border-red-200 dark:border-red-800 space-y-1">
                  <label className="block text-xs font-bold text-red-900 dark:text-red-200">
                    Specify Other Reason for Intervention *
                  </label>
                  <input
                    type="text"
                    required
                    value={reasonsOther}
                    onChange={(e) => setReasonsOther(e.target.value)}
                    placeholder="Enter specific concern or reason..."
                    className="w-full px-3.5 py-2 text-xs border border-red-300 dark:border-red-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              )}
            </div>

            {/* SECTION 4: DESCRIPTION OF CONCERNS */}
            <div className="p-6 bg-slate-50/80 dark:bg-slate-800/40 rounded-3xl border border-slate-200 dark:border-slate-700/80 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center font-black text-xs">
                  4
                </div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                  Description of Concerns *
                </h4>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Detailed Narrative / Case Background / Behavioral Observations *
                </label>
                <textarea
                  rows={5}
                  required
                  value={descriptionOfConcerns}
                  onChange={(e) => setDescriptionOfConcerns(e.target.value)}
                  placeholder="Provide a comprehensive narrative describing the student's situation, observed behaviors, academic indicators, critical triggers, and any previous informal interventions conducted..."
                  className="w-full p-4 text-xs border border-slate-300 dark:border-slate-600 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:outline-none leading-relaxed"
                />
              </div>
            </div>

            {/* SECTION 5: INTERVENTION STRATEGIES IMPLEMENTED (CHECKBOXES) */}
            <div className="p-6 bg-slate-50/80 dark:bg-slate-800/40 rounded-3xl border border-slate-200 dark:border-slate-700/80 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center font-black text-xs">
                    5
                  </div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                    Intervention Strategies Implemented *
                  </h4>
                </div>
                <span className="text-[11px] text-slate-400 font-bold">
                  (Select one or multiple strategies)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {STRATEGY_OPTIONS.map((strategy) => {
                  const isChecked = selectedStrategies.includes(strategy);
                  return (
                    <label
                      key={strategy}
                      className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer select-none ${
                        isChecked
                          ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-300 dark:border-blue-700 text-blue-900 dark:text-blue-100 shadow-2xs'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleStrategy(strategy)}
                        className="w-4 h-4 mt-0.5 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                      />
                      <span className="text-xs font-bold leading-tight">{strategy}</span>
                    </label>
                  );
                })}
              </div>

              {/* Conditional Specify Other Strategy */}
              {selectedStrategies.includes('Others') && (
                <div className="p-3.5 bg-blue-50/60 dark:bg-blue-950/30 rounded-2xl border border-blue-200 dark:border-blue-800 space-y-1">
                  <label className="block text-xs font-bold text-blue-900 dark:text-blue-200">
                    Specify Other Intervention Strategy *
                  </label>
                  <input
                    type="text"
                    required
                    value={strategiesOther}
                    onChange={(e) => setStrategiesOther(e.target.value)}
                    placeholder="Enter customized intervention strategy applied..."
                    className="w-full px-3.5 py-2 text-xs border border-blue-300 dark:border-blue-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              )}
            </div>

            {/* SECTION 6: FOLLOW-UP PLAN */}
            <div className="p-6 bg-slate-50/80 dark:bg-slate-800/40 rounded-3xl border border-slate-200 dark:border-slate-700/80 space-y-5">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center font-black text-xs">
                  6
                </div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                  Follow-up Plan & Status *
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Next Steps & Action Points *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={nextSteps}
                    onChange={(e) => setNextSteps(e.target.value)}
                    placeholder="e.g. Schedule bi-weekly counseling check-ins; monitor mid-term examination marks; connect with peer tutor..."
                    className="w-full p-3 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Responsible Parties *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={responsibleParties}
                    onChange={(e) => setResponsibleParties(e.target.value)}
                    placeholder="e.g. Guidance Counselor, Academic Program Chair, Class Adviser, Student, Parents"
                    className="w-full p-3 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Initial Case Status */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Initial Case Status
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setStatus('ACTIVE')}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      status === 'ACTIVE'
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Active Case
                  </button>

                  <button
                    type="button"
                    onClick={() => setStatus('FOLLOW_UP_REQUIRED')}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      status === 'FOLLOW_UP_REQUIRED'
                        ? 'bg-amber-600 text-white border-amber-600 shadow-md'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Follow-up Required
                  </button>

                  <button
                    type="button"
                    onClick={() => setStatus('RESOLVED')}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      status === 'RESOLVED'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Resolved / Completed
                  </button>
                </div>
              </div>
            </div>

            {/* Form Submit Button */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-3 text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-2xl transition-colors cursor-pointer"
              >
                Clear Form
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-black rounded-2xl shadow-lg shadow-red-500/20 transition-all uppercase tracking-wider flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? 'Saving to Database...' : 'Save Intervention Record'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-8">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 rounded-2xl">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    Intervention Case Details
                  </h3>
                  <p className="text-[11px] text-slate-500">Record ID: {selectedRecord.id}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-300 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs max-h-[70vh] overflow-y-auto">
              {/* Student Summary */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    Student Profile
                  </span>
                  {getStatusBadge(selectedRecord.status)}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <div>
                    <span className="text-slate-400 text-[10px] block">Full Name:</span>
                    <strong className="text-slate-900 dark:text-white">{selectedRecord.studentName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Student ID:</span>
                    <strong className="font-mono text-slate-900 dark:text-white">{selectedRecord.studentId}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Course & Year:</span>
                    <span>{selectedRecord.course} - {selectedRecord.yearLevel}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Contact:</span>
                    <span>{selectedRecord.contactNumber}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 text-[10px] block">Address:</span>
                    <span>{selectedRecord.address}</span>
                  </div>
                </div>
              </div>

              {/* Referral Info */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  Referral Details
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <div>
                    <span className="text-slate-400 text-[10px] block">Date of Referral:</span>
                    <strong>{selectedRecord.dateOfReferral}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Referred By:</span>
                    <strong>{selectedRecord.referredBy === 'Others' ? selectedRecord.referredByOther : selectedRecord.referredBy}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Referrer Name:</span>
                    <span>{selectedRecord.nameOfReferrer || 'Not specified'}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 text-[10px] block">Relationship:</span>
                    <span>{selectedRecord.relationshipToStudent || 'Not specified'}</span>
                  </div>
                </div>
              </div>

              {/* Reasons & Strategies */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-red-50/50 dark:bg-red-950/20 rounded-2xl border border-red-100 dark:border-red-900/40 space-y-2">
                  <span className="text-[10px] font-black uppercase text-red-800 dark:text-red-300 tracking-wider">
                    Identified Reasons
                  </span>
                  <ul className="space-y-1">
                    {selectedRecord.reasons.map((r) => (
                      <li key={r} className="flex items-center gap-1.5 font-bold text-red-950 dark:text-red-200">
                        <CheckSquare className="w-3.5 h-3.5 text-red-600 shrink-0" />
                        <span>{r === 'Others' && selectedRecord.reasonsOther ? `Other: ${selectedRecord.reasonsOther}` : r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 rounded-2xl border border-blue-100 dark:border-blue-900/40 space-y-2">
                  <span className="text-[10px] font-black uppercase text-blue-800 dark:text-blue-300 tracking-wider">
                    Strategies Implemented
                  </span>
                  <ul className="space-y-1">
                    {selectedRecord.strategies.map((s) => (
                      <li key={s} className="flex items-center gap-1.5 font-bold text-blue-950 dark:text-blue-200">
                        <CheckSquare className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>{s === 'Others' && selectedRecord.strategiesOther ? `Other: ${selectedRecord.strategiesOther}` : s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Concern Narrative */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  Description of Concerns
                </span>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {selectedRecord.descriptionOfConcerns}
                </div>
              </div>

              {/* Follow-up Plan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    Next Steps
                  </span>
                  <p className="text-slate-800 dark:text-slate-200 font-medium">
                    {selectedRecord.nextSteps}
                  </p>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    Responsible Parties
                  </span>
                  <p className="text-slate-800 dark:text-slate-200 font-medium">
                    {selectedRecord.responsibleParties}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const rec = selectedRecord;
                    setSelectedRecord(null);
                    handlePrintSlip(rec);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Official Slip</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPDATE STATUS MODAL */}
      {editRecord && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-amber-500" />
                <span>Update Intervention Status</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditRecord(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-300">
              Updating case status for <strong>{editRecord.studentName}</strong> ({editRecord.studentId}).
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Case Status
              </label>
              <select
                value={editRecord.status}
                onChange={(e) =>
                  setEditRecord({ ...editRecord, status: e.target.value as InterventionStatus })
                }
                className="w-full px-3.5 py-2.5 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold cursor-pointer"
              >
                <option value="ACTIVE">ACTIVE (Ongoing counseling & monitoring)</option>
                <option value="FOLLOW_UP_REQUIRED">FOLLOW_UP_REQUIRED (Pending milestone check)</option>
                <option value="RESOLVED">RESOLVED (Intervention successfully closed)</option>
              </select>

              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 pt-2">
                Follow-up Notes / Progress Updates
              </label>
              <textarea
                rows={3}
                value={editRecord.nextSteps}
                onChange={(e) => setEditRecord({ ...editRecord, nextSteps: e.target.value })}
                className="w-full p-3 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setEditRecord(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const adminName = currentUser?.fullName || 'OSAS Administrator';
                  updateInterventionRecord(
                    editRecord.id,
                    {
                      status: editRecord.status,
                      nextSteps: editRecord.nextSteps,
                    },
                    adminName
                  );
                  setEditRecord(null);
                  loadData();
                }}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-black rounded-xl shadow-md cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ARCHIVE CONFIRMATION MODAL */}
      {archiveConfirmRecord && (
        <ConfirmModal
          isOpen={true}
          onClose={() => setArchiveConfirmRecord(null)}
          onConfirm={() => {
            handleArchive(archiveConfirmRecord);
            setArchiveConfirmRecord(null);
          }}
          title="Archive Intervention Record"
          message={`Sigurado ka ba na gusto mong i-archive ang intervention record para kay "${archiveConfirmRecord.studentName}" (${archiveConfirmRecord.studentId})? Ito ay ililipat sa System Settings Archive Vault.`}
          confirmText="Yes, archive records"
          cancelText="Cancel"
          type="danger"
          icon="trash"
        />
      )}

      {/* PRINT PREVIEW MODAL */}
      {printRecord && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-slate-900 rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 p-8 space-y-6 my-8 print:p-0 print:border-none print:shadow-none">
            {/* Modal Controls (Hidden in Print) */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 print:hidden">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-indigo-600" />
                <span className="font-black text-sm">Official Intervention Slip Print Preview</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Print Document
                </button>
                <button
                  type="button"
                  onClick={() => setPrintRecord(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Printable Document Body */}
            <div className="space-y-6 p-4 border border-slate-200 rounded-2xl bg-white">
              {/* Institutional Header */}
              <div className="text-center pb-4 border-b-2 border-slate-900 space-y-1">
                <div className="flex items-center justify-center gap-3 mb-2">
                  <CollegeLogo className="w-12 h-12" />
                  <div>
                    <h1 className="text-base font-black uppercase tracking-wider text-slate-900">
                      Davao Central College
                    </h1>
                    <p className="text-xs font-bold text-slate-700 uppercase">
                      Office of Student Affairs and Services (OSAS)
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Guidance and Counseling Center • Student Support Services
                    </p>
                  </div>
                </div>
                <h2 className="text-sm font-black uppercase tracking-widest bg-slate-900 text-white py-1 px-4 rounded inline-block">
                  Student Intervention & Case Referral Record
                </h2>
              </div>

              {/* Section 1: Student & Referral Data */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="space-y-1 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="font-black text-[10px] uppercase text-slate-500">Student Profile</p>
                  <p><strong>Full Name:</strong> {printRecord.studentName}</p>
                  <p><strong>Student ID:</strong> {printRecord.studentId}</p>
                  <p><strong>Program & Year:</strong> {printRecord.course} - {printRecord.yearLevel}</p>
                  <p><strong>Contact Number:</strong> {printRecord.contactNumber}</p>
                  <p><strong>Address:</strong> {printRecord.address}</p>
                </div>

                <div className="space-y-1 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="font-black text-[10px] uppercase text-slate-500">Referral Details</p>
                  <p><strong>Date of Referral:</strong> {printRecord.dateOfReferral}</p>
                  <p><strong>Referred By:</strong> {printRecord.referredBy === 'Others' ? printRecord.referredByOther : printRecord.referredBy}</p>
                  <p><strong>Name of Referrer:</strong> {printRecord.nameOfReferrer || 'N/A'}</p>
                  <p><strong>Relationship:</strong> {printRecord.relationshipToStudent || 'N/A'}</p>
                  <p><strong>Case Status:</strong> <span className="font-bold uppercase text-red-600">{printRecord.status}</span></p>
                </div>
              </div>

              {/* Section 2: Reasons Checklist */}
              <div className="space-y-1.5 text-xs">
                <p className="font-black text-[11px] uppercase tracking-wider text-slate-700">
                  Identified Reasons for Intervention:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  {REASON_OPTIONS.map((reason) => {
                    const isChecked = printRecord.reasons.includes(reason);
                    return (
                      <div key={reason} className="flex items-center gap-1.5 text-[11px]">
                        <span className="font-bold text-xs">{isChecked ? '☒' : '☐'}</span>
                        <span className={isChecked ? 'font-bold text-slate-900' : 'text-slate-500'}>
                          {reason === 'Others' && printRecord.reasonsOther ? `Other: ${printRecord.reasonsOther}` : reason}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 3: Description Narrative */}
              <div className="space-y-1 text-xs">
                <p className="font-black text-[11px] uppercase tracking-wider text-slate-700">
                  Description of Concerns / Clinical Observations:
                </p>
                <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 whitespace-pre-wrap leading-relaxed">
                  {printRecord.descriptionOfConcerns}
                </p>
              </div>

              {/* Section 4: Strategies Implemented */}
              <div className="space-y-1.5 text-xs">
                <p className="font-black text-[11px] uppercase tracking-wider text-slate-700">
                  Intervention Strategies Implemented:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  {STRATEGY_OPTIONS.map((strategy) => {
                    const isChecked = printRecord.strategies.includes(strategy);
                    return (
                      <div key={strategy} className="flex items-center gap-1.5 text-[11px]">
                        <span className="font-bold text-xs">{isChecked ? '☒' : '☐'}</span>
                        <span className={isChecked ? 'font-bold text-slate-900' : 'text-slate-500'}>
                          {strategy === 'Others' && printRecord.strategiesOther ? `Other: ${printRecord.strategiesOther}` : strategy}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 5: Follow-up Plan */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <p className="font-black text-[10px] uppercase text-slate-500">Next Steps & Action Points</p>
                  <p>{printRecord.nextSteps}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <p className="font-black text-[10px] uppercase text-slate-500">Responsible Parties</p>
                  <p>{printRecord.responsibleParties}</p>
                </div>
              </div>

              {/* Signatures Block */}
              <div className="grid grid-cols-3 gap-6 pt-10 text-center text-xs">
                <div>
                  <div className="border-b border-slate-900 pb-1 font-bold">
                    {currentUser?.fullName || 'OSAS Guidance Counselor'}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase">Guidance Counselor / Admin</p>
                </div>

                <div>
                  <div className="border-b border-slate-900 pb-1 font-bold">
                    {printRecord.studentName}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase">Student Conforme</p>
                </div>

                <div>
                  <div className="border-b border-slate-900 pb-1 font-bold">
                    Dr. Maria Santos, RGC, LPT
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase">OSAS Director / Head</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
