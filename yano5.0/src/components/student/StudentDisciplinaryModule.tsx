import React, { useState, useEffect } from 'react';
import {
  User,
  IncidentType,
  DisciplinaryReport,
  DisciplinaryReporterRole,
  DisciplinaryActionTaken,
} from '../../types';
import {
  getDisciplinaryRecords,
  getDisciplinaryReports,
  submitDisciplinaryReport,
} from '../../services/storage';
import {
  ShieldCheck,
  AlertOctagon,
  FileText,
  Send,
  Calendar,
  MapPin,
  Clock,
  User as UserIcon,
  Paperclip,
  CheckCircle2,
  AlertCircle,
  FolderOpen,
  Eye,
  Info,
  Sparkles,
  Shield,
  Tag,
} from 'lucide-react';

interface StudentDisciplinaryModuleProps {
  user: User;
}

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

export const StudentDisciplinaryModule: React.FC<StudentDisciplinaryModuleProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'submit' | 'my-reports' | 'my-records'>('submit');

  const studentIdVal = user.studentId || user.id;

  // Disciplinary records against this student
  const [myRecords, setMyRecords] = useState(() =>
    getDisciplinaryRecords('STUDENT').filter((r) => r.studentId === studentIdVal)
  );

  // Reports filed by this student
  const [myReports, setMyReports] = useState<DisciplinaryReport[]>(() =>
    getDisciplinaryReports().filter((r) => r.reporterStudentId === studentIdVal)
  );

  // Form State
  const [reporterRole, setReporterRole] = useState<DisciplinaryReporterRole>('Student');
  const [contactNumber, setContactNumber] = useState(user.contactNumber || '');
  const [reportedStudentName, setReportedStudentName] = useState('');
  const [reportedStudentId, setReportedStudentId] = useState('');
  const [reportedStudentCourse, setReportedStudentCourse] = useState('');
  const [reportedStudentYearLevel, setReportedStudentYearLevel] = useState('');
  const [incidentType, setIncidentType] = useState<IncidentType>('Tobacco/Nicotine use');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [actionTaken, setActionTaken] = useState<DisciplinaryActionTaken>('Verbal Warning Issued');
  const [actionTakenOther, setActionTakenOther] = useState('');
  const [evidenceFileName, setEvidenceFileName] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [declarationAccepted, setDeclarationAccepted] = useState(false);

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isAnonymous = reporterRole === 'Anonymous Reporter';

  // Auto-generated current date & time representation
  const [currentTimestamp, setCurrentTimestamp] = useState(() => new Date().toLocaleString());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTimestamp(new Date().toLocaleString());
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const refreshAllData = () => {
    setMyRecords(getDisciplinaryRecords('STUDENT').filter((r) => r.studentId === studentIdVal));
    setMyReports(getDisciplinaryReports().filter((r) => r.reporterStudentId === studentIdVal));
  };

  useEffect(() => {
    window.addEventListener('osas_storage_updated', refreshAllData);
    window.addEventListener('storage', refreshAllData);
    return () => {
      window.removeEventListener('osas_storage_updated', refreshAllData);
      window.removeEventListener('storage', refreshAllData);
    };
  }, [user, studentIdVal]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEvidenceFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEvidenceUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClearFile = () => {
    setEvidenceFileName('');
    setEvidenceUrl('');
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!reportedStudentName.trim()) {
      setFormError('Please enter the name of the reported student or group.');
      return;
    }

    if (!location.trim()) {
      setFormError('Please specify the campus location of the incident.');
      return;
    }

    if (!description.trim() || description.trim().length < 10) {
      setFormError('Please provide a descriptive explanation of what occurred (minimum 10 characters).');
      return;
    }

    if (actionTaken === 'Others' && !actionTakenOther.trim()) {
      setFormError('Please specify the custom Action Taken.');
      return;
    }

    if (!declarationAccepted) {
      setFormError('You must check the declaration box confirming the accuracy and good faith of your report.');
      return;
    }

    setIsSubmitting(true);

    try {
      submitDisciplinaryReport(
        {
          reportedStudentName,
          reportedStudentId: reportedStudentId.trim() || undefined,
          reportedStudentCourse: reportedStudentCourse.trim() || undefined,
          reportedStudentYearLevel: reportedStudentYearLevel.trim() || undefined,
          incidentType,
          description,
          location,
          reporterRole,
          isAnonymousReporter: isAnonymous,
          actionTaken,
          actionTakenOther: actionTaken === 'Others' ? actionTakenOther.trim() : undefined,
          evidenceFileName: evidenceFileName || undefined,
          evidenceUrl: evidenceUrl || undefined,
          contactNumber: isAnonymous ? undefined : contactNumber.trim() || undefined,
          declarationAccepted: true,
        },
        user
      );

      // Reset form
      setReportedStudentName('');
      setReportedStudentId('');
      setReportedStudentCourse('');
      setReportedStudentYearLevel('');
      setDescription('');
      setLocation('');
      setReporterRole('Student');
      setActionTaken('Verbal Warning Issued');
      setActionTakenOther('');
      setEvidenceFileName('');
      setEvidenceUrl('');
      setDeclarationAccepted(false);

      refreshAllData();
      setActiveTab('my-reports');
    } catch (err: any) {
      setFormError(err.message || 'Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-300 rounded-2xl">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider">
                Student Disciplinary & Incident Services
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Submit confidential incident reports, monitor investigation updates, and view your official conduct records
              </p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="grid grid-cols-3 sm:flex sm:items-center gap-1.5 sm:gap-2 w-full lg:w-auto">
            <button
              onClick={() => setActiveTab('submit')}
              className={`w-full sm:w-auto px-1.5 sm:px-4 py-2 sm:py-2.5 text-[11px] sm:text-xs font-black rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-1 sm:gap-2 text-center ${
                activeTab === 'submit'
                  ? 'bg-red-600 text-white shadow-md shadow-red-500/20'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden whitespace-nowrap">Submit</span>
              <span className="hidden sm:inline whitespace-nowrap">Submit Incident Report</span>
            </button>

            <button
              onClick={() => setActiveTab('my-reports')}
              className={`w-full sm:w-auto px-1.5 sm:px-4 py-2 sm:py-2.5 text-[11px] sm:text-xs font-black rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-1 sm:gap-2 text-center ${
                activeTab === 'my-reports'
                  ? 'bg-red-600 text-white shadow-md shadow-red-500/20'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden whitespace-nowrap">Reports</span>
              <span className="hidden sm:inline whitespace-nowrap">My Reports</span>
              <span
                className={`px-1.5 sm:px-2 py-0.5 text-[10px] font-black rounded-full shrink-0 ${
                  activeTab === 'my-reports' ? 'bg-white text-red-700' : 'bg-red-100 text-red-700'
                }`}
              >
                {myReports.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('my-records')}
              className={`w-full sm:w-auto px-1.5 sm:px-4 py-2 sm:py-2.5 text-[11px] sm:text-xs font-black rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-1 sm:gap-2 text-center ${
                activeTab === 'my-records'
                  ? 'bg-red-600 text-white shadow-md shadow-red-500/20'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden whitespace-nowrap">Records</span>
              <span className="hidden sm:inline whitespace-nowrap">My Disciplinary Records</span>
              <span
                className={`px-1.5 sm:px-2 py-0.5 text-[10px] font-black rounded-full shrink-0 ${
                  activeTab === 'my-records'
                    ? 'bg-white text-red-700'
                    : myRecords.length > 0
                    ? 'bg-red-100 text-red-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {myRecords.length}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: SUBMIT INCIDENT REPORT FORM */}
      {activeTab === 'submit' && (
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="p-2 bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-300 rounded-xl">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                OSAS Incident & Violation Reporting Form
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Reports are treated with strict confidentiality and routed directly to OSAS Admin for investigation
              </p>
            </div>
          </div>

          {formError && (
            <div className="p-4 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-2xl text-red-800 dark:text-red-200 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitReport} className="space-y-6">
            {/* Section 1: Reporter Information */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                  <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                    Reporter Information
                  </h4>
                </div>

                {/* Reported By Dropdown */}
                <div className="flex items-center gap-2">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    Reported By:
                  </label>
                  <select
                    value={reporterRole}
                    onChange={(e) => setReporterRole(e.target.value as DisciplinaryReporterRole)}
                    className="px-3 py-1.5 text-xs font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-slate-900 dark:text-white cursor-pointer focus:ring-2 focus:ring-red-500"
                  >
                    {REPORTER_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Conditional Display: If Anonymous Reporter is selected, hide personal name & display Anonymous banner */}
              {isAnonymous ? (
                <div className="p-4 bg-slate-900 text-white dark:bg-slate-950 rounded-2xl border border-slate-800 flex items-center gap-3">
                  <div className="p-2.5 bg-slate-800 rounded-xl text-emerald-400">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-black text-white flex items-center gap-2">
                      <span>Anonymous Reporter Protected</span>
                      <span className="px-2 py-0.5 text-[9px] font-black uppercase bg-emerald-500/20 text-emerald-300 rounded-md border border-emerald-500/30">
                        Identity Hidden
                      </span>
                    </h5>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                      Your name, student ID, and contact details are automatically hidden. This report will be tagged and filed as &quot;Anonymous Reporter&quot;.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                        Student ID Number (Read-Only)
                      </label>
                      <input
                        type="text"
                        disabled
                        value={studentIdVal}
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-mono font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                        Full Name (Read-Only)
                      </label>
                      <input
                        type="text"
                        disabled
                        value={user.fullName}
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                        Course & Year Level (Read-Only)
                      </label>
                      <input
                        type="text"
                        disabled
                        value={`${user.course || 'BSIT'} - ${user.yearLevel || '1st Year'}`}
                        className="w-full px-3.5 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Contact Number (Optional)
                    </label>
                    <input
                      type="text"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      placeholder="e.g. 09171234567"
                      className="w-full max-w-xs px-3.5 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Section 2: Reported Student Information */}
            <div className="p-4 bg-red-50/40 dark:bg-red-950/20 rounded-2xl border border-red-100 dark:border-red-900/40 space-y-3">
              <div className="flex items-center gap-2">
                <AlertOctagon className="w-4 h-4 text-red-600 dark:text-red-400" />
                <h4 className="text-xs font-black text-red-900 dark:text-red-200 uppercase tracking-wider">
                  Reported Student Information *
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="sm:col-span-1">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Reported Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={reportedStudentName}
                    onChange={(e) => setReportedStudentName(e.target.value)}
                    placeholder="Full name of student or group..."
                    className="w-full px-3.5 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Student ID Number (If Known)
                  </label>
                  <input
                    type="text"
                    value={reportedStudentId}
                    onChange={(e) => setReportedStudentId(e.target.value)}
                    placeholder="e.g. 2024-0104"
                    className="w-full px-3.5 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Course & Year (If Known)
                  </label>
                  <input
                    type="text"
                    value={reportedStudentCourse}
                    onChange={(e) => setReportedStudentCourse(e.target.value)}
                    placeholder="e.g. BSBA - 2nd Year"
                    className="w-full px-3.5 py-2 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Incident Details */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Incident Type Dropdown */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Type of Incident / Violation *
                  </label>
                  <select
                    value={incidentType}
                    onChange={(e) => setIncidentType(e.target.value as IncidentType)}
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold"
                  >
                    {INCIDENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Campus Location */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Campus Location of Incident *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-red-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. 3rd Floor Restroom, Library"
                      className="w-full pl-9 pr-3.5 py-2.5 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Action Taken Dropdown */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Action Taken *
                  </label>
                  <select
                    value={actionTaken}
                    onChange={(e) => setActionTaken(e.target.value as DisciplinaryActionTaken)}
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold"
                  >
                    {ACTION_TAKEN_OPTIONS.map((action) => (
                      <option key={action} value={action}>
                        {action}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Auto-Generated Date and Time (Non-Editable) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Auto-Generated Date & Time
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-blue-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      disabled
                      value={currentTimestamp}
                      className="w-full pl-9 pr-3.5 py-2.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Conditional Action Taken Others Textfield */}
              {actionTaken === 'Others' && (
                <div className="p-3.5 bg-amber-50/60 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-800 space-y-1">
                  <label className="block text-xs font-bold text-amber-900 dark:text-amber-200">
                    Specify Specific Action Taken *
                  </label>
                  <input
                    type="text"
                    required
                    value={actionTakenOther}
                    onChange={(e) => setActionTakenOther(e.target.value)}
                    placeholder="Enter specific disciplinary action or verbal counseling given..."
                    className="w-full px-3.5 py-2 text-xs border border-amber-300 dark:border-amber-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              )}
            </div>

            {/* Detailed Description */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Incident Description & Narrative *
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide a detailed factual account of the incident (what happened, witnesses present, actions observed)..."
                className="w-full p-3.5 text-xs border border-slate-300 dark:border-slate-600 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>

              {/* Evidence Upload */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Attach Supporting Evidence / Photos (Optional)
                </label>
                <div className="flex items-center gap-3">
                  <label className="px-4 py-2 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl cursor-pointer transition-colors flex items-center gap-1.5 shadow-2xs">
                    <Paperclip className="w-4 h-4 text-blue-600" />
                    <span>Choose File (Image / Document)</span>
                    <input
                      type="file"
                      accept="image/*,.pdf,.doc,.docx"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>

                  {evidenceFileName && (
                    <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-3 py-1.5 rounded-xl border border-blue-200 dark:border-blue-800">
                      <span>✓ {evidenceFileName}</span>
                      <button
                        type="button"
                        onClick={handleClearFile}
                        className="text-red-500 hover:text-red-700 text-xs font-black cursor-pointer ml-1"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Declaration Checkbox */}
              <div className="p-4 bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-2xl flex items-start gap-3">
                <input
                  type="checkbox"
                  id="incident-declaration"
                  required
                  checked={declarationAccepted}
                  onChange={(e) => setDeclarationAccepted(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-red-600 rounded border-amber-300 focus:ring-red-500 cursor-pointer"
                />
                <label htmlFor="incident-declaration" className="text-xs text-amber-950 dark:text-amber-200 leading-relaxed font-semibold cursor-pointer">
                  I hereby declare that the information provided in this report is true, accurate, and submitted in good faith to the Office of Student Affairs and Services (OSAS). I understand that submitting false or malicious reports constitutes a violation of university policy.
                </label>
              </div>

            <button
              type="submit"
              disabled={isSubmitting || !declarationAccepted}
              className={`w-full py-3.5 font-black text-xs rounded-2xl shadow-md transition-all uppercase tracking-wider flex items-center justify-center gap-2 ${
                declarationAccepted && !isSubmitting
                  ? 'bg-red-600 hover:bg-red-700 text-white cursor-pointer shadow-red-500/20'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
              }`}
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? 'Submitting Report to OSAS Admin...' : 'Submit Incident Report to OSAS Admin'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: MY SUBMITTED REPORTS */}
      {activeTab === 'my-reports' && (
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                My Submitted Incident Reports
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Track status, case progress, and administrative feedback from OSAS
              </p>
            </div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {myReports.length} Reports Filed
            </span>
          </div>

          {myReports.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 space-y-2">
              <FolderOpen className="w-10 h-10 text-slate-400 mx-auto" />
              <h4 className="text-xs font-black text-slate-700 dark:text-slate-300">No Incident Reports Filed</h4>
              <p className="text-[11px] text-slate-400">
                You have not submitted any disciplinary incident reports yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {myReports.map((rep) => {
                const isUnderInvest = rep.status === 'UNDER_INVESTIGATION';
                const isSanctioned = rep.status === 'SANCTIONED';
                const isSubmitted = rep.status === 'SUBMITTED';

                return (
                  <div
                    key={rep.id}
                    className="p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 dark:border-slate-700 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 text-[10px] font-black rounded-lg uppercase bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800">
                          {rep.incidentType}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">Report #{rep.id}</span>
                      </div>

                      <span
                        className={`px-2.5 py-1 text-[10px] font-black rounded-full border ${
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Reported Person / Group</span>
                        <p className="font-bold text-slate-900 dark:text-white mt-0.5">{rep.reportedStudentName}</p>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Reported By</span>
                        <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 text-[11px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-md">
                          {rep.isAnonymousReporter || rep.reporterRole === 'Anonymous Reporter' ? (
                            <>
                              <Shield className="w-3 h-3 text-emerald-500" />
                              Anonymous Reporter
                            </>
                          ) : (
                            rep.reporterRole || 'Student'
                          )}
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Action Taken</span>
                        <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 text-[11px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 rounded-md border border-amber-200 dark:border-amber-800">
                          {rep.actionTaken === 'Others' && rep.actionTakenOther
                            ? rep.actionTakenOther
                            : rep.actionTaken || 'Verbal Warning Issued'}
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Location & Date</span>
                        <p className="font-medium text-slate-700 dark:text-slate-300 mt-0.5">
                          {rep.location} • {new Date(rep.submittedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {rep.description}
                    </div>

                    {/* Admin Investigation Notes Banner if any */}
                    {rep.investigationNotes && (
                      <div className="p-3 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded-xl text-xs space-y-1">
                        <div className="flex items-center gap-1.5 font-black text-blue-900 dark:text-blue-200 uppercase text-[10px]">
                          <Info className="w-3.5 h-3.5 text-blue-600" /> OSAS Investigation Update & Feedback
                        </div>
                        <p className="text-blue-800 dark:text-blue-300 whitespace-pre-line text-xs font-medium">
                          {rep.investigationNotes}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MY DISCIPLINARY RECORDS (READ-ONLY) */}
      {activeTab === 'my-records' && (
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                My Official Disciplinary Records
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Official institutional conduct record, sanctioned offenses, and served community hours (Read-Only)
              </p>
            </div>
          </div>

          {myRecords.length === 0 ? (
            <div className="p-8 text-center bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl space-y-2">
              <ShieldCheck className="w-12 h-12 text-emerald-600 mx-auto" />
              <h4 className="text-sm font-black text-emerald-900 dark:text-emerald-200">Good Standing Record</h4>
              <p className="text-xs text-emerald-700 dark:text-emerald-300 max-w-md mx-auto leading-relaxed">
                You have zero disciplinary violations or sanctions logged on your university profile. Your student conduct record is completely clean.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {myRecords.map((rec) => {
                const isCompleted = rec.status === 'COMPLETED';

                return (
                  <div
                    key={rec.id}
                    className="p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 text-[10px] font-black rounded uppercase bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800">
                          {rec.offenseType}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 text-[10px] font-black rounded uppercase border ${
                            isCompleted
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-300'
                              : 'bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 border-red-300'
                          }`}
                        >
                          {isCompleted ? 'Sanction Completed' : 'SANCTIONED (ACTIVE)'}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">Date Logged: {rec.dateLogged}</span>
                    </div>

                    <p className="text-xs text-slate-800 dark:text-slate-200 font-medium bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                      {rec.description}
                    </p>

                    <div className="p-3 bg-red-50/80 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-xl space-y-0.5">
                      <span className="text-[10px] font-black text-red-900 dark:text-red-300 uppercase block">
                        Assigned Sanction / Required Action:
                      </span>
                      <p className="text-xs font-black text-red-700 dark:text-red-400">{rec.sanction}</p>
                    </div>

                    {rec.remarks && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                        OSAS Remarks: {rec.remarks}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
