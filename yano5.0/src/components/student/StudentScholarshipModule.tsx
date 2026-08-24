import React, { useState } from 'react';
import { User, Scholarship, ScholarshipApplication } from '../../types';
import {
  getScholarships,
  getScholarshipApplications,
  applyScholarship,
} from '../../services/storage';
import { Modal } from '../common/Modal';
import { Award, CheckCircle2, AlertCircle, Clock, CheckSquare, Upload, Image as ImageIcon, X } from 'lucide-react';

interface StudentScholarshipModuleProps {
  user: User;
}

export const StudentScholarshipModule: React.FC<StudentScholarshipModuleProps> = ({ user }) => {
  const [scholarships, setScholarships] = useState(getScholarships());
  const [applications, setApplications] = useState(getScholarshipApplications());

  const [applyingScholarship, setApplyingScholarship] = useState<Scholarship | null>(null);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [attachmentUrl, setAttachmentUrl] = useState<string>('');
  const [attachmentName, setAttachmentName] = useState<string>('');

  const studentIdVal = user.studentId || user.id;

  const studentApplications = applications.filter(
    (a) => a.studentId === studentIdVal || a.studentEmail === user.email
  );

  const refreshData = () => {
    setScholarships(getScholarships());
    setApplications(getScholarshipApplications());
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, JPEG, WEBP).');
      return;
    }

    setAttachmentName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setAttachmentUrl(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingScholarship) return;
    if (!isConfirmed) {
      alert('Please check the confirmation box to proceed.');
      return;
    }

    applyScholarship(
      applyingScholarship.id,
      applyingScholarship.title,
      user,
      attachmentUrl || undefined,
      attachmentName || undefined
    );
    setApplyingScholarship(null);
    setIsConfirmed(false);
    setAttachmentUrl('');
    setAttachmentName('');
    refreshData();
  };

  return (
    <div className="space-y-6">
      {/* Module Title Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-100 text-amber-700 rounded-xl">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              Student Scholarship Grants & Application Tracker
            </h2>
            <p className="text-xs text-slate-500">
              Explore available university scholarship grants, check remaining slots, and track application progress
            </p>
          </div>
        </div>
      </div>

      {/* Grid: Available Scholarships & Student Applications Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Available Scholarships List (Col 7) */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-600" /> Active Scholarship Openings ({scholarships.length})
          </h3>

          <div className="space-y-4">
            {scholarships.map((sch) => {
              const applied = studentApplications.find((a) => a.scholarshipId === sch.id);
              const approvedAppsCount = applications.filter(
                (a) => a.scholarshipId === sch.id && a.status === 'ACCEPTED'
              ).length;
              const isSlotFull = sch.maxSlots ? approvedAppsCount >= sch.maxSlots : false;
              const isClosed = sch.status === 'CLOSED';

              return (
                <div
                  key={sch.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3 hover:border-amber-300 transition-all"
                >
                  <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <h4 className="text-sm font-black text-slate-900">{sch.title}</h4>
                      {((sch.amount && sch.amount.trim() !== '') || sch.grantAmount) && (
                        <p className="text-xs font-bold text-amber-700 mt-0.5">
                          Grant Amount: {sch.amount || `₱${sch.grantAmount?.toLocaleString()} / Semester`}
                        </p>
                      )}
                    </div>
                    <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-slate-100 text-slate-700">
                      Deadline: {sch.deadline}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{sch.description}</p>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1 text-xs">
                    <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wide">
                      Requirements & Qualifications:
                    </span>
                    <p className="text-slate-600 text-[11px] font-medium">{sch.requirements}</p>
                  </div>

                  {/* Slot limit indicator & Apply button */}
                  <div className="pt-2 flex items-center justify-between gap-2">
                    <div className="text-xs font-semibold text-slate-600">
                      Slots:{' '}
                      <span className={`font-bold ${isSlotFull ? 'text-red-600' : 'text-emerald-700'}`}>
                        {sch.maxSlots ? `${approvedAppsCount} / ${sch.maxSlots} Filled` : 'Unlimited (All students can apply)'}
                      </span>
                    </div>

                    {applied ? (
                      <span
                        className={`px-3 py-1.5 text-xs font-extrabold rounded-xl inline-flex items-center gap-1 ${
                          applied.status === 'ACCEPTED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : applied.status === 'REJECTED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Application Status: {applied.status === 'ACCEPTED' ? 'APPROVED' : applied.status}
                      </span>
                    ) : isClosed ? (
                      <span className="px-3 py-1.5 bg-red-100 text-red-800 font-extrabold text-xs rounded-xl border border-red-200">
                        Scholarships are now closed
                      </span>
                    ) : isSlotFull ? (
                      <button
                        disabled
                        className="px-4 py-2 bg-slate-200 text-slate-400 font-bold text-xs rounded-xl cursor-not-allowed uppercase"
                      >
                        Slots Full
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setApplyingScholarship(sch);
                          setIsConfirmed(false);
                        }}
                        className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors uppercase tracking-wider cursor-pointer flex items-center gap-1.5"
                      >
                        <Award className="w-4 h-4" /> Apply Now!
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* My Scholarship Applications Status Tracker (Col 5) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              My Scholarship Applications ({studentApplications.length})
            </h3>
            <span className="text-[10px] text-slate-400">Live Status Sync</span>
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1 custom-scrollbar">
            {studentApplications.length === 0 ? (
              <div className="p-8 text-center text-slate-400 space-y-2">
                <Award className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs">You have not submitted any scholarship applications yet.</p>
              </div>
            ) : (
              studentApplications.map((app) => (
                <div key={app.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{app.scholarshipTitle}</h4>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                        Applied Date: {app.applicationDate}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 text-[10px] font-extrabold rounded-full uppercase ${
                        app.status === 'ACCEPTED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : app.status === 'REJECTED'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800 animate-pulse'
                      }`}
                    >
                      {app.status === 'ACCEPTED' ? 'APPROVED' : app.status}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 text-[11px] text-slate-600">
                    {app.status === 'PENDING' && (
                      <p className="flex items-center gap-1 text-amber-800">
                        <Clock className="w-3.5 h-3.5 text-amber-600" /> Your application is currently under review by OSAS Admin.
                      </p>
                    )}
                    {app.status === 'ACCEPTED' && (
                      <p className="flex items-center gap-1 text-emerald-800 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Congratulations! Your scholarship grant has been APPROVED.
                      </p>
                    )}
                    {app.status === 'REJECTED' && (
                      <p className="flex items-center gap-1 text-red-800">
                        <AlertCircle className="w-3.5 h-3.5 text-red-600" /> Application was rejected or slots filled.
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Apply Confirmation Modal */}
      {applyingScholarship && (
        <Modal
          isOpen={true}
          onClose={() => setApplyingScholarship(null)}
          title="Scholarship Application Confirmation"
          subtitle={applyingScholarship.title}
          maxWidth="md"
        >
          <form onSubmit={handleApplySubmit} className="space-y-4">
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs space-y-2">
              <h4 className="font-bold text-amber-900">{applyingScholarship.title}</h4>
              <p className="text-amber-800 leading-relaxed">{applyingScholarship.description}</p>
              <div className="pt-2 border-t border-amber-200 text-amber-900 font-bold">
                Grant Value: {applyingScholarship.amount || (applyingScholarship.grantAmount ? `₱${applyingScholarship.grantAmount.toLocaleString()}` : '₱15,000 / Semester')}
              </div>
            </div>

            {/* Image Attachment Upload Section */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Attach Supporting Document / Image (Optional)
              </label>
              <p className="text-[11px] text-slate-500">
                You can attach an image (e.g. Certificate of Registration, Grade Slip, ID, or Proof of Indigency)
              </p>

              {attachmentUrl ? (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                      <ImageIcon className="w-4 h-4 text-amber-600" />
                      <span className="truncate max-w-[200px]">{attachmentName || 'Attached Image'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAttachmentUrl('');
                        setAttachmentName('');
                      }}
                      className="px-2 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                  <div className="relative rounded-lg overflow-hidden border border-slate-200 max-h-40 flex items-center justify-center bg-slate-100">
                    <img
                      src={attachmentUrl}
                      alt="Attachment Preview"
                      className="max-h-40 object-contain mx-auto"
                    />
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-slate-300 hover:border-amber-400 p-4 rounded-xl text-center cursor-pointer transition-colors relative bg-slate-50/50 hover:bg-amber-50/30">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center gap-1 text-xs text-slate-600">
                    <Upload className="w-5 h-5 text-amber-600 mb-0.5" />
                    <span className="font-bold text-slate-800">Click or drag image file here</span>
                    <span className="text-[10px] text-slate-400">Supports PNG, JPG, JPEG, WEBP</span>
                  </div>
                </div>
              )}
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
              <input
                type="checkbox"
                id="scholarshipCheckModule"
                checked={isConfirmed}
                onChange={(e) => setIsConfirmed(e.target.checked)}
                className="w-4 h-4 text-amber-600 border-slate-300 rounded focus:ring-amber-500 cursor-pointer"
              />
              <label htmlFor="scholarshipCheckModule" className="text-xs font-bold text-slate-800 cursor-pointer select-none">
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
