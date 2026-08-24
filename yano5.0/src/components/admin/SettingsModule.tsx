import React, { useState } from 'react';
import {
  createAdminAccount,
  getArchiveItems,
  restoreArchiveItem,
  purgeArchiveItem,
  getUsers,
  getSystemLogo,
  setSystemLogo,
} from '../../services/storage';
import { User } from '../../types';
import { Modal } from '../common/Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import { CollegeLogo } from '../common/CollegeLogo';
import {
  ShieldPlus,
  Archive,
  RefreshCw,
  Trash2,
  CheckCircle2,
  UserCheck,
  KeyRound,
  Mail,
  ArrowRight,
  Image as ImageIcon,
  Upload,
  RotateCcw,
  Database,
  Download,
  Copy,
  Check,
  FileCode2,
} from 'lucide-react';

interface SettingsModuleProps {
  onSwitchUser?: (user: User) => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({ onSwitchUser }) => {
  const [activeTab, setActiveTab] = useState<'NEW_ADMIN' | 'LOGO' | 'ARCHIVE' | 'MYSQL_EXPORT'>('NEW_ADMIN');
  const [copiedSql, setCopiedSql] = useState(false);

  // Change Logo State
  const [logoPreview, setLogoPreview] = useState<string>(() => getSystemLogo());
  const [logoSuccessMsg, setLogoSuccessMsg] = useState('');

  // Create Admin Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [adminIdNumber, setAdminIdNumber] = useState('');
  const [customOtp, setCustomOtp] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // OTP Verification Modal State
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [inputOtp, setInputOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [createdAdminUser, setCreatedAdminUser] = useState<User | null>(null);

  // Archive State
  const [archiveItems, setArchiveItems] = useState(getArchiveItems());
  const [archiveFilter, setArchiveFilter] = useState<string>('ALL');
  const [purgingItemId, setPurgingItemId] = useState<string | null>(null);
  const [restoringItemId, setRestoringItemId] = useState<string | null>(null);

  const handleDownloadDatabase = async () => {
    try {
      let sqlContent = '';
      const res = await fetch('/osas_dcc_database.sql');
      if (res.ok) {
        sqlContent = await res.text();
      } else {
        const fallbackRes = await fetch('/database.sql');
        if (fallbackRes.ok) {
          sqlContent = await fallbackRes.text();
        }
      }

      if (!sqlContent || sqlContent.includes('<!doctype html>')) {
        sqlContent = `-- Dingalan Community College - OSAS Database Export\nCREATE DATABASE IF NOT EXISTS \`osas_dcc_db\`;\nUSE \`osas_dcc_db\`;\n`;
      }

      const blob = new Blob([sqlContent], { type: 'application/sql' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'osas_dcc_database.sql';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      window.dispatchEvent(
        new CustomEvent('osas_success_transaction', {
          detail: {
            title: 'Database Export Dispatched',
            message: 'osas_dcc_database.sql file downloaded successfully for phpMyAdmin import.',
          },
        })
      );
    } catch (err) {
      console.error('Download error:', err);
    }
  };

  const getArchiveMetadata = (type: string) => {
    switch (type) {
      case 'DISCIPLINARY_REPORT':
        return {
          label: 'Student Incident Report',
          targetModule: 'Disciplinary Module ➔ Student Incident Reports',
          badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-200 dark:border-rose-900',
        };
      case 'DISCIPLINARY':
        return {
          label: 'Official Disciplinary Record',
          targetModule: 'Disciplinary Module ➔ Official Disciplinary Records Log',
          badgeColor: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border-red-200 dark:border-red-900',
        };
      case 'INTERVENTION':
        return {
          label: 'Intervention Record',
          targetModule: 'Intervention Module',
          badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900',
        };
      case 'SAFETY_REPORT':
        return {
          label: 'Safety Incident Report',
          targetModule: 'Emergency & Safety Module',
          badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-900',
        };
      case 'STUDENT_RECORD':
      case 'USER':
        return {
          label: 'Student Profile Record',
          targetModule: 'Student Records Module',
          badgeColor: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-900',
        };
      case 'REJECTED_SCHOLARSHIP_APPLICATION':
        return {
          label: 'Rejected Scholarship Application',
          targetModule: 'Scholarship Module ➔ Applications',
          badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border-purple-200 dark:border-purple-900',
        };
      case 'SCHOLARSHIP':
        return {
          label: 'Scholarship Program',
          targetModule: 'Scholarship Module ➔ Programs',
          badgeColor: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900',
        };
      case 'DORM_APPLICANT':
        return {
          label: 'Rejected Dorm Applicant',
          targetModule: 'Dormitory Module ➔ Applications',
          badgeColor: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 border-teal-200 dark:border-teal-900',
        };
      case 'DORM_RESIDENT':
        return {
          label: 'Removed Dorm Resident',
          targetModule: 'Dormitory Module ➔ Rooms & Residents',
          badgeColor: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300 border-cyan-200 dark:border-cyan-900',
        };
      case 'DORM_ROOM':
        return {
          label: 'Archived Dorm Room',
          targetModule: 'Dormitory Module ➔ Room Management',
          badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900',
        };
      case 'ANNOUNCEMENT':
        return {
          label: 'Announcement',
          targetModule: 'Announcements Module',
          badgeColor: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 border-sky-200 dark:border-sky-900',
        };
      case 'APPOINTMENT':
        return {
          label: 'Appointment',
          targetModule: 'Appointments Module',
          badgeColor: 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300 border-orange-200 dark:border-orange-900',
        };
      case 'EXPIRED_APPOINTMENT':
        return {
          label: 'Expired Completed Appointment',
          targetModule: 'Appointments Module',
          badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-200 dark:border-rose-900',
        };
      case 'DORM_REPORT':
        return {
          label: 'Dorm Maintenance Report',
          targetModule: 'Dormitory Module ➔ Maintenance Reports',
          badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-900',
        };
      default:
        return {
          label: type.replace(/_/g, ' '),
          targetModule: 'Designated System Module',
          badgeColor: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
        };
    }
  };

  const filteredArchiveItems = archiveItems.filter((item) => {
    if (archiveFilter === 'ALL') return true;
    return item.type === archiveFilter;
  });

  const itemToRestore = archiveItems.find((i) => i.id === restoringItemId);
  const restoreMeta = itemToRestore ? getArchiveMetadata(itemToRestore.type) : null;

  const existingAdmins = getUsers().filter((u) => u.role === 'ADMIN');

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 250;
        let w = img.width;
        let h = img.height;
        if (w > h) {
          if (w > maxDim) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          }
        } else {
          if (h > maxDim) {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, w, h);
        const compressedBase64 = canvas.toDataURL('image/png', 0.9);

        setLogoPreview(compressedBase64);
      };
    };
    reader.readAsDataURL(file);
  };

  const handleSaveLogo = () => {
    try {
      setSystemLogo(logoPreview);
      setLogoSuccessMsg('✅ System logo updated successfully! Changes applied across Login Form, Header, and Side Menu.');
    } catch (err) {
      alert('Error saving logo to storage. Please try a smaller image.');
    }
  };

  const handleResetLogo = () => {
    setSystemLogo('/dcc_logo.svg');
    setLogoPreview('/dcc_logo.svg');
    setLogoSuccessMsg('🔄 System logo reset back to default DCC Seal logo.');
  };

  const handleInitiateAdminCreation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !fullName) return;

    // Use custom Super Admin OTP if provided, else generate random 6-digit OTP code
    const code = customOtp.trim() || Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(code);
    setInputOtp('');
    setOtpError('');
    setShowOtpModal(true);
  };

  const handleVerifyOtpAndCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputOtp.trim() !== generatedOtp) {
      setOtpError('Invalid OTP code. Please enter the 6-digit code specified by Super Admin.');
      return;
    }

    // OTP Verified -> Create Admin with ID Number and OTP
    const idNum = adminIdNumber.trim() || `ADM-${Date.now().toString().slice(-4)}`;
    const newAdmin = createAdminAccount(
      { fullName, email, studentId: idNum, oneTimePassword: generatedOtp },
      'Super Admin'
    );
    setCreatedAdminUser(newAdmin);
    setSuccessMsg(`Administrator account for ${newAdmin.fullName} (ID: ${newAdmin.studentId}, Email: ${newAdmin.email}) verified and created!`);
    setFullName('');
    setEmail('');
    setAdminIdNumber('');
    setCustomOtp('');
  };

  const handleRedirectToWorkspace = () => {
    if (createdAdminUser && onSwitchUser) {
      onSwitchUser(createdAdminUser);
    } else {
      setShowOtpModal(false);
      setCreatedAdminUser(null);
    }
  };

  const handleRestore = (id: string) => {
    setRestoringItemId(id);
  };

  const handlePurge = (id: string) => {
    setPurgingItemId(id);
  };

  return (
    <div className="space-y-6">
      {/* Settings Navigation Bar */}
      <div className="flex items-center gap-2 bg-white rounded-2xl border border-slate-200 p-2 shadow-2xs overflow-x-auto max-w-full whitespace-nowrap scrollbar-none">
        <button
          onClick={() => setActiveTab('NEW_ADMIN')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'NEW_ADMIN'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShieldPlus className="w-4 h-4" /> Admin User Management
        </button>
        <button
          onClick={() => setActiveTab('LOGO')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'LOGO'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ImageIcon className="w-4 h-4" /> Change System Logo
        </button>
        <button
          onClick={() => setActiveTab('ARCHIVE')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'ARCHIVE'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Archive className="w-4 h-4" /> System Archive Vault ({archiveItems.length})
        </button>
        <button
          onClick={() => setActiveTab('MYSQL_EXPORT')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
            activeTab === 'MYSQL_EXPORT'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Database className="w-4 h-4 text-amber-300" /> MySQL Database (.sql phpMyAdmin)
        </button>
      </div>

      {activeTab === 'NEW_ADMIN' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Create Admin Form */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="p-2 bg-blue-100 text-blue-700 rounded-xl">
                <ShieldPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Create New Admin Account</h3>
                <p className="text-[11px] text-slate-500">Sends email OTP verification before granting admin access</p>
              </div>
            </div>

            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <p>{successMsg}</p>
              </div>
            )}

            <form onSubmit={handleInitiateAdminCreation} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Prof. Alexander Wright"
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Admin Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alexander.wright@osas.edu"
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Admin ID Number *</label>
                <input
                  type="text"
                  required
                  value={adminIdNumber}
                  onChange={(e) => setAdminIdNumber(e.target.value)}
                  placeholder="e.g. ADM-2025-0012"
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">One-Time Password (OTP) *</label>
                <input
                  type="text"
                  value={customOtp}
                  onChange={(e) => setCustomOtp(e.target.value)}
                  placeholder="e.g. 889922 (Leave blank for auto 6-digit OTP)"
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                />
                <p className="text-[10px] text-slate-400 mt-0.5">Specified OTP code provided by Super Admin</p>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" /> Verify OTP & Create Admin
              </button>
            </form>
          </div>

          {/* Existing Admin Roster */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">
              Existing Administrator Accounts ({existingAdmins.length})
            </h3>
            <div className="space-y-2">
              {existingAdmins.map((admin) => (
                <div key={admin.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={admin.avatarUrl} alt={admin.fullName} className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-500/30" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{admin.fullName}</h4>
                      <p className="text-[10px] text-slate-500">{admin.email}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 text-[10px] font-bold bg-blue-100 text-blue-800 rounded-full flex items-center gap-1">
                    <UserCheck className="w-3 h-3" /> System Admin
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'LOGO' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-6">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-blue-600" /> Change System Logo
              </h3>
              <p className="text-[11px] text-slate-500">Upload a custom logo image to update the login screen branding and side menu header.</p>
            </div>
          </div>

          {logoSuccessMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <p>{logoSuccessMsg}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Live Logo Preview Box */}
            <div className="p-5 bg-slate-900 rounded-2xl border border-slate-800 flex flex-col items-center text-center space-y-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400 bg-blue-950 px-2.5 py-1 rounded-full border border-blue-800">
                Live Sidebar / Login Preview
              </span>
              <div className="p-4 bg-slate-800/80 rounded-xl border border-slate-700/60 shadow-inner flex flex-col items-center">
                <img
                  src={logoPreview}
                  alt="System Logo Preview"
                  className="w-24 h-24 object-contain rounded-lg drop-shadow-md transition-transform hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/dcc_logo.svg';
                  }}
                />
                <h4 className="text-xs font-black text-white mt-3 uppercase tracking-wider">Dingalan Community College</h4>
                <p className="text-[10px] text-blue-300 font-semibold">Office of Student Affairs & Services</p>
              </div>
            </div>

            {/* Upload Controls */}
            <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
              <label className="block text-xs font-bold text-slate-800 mb-1">Upload New Logo Image *</label>
              <p className="text-[11px] text-slate-500 mb-2">Recommended: PNG or SVG with transparent background (Max 2MB).</p>

              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                  id="system-logo-upload"
                />
                <label
                  htmlFor="system-logo-upload"
                  className="w-full py-3 px-4 border-2 border-dashed border-blue-300 hover:border-blue-500 bg-blue-50/50 hover:bg-blue-50 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 text-xs font-bold text-blue-700"
                >
                  <Upload className="w-4 h-4" /> Select & Upload Image File
                </label>
              </div>

              <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={handleSaveLogo}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" /> Apply System Logo
                </button>
                <button
                  type="button"
                  onClick={handleResetLogo}
                  className="py-2.5 px-3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  title="Reset to default DCC logo"
                >
                  <RotateCcw className="w-4 h-4" /> Reset Default
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ARCHIVE' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">System Archive Vault</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Deleted records, reports, announcements, and applications retained for accurate recovery</p>
            </div>

            {/* Module Filter Dropdown */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Filter Category:</label>
              <select
                value={archiveFilter}
                onChange={(e) => setArchiveFilter(e.target.value)}
                className="px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 cursor-pointer"
              >
                <option value="ALL">All Archived Categories ({archiveItems.length})</option>
                <option value="INTERVENTION">Archived Intervention Records</option>
                <option value="DISCIPLINARY_REPORT">Student Incident Reports (Disciplinary Module)</option>
                <option value="DISCIPLINARY">Official Disciplinary Records Log</option>
                <option value="SAFETY_REPORT">Safety Incident Reports (Emergency Module)</option>
                <option value="STUDENT_RECORD">Student Profile Records</option>
                <option value="REJECTED_SCHOLARSHIP_APPLICATION">Rejected Scholarship Applications</option>
                <option value="SCHOLARSHIP">Scholarship Programs</option>
                <option value="DORM_APPLICANT">Rejected Dorm Applicants</option>
                <option value="DORM_RESIDENT">Removed Dorm Residents</option>
                <option value="DORM_ROOM">Archived Dorm Rooms</option>
                <option value="ANNOUNCEMENT">Announcements</option>
                <option value="APPOINTMENT">Appointments</option>
                <option value="EXPIRED_APPOINTMENT">Expired Appointments (1-Week Expiration)</option>
                <option value="DORM_REPORT">Dorm Maintenance Reports</option>
              </select>
            </div>
          </div>

          {filteredArchiveItems.length === 0 ? (
            <p className="text-center text-xs text-slate-400 py-10">Archive vault is empty or no items match category filter.</p>
          ) : (
            <div className="space-y-3">
              {filteredArchiveItems.map((item, idx) => {
                const meta = getArchiveMetadata(item.type);
                const itemKey = item.id ? `${item.id}-${idx}` : `arch-item-${idx}`;
                return (
                  <div key={itemKey} className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0 overflow-hidden">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded uppercase shrink-0 ${meta.badgeColor}`}>
                          {meta.label}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{item.title}</h4>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                        <span>Archived: {new Date(item.deletedAt).toLocaleString()}</span>
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                          Restores to: {meta.targetModule}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      <button
                        onClick={() => handleRestore(item.id)}
                        className="px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-950 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-200 font-bold text-xs rounded-xl transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Restore Item
                      </button>
                      <button
                        onClick={() => handlePurge(item.id)}
                        className="px-3 py-1.5 bg-red-100 hover:bg-red-200 dark:bg-red-950 dark:hover:bg-red-900 text-red-700 dark:text-red-300 font-bold text-xs rounded-xl transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Purge
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'MYSQL_EXPORT' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xs space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <Database className="w-5 h-5 text-blue-600 dark:text-blue-400" /> Localhost MySQL Database (.sql) for phpMyAdmin
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Download the complete MySQL database schema and seed data configured for XAMPP / WAMP / LAMP / Localhost phpMyAdmin.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadDatabase}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download osas_dcc_database.sql
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Step by Step Localhost Setup Instructions */}
            <div className="space-y-4 bg-slate-50 dark:bg-slate-800/90 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs">
              <h4 className="text-xs font-black text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <FileCode2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Step-by-Step Instructions (phpMyAdmin Import)
              </h4>

              <ol className="space-y-3 text-xs text-slate-800 dark:text-slate-200 list-decimal list-inside font-medium">
                <li className="pl-1">
                  <strong className="text-slate-900 dark:text-white">Start XAMPP / WAMP:</strong> Open XAMPP Control Panel and start both <span className="bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded font-mono font-bold text-slate-900 dark:text-slate-100">Apache</span> and <span className="bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded font-mono font-bold text-slate-900 dark:text-slate-100">MySQL</span> services.
                </li>
                <li className="pl-1">
                  <strong className="text-slate-900 dark:text-white">Open phpMyAdmin:</strong> Go to your browser and open <code className="bg-blue-100 dark:bg-blue-950/80 text-blue-900 dark:text-blue-300 px-1.5 py-0.5 rounded font-mono font-bold border border-blue-300 dark:border-blue-800">http://localhost/phpmyadmin</code>.
                </li>
                <li className="pl-1">
                  <strong className="text-slate-900 dark:text-white">Create Database:</strong> Click on <strong className="text-slate-900 dark:text-white">Databases</strong> tab at top, enter Database Name: <code className="bg-blue-100 dark:bg-blue-950/80 text-blue-900 dark:text-blue-300 px-1.5 py-0.5 rounded font-mono font-bold border border-blue-300 dark:border-blue-800">osas_dcc_db</code>, select collation <code className="bg-slate-200 dark:bg-slate-700 px-1 py-0.5 rounded font-mono text-slate-900 dark:text-slate-200 font-semibold">utf8mb4_unicode_ci</code> and click <strong className="text-slate-900 dark:text-white">Create</strong>.
                </li>
                <li className="pl-1">
                  <strong className="text-slate-900 dark:text-white">Import File:</strong> Click on the newly created <code className="bg-blue-100 dark:bg-blue-950/80 text-blue-900 dark:text-blue-300 px-1.5 py-0.5 rounded font-mono font-bold border border-blue-300 dark:border-blue-800">osas_dcc_db</code> database on the left sidebar, click the <strong className="text-slate-900 dark:text-white">Import</strong> tab at top, choose <code className="bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded font-mono font-bold text-slate-900 dark:text-slate-100">osas_dcc_database.sql</code> file, and click <strong className="text-slate-900 dark:text-white">Import</strong> at the bottom.
                </li>
                <li className="pl-1">
                  <strong className="text-slate-900 dark:text-white">Success:</strong> All 13 tables (users, announcements, scholarships, appointments, safety_reports, dorm_rooms, etc.) will be automatically created with default seed data!
                </li>
              </ol>
            </div>

            {/* Included Database Tables Info */}
            <div className="space-y-4 bg-slate-900 dark:bg-slate-950 text-white p-5 rounded-2xl border border-slate-800 dark:border-slate-800">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                  Included MySQL Database Tables (13 Tables)
                </span>
                <span className="text-[10px] font-mono text-slate-300">Database: osas_dcc_db</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                <div className="p-2 bg-slate-800/80 rounded-lg border border-slate-700/60 text-slate-100 font-semibold">
                  • users
                </div>
                <div className="p-2 bg-slate-800/80 rounded-lg border border-slate-700/60 text-slate-100 font-semibold">
                  • announcements
                </div>
                <div className="p-2 bg-slate-800/80 rounded-lg border border-slate-700/60 text-slate-100 font-semibold">
                  • scholarships
                </div>
                <div className="p-2 bg-slate-800/80 rounded-lg border border-slate-700/60 text-slate-100 font-semibold">
                  • scholarship_applications
                </div>
                <div className="p-2 bg-slate-800/80 rounded-lg border border-slate-700/60 text-slate-100 font-semibold">
                  • appointments
                </div>
                <div className="p-2 bg-slate-800/80 rounded-lg border border-slate-700/60 text-slate-100 font-semibold">
                  • safety_reports
                </div>
                <div className="p-2 bg-slate-800/80 rounded-lg border border-slate-700/60 text-slate-100 font-semibold">
                  • dorm_rooms
                </div>
                <div className="p-2 bg-slate-800/80 rounded-lg border border-slate-700/60 text-slate-100 font-semibold">
                  • dorm_residents
                </div>
                <div className="p-2 bg-slate-800/80 rounded-lg border border-slate-700/60 text-slate-100 font-semibold">
                  • dorm_applicants
                </div>
                <div className="p-2 bg-slate-800/80 rounded-lg border border-slate-700/60 text-slate-100 font-semibold">
                  • disciplinary_records
                </div>
                <div className="p-2 bg-slate-800/80 rounded-lg border border-slate-700/60 text-slate-100 font-semibold">
                  • student_feedbacks
                </div>
                <div className="p-2 bg-slate-800/80 rounded-lg border border-slate-700/60 text-slate-100 font-semibold">
                  • activity_logs
                </div>
                <div className="p-2 bg-slate-800/80 rounded-lg border border-slate-700/60 text-slate-100 font-semibold col-span-2">
                  • system_notifications
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-300">
                Default Admin Login: <strong className="text-white">admin@dcc.edu.ph</strong> (OTP: <strong className="text-emerald-400 font-mono">889922</strong>)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OTP Verification & Switch Workspace Modal */}
      {showOtpModal && (
        <Modal
          isOpen={true}
          onClose={() => {
            setShowOtpModal(false);
            setCreatedAdminUser(null);
          }}
          title={createdAdminUser ? "Admin Account Verified & Created" : "Verify Admin Email OTP"}
          subtitle={createdAdminUser ? "Account ready for immediate workspace access" : `6-Digit OTP sent to ${email}`}
          maxWidth="md"
        >
          {!createdAdminUser ? (
            <form onSubmit={handleVerifyOtpAndCreate} className="space-y-4">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-blue-600" /> OTP Verification Code Sent
                </p>
                <p className="text-[11px] text-blue-800">
                  A verification email has been dispatched to <strong className="font-semibold">{email}</strong>. Please enter the 6-digit OTP code below to confirm account creation.
                </p>
                <div className="pt-2 border-t border-blue-200 text-[10px] text-blue-700 font-mono">
                  [DEMO NOTICE] Simulated Email OTP: <span className="font-extrabold text-blue-900 bg-white px-2 py-0.5 rounded border border-blue-300">{generatedOtp}</span>
                </div>
              </div>

              {otpError && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl">
                  {otpError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Enter 6-Digit OTP *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={inputOtp}
                  onChange={(e) => setInputOtp(e.target.value)}
                  placeholder="e.g. 123456"
                  className="w-full text-center tracking-widest text-lg font-mono font-bold py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
              >
                Verify OTP & Create Account
              </button>
            </form>
          ) : (
            <div className="space-y-4 text-xs text-center py-2">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">{createdAdminUser.fullName}</h4>
                <p className="text-slate-500 text-[11px]">{createdAdminUser.email}</p>
                <p className="text-emerald-700 font-bold mt-2">Administrator account has been activated!</p>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                {onSwitchUser && (
                  <button
                    onClick={handleRedirectToWorkspace}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    Switch Session to New Admin Workspace <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => {
                    setShowOtpModal(false);
                    setCreatedAdminUser(null);
                  }}
                  className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Stay in Current Workspace
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {/* Confirmation Modal for Permanent Delete / Purge */}
      <ConfirmModal
        isOpen={!!purgingItemId}
        title="Permanent Delete Confirmation"
        message="Sigurado ka ba na gusto mong I-delete ang record na ito? Kapag kinumpirma mo (Yes), permanent na itong mawawala o made-delete sa system."
        confirmText="Yes, Delete Record"
        cancelText="No, Cancel"
        type="danger"
        onConfirm={() => {
          if (purgingItemId) {
            purgeArchiveItem(purgingItemId, 'Avliccon Alpuerto (Admin)');
            setArchiveItems(getArchiveItems());
            setPurgingItemId(null);
          }
        }}
        onClose={() => setPurgingItemId(null)}
      />

      {/* Confirmation Modal for Restore Item */}
      <ConfirmModal
        isOpen={!!restoringItemId}
        title="Restore Item Confirmation"
        message={
          itemToRestore && restoreMeta
            ? `Sigurado ka ba na gusto mong i-restore ang "${itemToRestore.title}"? Kapag kinumpirma mo (Yes), maiaalis ito sa System Archive Vault at maibabalik sa: ${restoreMeta.targetModule}.`
            : 'Sigurado ka ba na gusto mong i-restore ang item na ito? Kapag kinumpirma mo (Yes), maiaalis ito sa system archive at maibabalik sa kaniyang designated module.'
        }
        confirmText="Yes, Restore Item"
        cancelText="No, Cancel"
        type="info"
        onConfirm={() => {
          if (restoringItemId) {
            restoreArchiveItem(restoringItemId, 'Avliccon Alpuerto (Admin)');
            setArchiveItems(getArchiveItems());
            setRestoringItemId(null);
          }
        }}
        onClose={() => setRestoringItemId(null)}
      />
    </div>
  );
};

