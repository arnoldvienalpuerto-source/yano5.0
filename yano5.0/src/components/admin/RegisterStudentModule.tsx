import React, { useState } from 'react';
import {
  registerStudentAccount,
  getUsers,
  toggleUserSuspension,
  getCourses,
  addCourse,
  deleteCourse,
} from '../../services/storage';
import { User } from '../../types';
import { Modal } from '../common/Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import { UserPlus, Mail, Key, ShieldAlert, CheckCircle2, RefreshCw, Search, Ban, Plus, Trash2, Phone, MapPin } from 'lucide-react';

export const RegisterStudentModule: React.FC = () => {
  const [courses, setCourses] = useState<string[]>(getCourses());
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [newCourseName, setNewCourseName] = useState('');
  const [suspendingStudent, setSuspendingStudent] = useState<User | null>(null);

  const [studentId, setStudentId] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [permanentAddress, setPermanentAddress] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [yearLevel, setYearLevel] = useState('1st Year');
  const [course, setCourse] = useState(courses[0] || 'BS Information Technology');
  const [otp, setOtp] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [userList, setUserList] = useState<User[]>(getUsers());

  const refreshList = () => {
    setUserList(getUsers());
    setCourses(getCourses());
  };

  const registeredStudents = userList.filter((u) => u.role === 'STUDENT');

  const generateRandomOTP = () => {
    const year = new Date().getFullYear();
    const randDigits = Math.floor(100000 + Math.random() * 900000).toString();
    const newOtp = `${year}-${randDigits}`;

    // Ensure generated password/OTP has not been used previously
    const allUsers = getUsers();
    const isUsed = allUsers.some((u) => u.oneTimePassword === newOtp || u.password === newOtp);
    if (isUsed) {
      const retryDigits = Math.floor(100000 + Math.random() * 900000).toString();
      setOtp(`${year}-${retryDigits}`);
    } else {
      setOtp(newOtp);
    }
  };

  const handleToggleSuspend = (student: User) => {
    toggleUserSuspension(student.id, 'Avliccon Alpuerto (Admin)');
    refreshList();
  };

  const handleAddCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;
    addCourse(newCourseName.trim(), 'Avliccon Alpuerto (Admin)');
    setNewCourseName('');
    refreshList();
  };

  const handleDeleteCourse = (cName: string) => {
    deleteCourse(cName, 'Avliccon Alpuerto (Admin)');
    refreshList();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();

    // Check if ID already exists
    const existingUsers = getUsers();
    const isIdTaken = existingUsers.some(
      (u) => (u.studentId && u.studentId.trim() === studentId.trim()) || u.id === studentId.trim()
    );
    if (isIdTaken) {
      alert(`⛔ Existing Student ID! The Student ID Number (${studentId.trim()}) is already registered in the system.`);
      return;
    }

    // Validate Student ID Number format (e.g. 2026-000001)
    const idPattern = /^\d{4}-\d{6}$/;
    if (!idPattern.test(studentId.trim())) {
      alert('⛔ Invalid Student ID Number format! Student ID must strictly follow the format: 2026-000001 (4-digit year followed by hyphen and 6 digits).');
      return;
    }

    // Validate 11-digit contact number starting with 09
    const cleanedContact = contactNumber.replace(/\D/g, '');
    if (cleanedContact.length !== 11 || !cleanedContact.startsWith('09')) {
      alert('⛔ Invalid Contact Number! Mobile number must be exactly 11 digits starting with 09 (e.g. 09171234567).');
      return;
    }

    let finalOtp = otp.trim();
    if (!finalOtp) {
      const year = new Date().getFullYear();
      const randDigits = Math.floor(100000 + Math.random() * 900000).toString();
      finalOtp = `${year}-${randDigits}`;
    }

    // Check password reuse
    const isPasswordUsed = existingUsers.some((u) => u.oneTimePassword === finalOtp || u.password === finalOtp);
    if (isPasswordUsed) {
      alert(`⛔ Password/OTP Already Used! The given password (${finalOtp}) has already been used previously. Please generate a unique OTP.`);
      return;
    }

    const newStudent = registerStudentAccount(
      {
        studentId,
        fullName,
        email,
        permanentAddress,
        contactNumber: cleanedContact,
        yearLevel,
        course,
        oneTimePassword: finalOtp,
      },
      'Avliccon Alpuerto (Admin)'
    );

    setSuccessMsg(
      `Student account for ${newStudent.fullName} (${newStudent.studentId}) successfully created! Simulated email containing One-Time Password (${newStudent.oneTimePassword}) dispatched to ${newStudent.email}.`
    );
    refreshList();

    // Reset Form
    setStudentId('');
    setFullName('');
    setEmail('');
    setPermanentAddress('');
    setContactNumber('');
    setOtp('');
  };

  const filteredStudents = registeredStudents.filter(
    (s) =>
      s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.studentId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Registration Form (Col 5) */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 rounded-xl">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">Register Student Account</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Creates student login credentials & dispatches OTP email</p>
          </div>
        </div>

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-xl flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{successMsg}</p>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Student ID Number *</label>
            <input
              type="text"
              required
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="e.g. 2026-000001"
              title="Student ID Number format: 2026-000001 (4-digit year followed by hyphen and 6 digits)"
              className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Juan Luna"
              title="Enter student's complete legal full name"
              className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Student Email Address (Username) *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="juan.luna@student.edu"
              title="Official institutional student email address"
              className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Permanent Address *</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={permanentAddress}
                onChange={(e) => setPermanentAddress(e.target.value)}
                placeholder="e.g. House No./Purok, Street, Barangay, City/Municipality, Province, Zip Code"
                title="Complete home permanent residential address"
                className="w-full pl-9 pr-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Contact Number (11 Digits) *</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                maxLength={11}
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 09171234567"
                title="Mobile contact number: 11 digits starting with 09 (e.g. 09171234567)"
                className="w-full pl-9 pr-3.5 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Horizontally Aligned Year Level & Course / Program Fields */}
          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <div className="flex items-center justify-between mb-1 h-4">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Year Level *</label>
              </div>
              <select
                value={yearLevel}
                onChange={(e) => setYearLevel(e.target.value)}
                title="Select student academic year level"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white dark:bg-slate-800 font-medium cursor-pointer"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1 h-4">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Course / Program *</label>
                <button
                  type="button"
                  onClick={() => setShowCourseModal(true)}
                  title="Click to manage academic programs and courses list"
                  className="text-[10px] font-bold text-blue-600 hover:underline flex items-center gap-0.5 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Manage
                </button>
              </div>
              <select
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                title="Select student enrolled degree course/program"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white dark:bg-slate-800 font-medium cursor-pointer"
              >
                {courses.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-[#b60ee9] dark:text-[#d866ff]">One-Time Password (OTP) *</label>
              <button
                type="button"
                onClick={generateRandomOTP}
                title="Click to auto-generate a unique OTP in 2026-XXXXXX format"
                className="text-[10px] font-bold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Auto-Generate OTP
              </button>
            </div>
            <div className="relative">
              <Key className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="e.g. 2026-428286"
                title="One-Time Password in 2026-XXXXXX format"
                className="w-full pl-9 pr-3.5 py-2 text-xs font-mono font-bold border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Email Security Warning Notice */}
          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl text-[11px] text-amber-800 dark:text-amber-200 space-y-1">
            <span className="font-bold flex items-center gap-1 text-amber-900 dark:text-amber-300">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Automated Email Security Warning
            </span>
            <p className="text-amber-700/90 dark:text-amber-200/80 leading-tight">
              An email will be dispatched to the student's inbox containing their username and OTP with the explicit notice: <em>"WARNING: Do NOT share this password with anyone."</em>
            </p>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
          >
            Create Account & Send Email
          </button>
        </form>
      </div>

      {/* Registered Students Roster List (Col 7) */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs p-5 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">Registered Students Directory</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{registeredStudents.length} active accounts</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, name, email..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1 custom-scrollbar">
          {filteredStudents.map((s) => (
            <div key={s.id} className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img src={s.avatarUrl} alt={s.fullName} className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-200 dark:ring-slate-700" />
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">{s.fullName}</h4>
                    {s.isSuspended && (
                      <span className="px-1.5 py-0.5 text-[9px] font-extrabold bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 rounded-md uppercase">
                        Suspended
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{s.email} • ID: {s.studentId}</p>
                  <p className="text-[10px] text-blue-600 dark:text-blue-400 font-medium">{s.course} ({s.yearLevel})</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSuspendingStudent(s)}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer ${
                    s.isSuspended
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                  title={s.isSuspended ? 'Reactivate Student Account' : 'Suspend Student Account'}
                >
                  <Ban className="w-3 h-3" />
                  {s.isSuspended ? 'Reactivate' : 'Suspend Account'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal for Managing Courses */}
      {showCourseModal && (
        <Modal
          isOpen={true}
          onClose={() => setShowCourseModal(false)}
          title="Manage University Academic Courses"
          subtitle="Add or delete course options for student registration"
          maxWidth="md"
        >
          <div className="space-y-4 text-xs">
            <form onSubmit={handleAddCourseSubmit} className="flex gap-2">
              <input
                type="text"
                required
                value={newCourseName}
                onChange={(e) => setNewCourseName(e.target.value)}
                placeholder="e.g. BS Hospitality Management"
                className="flex-1 px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" /> Add Course
              </button>
            </form>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              <h4 className="font-bold text-slate-700">Existing Courses ({courses.length})</h4>
              {courses.map((c) => (
                <div key={c} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <span className="font-semibold text-slate-900">{c}</span>
                  <button
                    onClick={() => handleDeleteCourse(c)}
                    className="p-1 text-red-600 hover:bg-red-100 rounded cursor-pointer"
                    title="Delete Course Option"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {/* Confirmation Modal for Account Suspension */}
      <ConfirmModal
        isOpen={!!suspendingStudent}
        onClose={() => setSuspendingStudent(null)}
        onConfirm={() => {
          if (suspendingStudent) {
            handleToggleSuspend(suspendingStudent);
            setSuspendingStudent(null);
          }
        }}
        title={suspendingStudent?.isSuspended ? 'Confirm Account Reactivation' : 'Confirm Account Suspension'}
        message={
          suspendingStudent?.isSuspended
            ? `Sigurado ka ba na gusto mong i-reactivate ang student account ni ${suspendingStudent.fullName} (${suspendingStudent.studentId || suspendingStudent.email})?`
            : `Sigurado ka ba na gusto mong i-suspend ang student account ni ${suspendingStudent?.fullName} (${suspendingStudent?.studentId || suspendingStudent?.email})?`
        }
        confirmText={suspendingStudent?.isSuspended ? 'Yes, Reactivate' : 'Yes, Suspend Account'}
        cancelText="Cancel"
        type={suspendingStudent?.isSuspended ? 'info' : 'danger'}
      />
    </div>
  );
};
