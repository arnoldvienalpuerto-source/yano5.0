import React, { useState, useEffect } from 'react';
import { User, AnnouncementCategory } from '../../types';
import {
  getAnnouncements,
  applyScholarship,
  applyDorm,
  getScholarships,
  getScholarshipApplications,
  getDormApplicants,
  toggleAnnouncementHeart,
} from '../../services/storage';
import { Modal } from '../common/Modal';
import { Megaphone, Award, Home, Calendar, ExternalLink, FileText, CheckSquare, Upload, Heart, CheckCircle2 } from 'lucide-react';

interface StudentDashboardProps {
  user: User;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ user }) => {
  const [announcements, setAnnouncements] = useState(getAnnouncements());

  useEffect(() => {
    const handleUpdate = () => {
      setAnnouncements(getAnnouncements());
    };
    window.addEventListener('osas_storage_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('osas_storage_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);
  const [filterCategory, setFilterCategory] = useState<'ALL' | AnnouncementCategory>('ALL');

  // Check Application Statuses
  const studentIdVal = user.studentId || user.id;
  const scholarshipApps = getScholarshipApplications();
  const dormApps = getDormApplicants();

  const hasAppliedScholarship = scholarshipApps.some((a) => a.studentId === studentIdVal);
  const hasAppliedDorm = dormApps.some((a) => a.studentId === studentIdVal);

  // Dorm Application Modal State
  const [dormApplyingAnc, setDormApplyingAnc] = useState<any | null>(null);
  const [address, setAddress] = useState('');
  const [reason, setReason] = useState('');
  const [attachmentName, setAttachmentName] = useState('Dormitory_Form_Signed.pdf');

  // Scholarship Application Modal State
  const [scholarshipApplyingAnc, setScholarshipApplyingAnc] = useState<any | null>(null);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const scholarships = getScholarships();

  const handleHeartReact = (ancId: string) => {
    const updated = toggleAnnouncementHeart(ancId, user.fullName);
    setAnnouncements(updated);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachmentName(file.name);
    }
  };

  const handleDormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyDorm(user, address, reason, attachmentName);
    alert('Dormitory application successfully submitted to OSAS Admin!');
    setDormApplyingAnc(null);
    setAddress('');
    setReason('');
  };

  const handleScholarshipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConfirmed) {
      alert('Please check the confirmation box to proceed.');
      return;
    }

    const linkedScholarship = scholarships.find((s) => s.id === scholarshipApplyingAnc?.scholarshipId) || scholarships[0];
    applyScholarship(linkedScholarship.id, linkedScholarship.title, user);

    alert(`Application for "${linkedScholarship.title}" successfully submitted to OSAS Admin!`);
    setScholarshipApplyingAnc(null);
    setIsConfirmed(false);
  };

  const filteredAnnouncements = announcements.filter((a) => {
    if (filterCategory === 'ALL') return true;
    return a.category === filterCategory;
  });

  return (
    <div className="space-y-6">
      {/* Student Welcome Card */}
      <div className="bg-gradient-to-r from-blue-800 via-indigo-800 to-slate-900 rounded-3xl p-6 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-3 py-1 bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 rounded-full text-xs font-semibold uppercase tracking-wider">
              Enrolled Student Portal
            </span>
            <h2 className="text-2xl font-black tracking-tight">Welcome, {user.fullName}!</h2>
            <p className="text-xs text-blue-200">
              {user.course} • {user.yearLevel} | Student ID: {user.studentId}
            </p>
          </div>
        </div>
      </div>

      {/* Category Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setFilterCategory('ALL')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
              filterCategory === 'ALL'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Announcements
          </button>
          <button
            onClick={() => setFilterCategory('SCHOOL')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
              filterCategory === 'SCHOOL'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            School Announcements
          </button>
          <button
            onClick={() => setFilterCategory('SCHOLARSHIP')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
              filterCategory === 'SCHOLARSHIP'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Scholarship Announcements
          </button>
          <button
            onClick={() => setFilterCategory('DORMITORY')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all ${
              filterCategory === 'DORMITORY'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Dormitory Announcements
          </button>
        </div>
      </div>

      {/* Announcements Feed Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAnnouncements.map((anc) => (
          <div
            key={anc.id}
            className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span
                  className={`px-2.5 py-0.5 text-[9px] font-bold rounded-md uppercase tracking-wider ${
                    anc.category === 'SCHOLARSHIP'
                      ? 'bg-amber-100 text-amber-800'
                      : anc.category === 'DORMITORY'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {anc.category}
                </span>
                <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Expiration: {anc.expirationDate}
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 leading-snug">{anc.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">{anc.content}</p>

              {anc.imageUrl && (
                <img
                  src={anc.imageUrl}
                  alt={anc.title}
                  className="w-full h-36 rounded-xl object-cover border border-slate-200 mt-2"
                />
              )}
            </div>

            {/* Apply Now Buttons for Scholarship & Dormitory & Heart reaction */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              {/* Heart reaction button */}
              {(() => {
                const reacts = anc.heartReacts || [];
                const hasHearted = reacts.includes(user.fullName);
                return (
                  <button
                    type="button"
                    onClick={() => handleHeartReact(anc.id)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                      hasHearted
                        ? 'bg-rose-50 border-rose-200 text-rose-600'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-600'
                    }`}
                    title={hasHearted ? 'Unlike' : 'Heart react'}
                  >
                    <Heart className={`w-4 h-4 ${hasHearted ? 'fill-rose-500 text-rose-500' : ''}`} />
                    <span>{reacts.length}</span>
                  </button>
                );
              })()}

              <div className="flex-1 min-w-0">
                {anc.category === 'SCHOLARSHIP' && (() => {
                  const linkedSch = scholarships.find((s) => s.id === anc.scholarshipId);
                  if (linkedSch?.status === 'CLOSED') {
                    return (
                      <span className="block w-full py-2 bg-red-100 border border-red-200 text-red-800 font-extrabold text-xs rounded-xl text-center uppercase tracking-wider">
                        Scholarships are now closed
                      </span>
                    );
                  }
                  if (hasAppliedScholarship) {
                    return (
                      <button
                        disabled
                        className="w-full py-2 bg-slate-100 border border-slate-200 text-slate-500 font-bold text-xs rounded-xl cursor-not-allowed uppercase tracking-wider flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Applied
                      </button>
                    );
                  }
                  return (
                    <button
                      onClick={() => {
                        setScholarshipApplyingAnc(anc);
                        setIsConfirmed(false);
                      }}
                      className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Award className="w-4 h-4" /> Apply Now!
                    </button>
                  );
                })()}

                {anc.category === 'DORMITORY' && (
                  hasAppliedDorm ? (
                    <button
                      disabled
                      className="w-full py-2 bg-slate-100 border border-slate-200 text-slate-500 font-bold text-xs rounded-xl cursor-not-allowed uppercase tracking-wider flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Applied
                    </button>
                  ) : (
                    <button
                      onClick={() => setDormApplyingAnc(anc)}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Home className="w-4 h-4" /> Apply Now!
                    </button>
                  )
                )}

                {anc.category === 'SCHOOL' && anc.externalLink && (
                  <a
                    href={anc.externalLink}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-4 h-4" /> View Details
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Dormitory Application Form Modal */}
      {dormApplyingAnc && (
        <Modal
          isOpen={true}
          onClose={() => setDormApplyingAnc(null)}
          title={`Dormitory Residence Application`}
          subtitle={`Applying for: ${dormApplyingAnc.title}`}
          maxWidth="md"
        >
          <form onSubmit={handleDormSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Permanent Address *</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Complete home province address..."
                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reason for Application *</label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain why you need campus dormitory accommodation..."
                className="w-full p-3 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Dormitory Form Attachment *</label>
              <div className="border-2 border-dashed border-slate-300 p-3 rounded-xl text-center cursor-pointer hover:bg-emerald-50/50 transition-colors relative">
                <input
                  type="file"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex items-center justify-center gap-2 text-xs text-slate-600">
                  <Upload className="w-4 h-4 text-emerald-600" />
                  <span>{attachmentName || 'Select signed Dormitory Form file'}</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors uppercase tracking-wider"
            >
              Submit Application
            </button>
          </form>
        </Modal>
      )}

      {/* Scholarship Details & Checkbox Confirmation Modal */}
      {scholarshipApplyingAnc && (
        <Modal
          isOpen={true}
          onClose={() => setScholarshipApplyingAnc(null)}
          title={`Scholarship Application Details`}
          subtitle={scholarshipApplyingAnc.title}
          maxWidth="md"
        >
          <form onSubmit={handleScholarshipSubmit} className="space-y-4">
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs space-y-2">
              <h4 className="font-bold text-amber-900">{scholarshipApplyingAnc.title}</h4>
              <p className="text-amber-800 leading-relaxed">{scholarshipApplyingAnc.content}</p>
            </div>

            {/* Checkbox requirement as requested! */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
              <input
                type="checkbox"
                id="scholarshipCheck"
                checked={isConfirmed}
                onChange={(e) => setIsConfirmed(e.target.checked)}
                className="w-4 h-4 text-amber-600 border-slate-300 rounded focus:ring-amber-500 cursor-pointer"
              />
              <label htmlFor="scholarshipCheck" className="text-xs font-bold text-slate-800 cursor-pointer select-none">
                Are you sure to Apply this Scholarship?
              </label>
            </div>

            <button
              type="submit"
              disabled={!isConfirmed}
              className={`w-full py-2.5 font-bold text-xs rounded-xl shadow-md transition-colors uppercase tracking-wider ${
                isConfirmed
                  ? 'bg-amber-600 hover:bg-amber-700 text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              Submit Scholarship Application
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};
