import React, { useState, useEffect } from 'react';
import { User, DormApplicant, DormReport, TransactionRating } from '../../types';
import {
  getDormApplicants,
  applyDorm,
  getDormReports,
  submitDormReport,
  toggleDormReportMarkDone,
  getDormRooms,
  getTransactionRatings,
  addTransactionRating,
  getRatingLabel,
} from '../../services/storage';
import { Modal } from '../common/Modal';
import { Home, CheckCircle2, AlertCircle, Clock, Upload, FileText, AlertTriangle, Plus, Wrench, Star, Send } from 'lucide-react';

interface StudentDormitoryModuleProps {
  user: User;
}

export const StudentDormitoryModule: React.FC<StudentDormitoryModuleProps> = ({ user }) => {
  const [applicants, setApplicants] = useState(getDormApplicants());
  const [dormReports, setDormReports] = useState(getDormReports());
  const [rooms, setRooms] = useState(getDormRooms());
  const [ratings, setRatings] = useState<TransactionRating[]>(getTransactionRatings());

  const [ratingRepId, setRatingRepId] = useState<string | null>(null);
  const [selectedStars, setSelectedStars] = useState<number>(5);
  const [ratingComment, setRatingComment] = useState<string>('');

  useEffect(() => {
    const handleUpdate = () => {
      setApplicants(getDormApplicants());
      setDormReports(getDormReports());
      setRooms(getDormRooms());
      setRatings(getTransactionRatings());
    };
    window.addEventListener('osas_storage_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('osas_storage_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  // Application Form State
  const [showAppModal, setShowAppModal] = useState(false);
  const [address, setAddress] = useState('');
  const [reason, setReason] = useState('');
  const [attachmentName, setAttachmentName] = useState('Dormitory_Form_Signed.pdf');

  // File Dorm Report Form State
  const [issueType, setIssueType] = useState<'WATER_SHORTAGE' | 'BROKEN_FAUCET' | 'STALKER' | 'ROOMMATE_CONFLICT' | 'MAINTENANCE' | 'OTHER'>('BROKEN_FAUCET');
  const [reportDescription, setReportDescription] = useState('');

  const studentIdVal = user.studentId || user.id;

  const myApplicantRecord = applicants.find(
    (a) => a.studentId === studentIdVal || a.studentEmail === user.email
  );

  // Find assigned room if accepted
  const assignedRoom = rooms.find((r) =>
    r.residents.some((res) => res.studentId === studentIdVal)
  );

  const myDormReports = dormReports.filter(
    (r) => r.studentId === studentIdVal || r.studentEmail === user.email
  );

  const refreshData = () => {
    setApplicants(getDormApplicants());
    setDormReports(getDormReports());
    setRooms(getDormRooms());
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachmentName(file.name);
    }
  };

  const totalOccupied = rooms.reduce((acc, r) => acc + r.residents.length, 0);
  const totalCapacity = rooms.reduce((acc, r) => acc + r.capacity, 0);
  const isDormFull = totalCapacity > 0 && totalOccupied >= totalCapacity;

  const handleOpenAppModal = () => {
    if (isDormFull) {
      alert('⛔ Dormitory capacity is currently FULL. All dormitory rooms have reached maximum capacity. You cannot apply at this time.');
      return;
    }
    setShowAppModal(true);
  };

  const handleDormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isDormFull) {
      alert('⛔ Dormitory capacity is currently FULL. Cannot submit application.');
      return;
    }
    applyDorm(user, address, reason, attachmentName);
    alert('Dormitory residency application successfully submitted to OSAS Admin!');
    setShowAppModal(false);
    setAddress('');
    setReason('');
    refreshData();
  };

  const handleAddReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const roomNum = assignedRoom ? assignedRoom.roomNumber : myApplicantRecord?.assignedRoomNumber || 'Room 101';
    submitDormReport(user, roomNum, issueType, reportDescription);
    setReportDescription('');
    refreshData();
  };

  const handleMarkDone = (reportId: string) => {
    toggleDormReportMarkDone(reportId, 'STUDENT', user.fullName);
    refreshData();
  };

  return (
    <div className="space-y-6">
      {/* Module Title Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 rounded-xl">
            <Home className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Student Dormitory Residency & Application Tracking
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Track university dorm application status and access incident/maintenance reporting for accepted residents
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Dormitory Application & Room Status Box (Col 5) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-3">
              My Dormitory Application & Room Assignment Status
            </h3>

            {assignedRoom ? (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Residency Status</span>
                  <span className="px-3 py-1 text-xs font-extrabold rounded-full bg-emerald-100 dark:bg-emerald-900/80 text-emerald-800 dark:text-emerald-200 uppercase">
                    Assigned Resident
                  </span>
                </div>
                <div className="p-3.5 bg-emerald-100/90 dark:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-700 rounded-xl space-y-1">
                  <span className="text-[10px] font-black uppercase text-emerald-900 dark:text-emerald-200 tracking-wider block">
                    Assigned University Dorm Room:
                  </span>
                  <p className="text-sm font-extrabold text-emerald-950 dark:text-emerald-100">
                    {assignedRoom.roomNumber} ({assignedRoom.floor}, {assignedRoom.gender} Wing)
                  </p>
                </div>
                {myApplicantRecord && (
                  <div className="text-xs space-y-1 text-slate-700 dark:text-slate-300 pt-1 border-t border-emerald-200/60 dark:border-emerald-800">
                    <p><strong className="text-slate-900 dark:text-white font-bold">Home Address:</strong> {myApplicantRecord.address}</p>
                    <p><strong className="text-slate-900 dark:text-white font-bold">Reason:</strong> {myApplicantRecord.reason}</p>
                  </div>
                )}
              </div>
            ) : !myApplicantRecord ? (
              <div className="p-6 text-center text-slate-400 dark:text-slate-500 space-y-3 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                <Home className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-500" />
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">You currently have no active dormitory application record or room assignment on file.</p>
                <p className="text-[11px] text-slate-400 dark:text-slate-400">Please visit or contact OSAS Admin for dormitory residency inquiries.</p>
              </div>
            ) : (
              <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Application Status</span>
                  <span
                    className={`px-3 py-1 text-xs font-extrabold rounded-full uppercase ${
                      myApplicantRecord.status === 'ACCEPTED'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/80 dark:text-emerald-200'
                        : myApplicantRecord.status === 'REJECTED'
                        ? 'bg-red-100 text-red-800 dark:bg-red-900/80 dark:text-red-200'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-900/80 dark:text-amber-200 animate-pulse'
                    }`}
                  >
                    {myApplicantRecord.status === 'ACCEPTED' ? 'APPROVED' : myApplicantRecord.status}
                  </span>
                </div>

                <div className="text-xs space-y-1 text-slate-700 dark:text-slate-300">
                  <p><strong className="text-slate-900 dark:text-white font-bold">Home Address:</strong> {myApplicantRecord.address}</p>
                  <p><strong className="text-slate-900 dark:text-white font-bold">Reason:</strong> {myApplicantRecord.reason}</p>
                  <p><strong className="text-slate-900 dark:text-white font-bold">Application Date:</strong> {myApplicantRecord.applicationDate}</p>
                </div>

                {/* Assigned Room Card */}
                {myApplicantRecord.status === 'ACCEPTED' && (
                  <div className="p-3 bg-emerald-100/70 dark:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-700 rounded-xl space-y-1">
                    <span className="text-[10px] font-black uppercase text-emerald-900 dark:text-emerald-200 tracking-wider block">
                      Assigned University Dorm Room:
                    </span>
                    <p className="text-sm font-extrabold text-emerald-950 dark:text-emerald-100">
                      {assignedRoom ? `${assignedRoom.roomNumber} (${assignedRoom.floor}, ${assignedRoom.wingType || `${assignedRoom.gender} Wing`})` : myApplicantRecord.assignedRoomNumber || 'Room 101'}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Dorm Reports Section (Col 7) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs space-y-4">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 rounded-lg">
                  <Wrench className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                    Dormitory Incident & Maintenance Reports
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">File complaints, track repair status, and mark resolution "Done"</p>
                </div>
              </div>
            </div>

            {/* Submit Report Form - Only for ACCEPTED dorm residents */}
            {myApplicantRecord?.status === 'ACCEPTED' || assignedRoom ? (
              <form onSubmit={handleAddReportSubmit} className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-3">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">File New Dorm Report</h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Issue Category *</label>
                    <select
                      value={issueType}
                      onChange={(e) => setIssueType(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 bg-white dark:bg-slate-800 dark:text-white font-bold cursor-pointer"
                    >
                      <option value="WATER_SHORTAGE">Water Shortage</option>
                      <option value="BROKEN_FAUCET">Broken Faucet / Plumbing</option>
                      <option value="STALKER">Safety / Stalker Concern</option>
                      <option value="ROOMMATE_CONFLICT">Roommate Dispute</option>
                      <option value="MAINTENANCE">Electrical / Maintenance</option>
                      <option value="OTHER">Other Issue</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Room Number</label>
                    <input
                      type="text"
                      disabled
                      value={assignedRoom ? assignedRoom.roomNumber : myApplicantRecord?.assignedRoomNumber || 'Room 101'}
                      className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-100 dark:bg-slate-800/50 font-bold text-slate-700 dark:text-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Detailed Description of Complaint *</label>
                  <textarea
                    rows={2}
                    required
                    value={reportDescription}
                    onChange={(e) => setReportDescription(e.target.value)}
                    placeholder="Explain issue details..."
                    className="w-full p-2.5 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 bg-white dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors uppercase tracking-wider cursor-pointer"
                >
                  Submit Dorm Report
                </button>
              </form>
            ) : (
              <div className="p-6 text-center space-y-2 bg-amber-50/60 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded-2xl">
                <AlertCircle className="w-8 h-8 mx-auto text-amber-600 dark:text-amber-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider">Maintenance & Incident Reporting Locked</h4>
                <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed max-w-md mx-auto">
                  Dormitory Incident & Maintenance Report submission is strictly reserved for active dormitory residents. Once your application is approved by OSAS Admin and a room is assigned, you will be able to submit maintenance complaints and report issues here.
                </p>
              </div>
            )}

            {/* List of Filed Reports */}
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                My Filed Dorm Reports History ({myDormReports.length})
              </h4>

              {myDormReports.length === 0 ? (
                <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-6">No dorm reports submitted yet.</p>
              ) : (
                myDormReports.map((rep) => (
                  <div key={rep.id} className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="px-2 py-0.5 text-[9px] font-bold bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 rounded uppercase">
                          {rep.issueType.replace('_', ' ')}
                        </span>
                        <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-1">{rep.description}</h5>
                        <p className="text-[10px] text-slate-400 dark:text-slate-400 font-mono mt-0.5">
                          Room: {rep.roomNumber} • Date Logged: {rep.dateLogged}
                        </p>
                      </div>

                      <span
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${
                          rep.status === 'COMPLETED'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/80 dark:text-emerald-200'
                            : rep.status === 'IN_PROGRESS'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/80 dark:text-blue-200'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-900/80 dark:text-amber-200'
                        }`}
                      >
                        {rep.status}
                      </span>
                    </div>

                    {/* Two-Party Completion Status Bar */}
                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3 text-[10px] font-bold">
                        <span className={rep.adminMarkedDone ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}>
                          Admin Done: {rep.adminMarkedDone ? '✓ Yes' : '✗ Pending'}
                        </span>
                        <span className={rep.studentMarkedDone ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}>
                          Student Done: {rep.studentMarkedDone ? '✓ Yes' : '✗ Pending'}
                        </span>
                      </div>

                      <button
                        onClick={() => handleMarkDone(rep.id)}
                        disabled={rep.studentMarkedDone}
                        className={`px-3 py-1.5 font-bold text-xs rounded-xl transition-colors flex items-center gap-1 cursor-pointer ${
                          rep.studentMarkedDone
                            ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {rep.studentMarkedDone ? 'Done Marked' : 'Mark "Done"'}
                      </button>
                    </div>

                    {/* Star Rating Section for COMPLETED Dorm Reports */}
                    {rep.status === 'COMPLETED' && (
                      <div className="pt-3 border-t border-amber-200/60 dark:border-amber-800/60 bg-amber-50/50 dark:bg-amber-950/30 p-3 rounded-xl space-y-2">
                        {(() => {
                          const existingRating = ratings.find((r) => r.transactionId === rep.id);
                          if (existingRating) {
                            return (
                              <div className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-1.5">
                                  <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                                  <span className="font-bold text-amber-900 dark:text-amber-200">
                                    Rated {existingRating.rating}/5 Stars
                                  </span>
                                  <span className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                                    ({existingRating.ratingLabel})
                                  </span>
                                </div>
                                <span className="text-[10px] font-mono text-slate-700 dark:text-slate-200 font-bold">
                                  {new Date(existingRating.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            );
                          }

                          if (ratingRepId === rep.id) {
                            return (
                              <div className="space-y-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-amber-300 dark:border-amber-700 shadow-xs">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                                    Rate Dorm Repair Service (1 - 5 Stars):
                                  </span>
                                  <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                                    {getRatingLabel(selectedStars)}
                                  </span>
                                </div>

                                <div className="flex items-center gap-1">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() => setSelectedStars(star)}
                                      className="p-1 hover:scale-110 transition-transform cursor-pointer"
                                    >
                                      <Star
                                        className={`w-6 h-6 ${
                                          star <= selectedStars
                                            ? 'fill-amber-400 text-amber-400'
                                            : 'text-slate-300 dark:text-slate-600'
                                        }`}
                                      />
                                    </button>
                                  ))}
                                </div>

                                <input
                                  type="text"
                                  value={ratingComment}
                                  onChange={(e) => setRatingComment(e.target.value)}
                                  placeholder="Optional feedback comment for dorm maintenance..."
                                  className="w-full px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                />

                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => setRatingRepId(null)}
                                    className="px-3 py-1 text-xs font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => {
                                      addTransactionRating({
                                        transactionId: rep.id,
                                        category: 'DORM_REPORT',
                                        studentId: studentIdVal,
                                        studentName: user.fullName,
                                        rating: selectedStars,
                                        comment: ratingComment,
                                        titleOrDetails: `Dorm Report (${rep.issueType}): ${rep.description}`,
                                      });
                                      setRatingRepId(null);
                                      setRatingComment('');
                                      setRatings(getTransactionRatings());
                                    }}
                                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-lg shadow-xs flex items-center gap-1 cursor-pointer"
                                  >
                                    <Send className="w-3 h-3" />
                                    Submit Rating
                                  </button>
                                </div>
                              </div>
                            );
                          }

                          return (
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-amber-900 dark:text-amber-200">
                                How was the dorm repair service?
                              </span>
                              <button
                                onClick={() => {
                                  setRatingRepId(rep.id);
                                  setSelectedStars(5);
                                  setRatingComment('');
                                }}
                                className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-lg shadow-xs flex items-center gap-1 cursor-pointer"
                              >
                                <Star className="w-3.5 h-3.5 fill-slate-950" />
                                Rate Dorm Report
                              </button>
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dorm Application Modal */}
      {showAppModal && (
        <Modal
          isOpen={true}
          onClose={() => setShowAppModal(false)}
          title="Dormitory Residency Application Form"
          subtitle="Submit your requirements to DCC OSAS Admin"
          maxWidth="md"
        >
          <form onSubmit={handleDormSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Permanent Home Address *</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Complete home province address..."
                className="w-full px-3.5 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Reason for Application *</label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain why you need campus dormitory accommodation..."
                className="w-full p-3 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Dormitory Form Requirement Attachment *</label>
              <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 p-3 rounded-xl text-center cursor-pointer hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 transition-colors relative">
                <input
                  type="file"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex items-center justify-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <Upload className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{attachmentName || 'Select signed Dormitory Form file'}</span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors uppercase tracking-wider cursor-pointer"
            >
              Submit Dorm Application
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};
