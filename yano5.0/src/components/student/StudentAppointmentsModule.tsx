import React, { useState, useEffect } from 'react';
import { User, TransactionRating } from '../../types';
import {
  getAppointments,
  createAppointment,
  markAppointmentDoneByStudent,
  getTransactionRatings,
  addTransactionRating,
  getRatingLabel,
} from '../../services/storage';
import { Calendar, Clock, Plus, CheckCircle2, AlertCircle, Star, Send, XCircle, RotateCcw } from 'lucide-react';

interface StudentAppointmentsModuleProps {
  user: User;
}

export const StudentAppointmentsModule: React.FC<StudentAppointmentsModuleProps> = ({ user }) => {
  const [appointments, setAppointments] = useState(() => getAppointments('STUDENT'));
  const [ratings, setRatings] = useState<TransactionRating[]>(() => getTransactionRatings());

  const [ratingAppId, setRatingAppId] = useState<string | null>(null);
  const [selectedStars, setSelectedStars] = useState<number>(5);
  const [ratingComment, setRatingComment] = useState<string>('');

  const [description, setDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState(
    new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
  );
  const [preferredTime, setPreferredTime] = useState('10:00 AM');
  const [successMessage, setSuccessMessage] = useState('');

  const refreshList = () => {
    setAppointments(getAppointments('STUDENT'));
    setRatings(getTransactionRatings());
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

  const studentIdVal = user.studentId || user.id;
  const studentAppointments = appointments.filter(
    (a) => a.studentId === studentIdVal || a.studentEmail === user.email
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    createAppointment(user, description, preferredDate, preferredTime);
    setDescription('');
    setSuccessMessage('Appointment request successfully submitted to OSAS Admin!');
    setTimeout(() => setSuccessMessage(''), 5000);
    refreshList();
  };

  const handleStudentMarkDone = (id: string) => {
    markAppointmentDoneByStudent(id, user.fullName);
    refreshList();
  };

  const handleSaveRating = (appId: string) => {
    addTransactionRating({
      transactionId: appId,
      category: 'APPOINTMENT',
      rating: selectedStars,
      comment: ratingComment,
      studentId: studentIdVal,
      studentName: user.fullName,
    });
    setRatingAppId(null);
    setRatingComment('');
    refreshList();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Book Appointment Form (Col 5) */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="p-2.5 bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 rounded-2xl">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
              Schedule Counseling Appointment
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Book a confidential session with OSAS Admin & Guidance Counselors
            </p>
          </div>
        </div>

        {successMessage && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Concern / Purpose of Appointment *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain the nature of your inquiry, guidance request, or academic concern..."
              className="w-full p-3.5 text-xs border border-slate-300 dark:border-slate-600 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Preferred Date *
              </label>
              <input
                type="date"
                required
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Preferred Time *
              </label>
              <input
                type="text"
                required
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                placeholder="e.g. 10:00 AM"
                className="w-full px-3.5 py-2.5 text-xs border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs rounded-2xl shadow-md transition-all uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-blue-500/20"
          >
            <Send className="w-4 h-4" /> Submit Appointment Schedule
          </button>
        </form>
      </div>

      {/* Student's Appointment List (Col 7) */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
              My Appointments History & Live Status
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Real-time updates, reschedule notices, and confirmation status
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {studentAppointments.length} Appointments
          </span>
        </div>

        <div className="space-y-3.5 max-h-[560px] overflow-y-auto pr-1">
          {studentAppointments.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
              <Calendar className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                You have not scheduled any counseling appointments yet.
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Use the form on the left to schedule a session.</p>
            </div>
          ) : (
            studentAppointments.map((app) => {
              const isCompleted = app.status === 'COMPLETED';
              const isRejected = app.status === 'REJECTED';

              return (
                <div
                  key={app.id}
                  className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-3 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <h4 className="text-xs font-black text-slate-900 dark:text-white">{app.description}</h4>
                      <p className="text-[11px] font-mono text-blue-700 dark:text-blue-400 font-bold">
                        Requested: {app.preferredDate} @ {app.preferredTime}
                      </p>

                      {app.adminPreferredDate && (
                        <div className="mt-2 p-2.5 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-xl space-y-1">
                          <p className="text-[11px] font-mono text-purple-900 dark:text-purple-300 font-bold">
                            📅 OSAS Admin Rescheduled: {app.adminPreferredDate} @ {app.adminPreferredTime}
                          </p>
                          {(app.adminNotes || app.rescheduleReason) && (
                            <div className="text-[11px] text-purple-800 dark:text-purple-300 bg-white dark:bg-slate-900 p-2 rounded-lg border border-purple-100 dark:border-purple-900/60">
                              <span className="font-black text-purple-900 dark:text-purple-300 block text-[10px] uppercase">
                                Reason for Reschedule:
                              </span>
                              {app.adminNotes || app.rescheduleReason}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Rejection Notice Banner */}
                      {isRejected && (
                        <div className="mt-2 p-2.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl space-y-1">
                          <p className="text-[11px] font-bold text-red-900 dark:text-red-300 flex items-center gap-1.5">
                            <XCircle className="w-3.5 h-3.5 text-red-600" /> Appointment Request Declined
                          </p>
                          {app.adminNotes && (
                            <p className="text-[10px] text-red-800 dark:text-red-300 bg-white dark:bg-slate-900 p-2 rounded-lg border border-red-100 dark:border-red-900/60">
                              OSAS Note: {app.adminNotes}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <span
                      className={`px-2.5 py-1 text-[10px] font-black rounded-full border shrink-0 ${
                        isCompleted
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-300'
                          : isRejected
                          ? 'bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 border-red-300'
                          : app.status === 'DONE_ADMIN'
                          ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border-blue-300'
                          : app.status === 'DONE_STUDENT'
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300'
                          : app.status === 'APPROVED'
                          ? 'bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-300 border-cyan-300'
                          : app.status === 'RESCHEDULED'
                          ? 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 border-purple-300'
                          : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300'
                      }`}
                    >
                      {app.status === 'DONE_ADMIN'
                        ? 'Admin Done (Awaiting You)'
                        : app.status === 'DONE_STUDENT'
                        ? 'You Marked Done (Awaiting Admin)'
                        : app.status}
                    </span>
                  </div>

                  {/* Completion Protocol Action Row */}
                  {!isRejected && (
                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700 space-y-2">
                      {/* Real-time Admin Done Alert */}
                      {app.adminMarkedDone && !isCompleted && (
                        <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-700 rounded-xl flex items-center gap-2 text-emerald-900 dark:text-emerald-200 text-xs animate-pulse">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div>
                            <span className="font-black block text-emerald-800 dark:text-emerald-300">
                              🟢 Live Update: Nag-Mark Done na si OSAS Admin!
                            </span>
                            <span className="text-[11px]">I-click ang &quot;Confirm Session Done&quot; sa ibaba upang makumpleto ang transaksyon.</span>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block">
                            {isCompleted
                              ? '✓ Fully Completed by Both Parties'
                              : 'Two-Party Verification Rule:'}
                          </span>
                          <div className="flex items-center gap-3 text-[10px] font-bold">
                            <span className={app.adminMarkedDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}>
                              Admin: {app.adminMarkedDone ? '✓ Done' : '⏳ Pending'}
                            </span>
                            <span className={app.studentMarkedDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}>
                              You: {app.studentMarkedDone ? '✓ Done' : '⏳ Pending'}
                            </span>
                          </div>
                        </div>

                        {!isCompleted && (
                          <button
                            onClick={() => handleStudentMarkDone(app.id)}
                            disabled={app.studentMarkedDone}
                            className={`px-3.5 py-1.5 font-black text-xs rounded-xl transition-colors flex items-center gap-1.5 ${
                              app.studentMarkedDone
                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 cursor-default'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {app.studentMarkedDone ? '✓ You Marked Done' : 'Confirm Session "Done"'}
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Star Rating Section for COMPLETED appointments */}
                  {isCompleted && (
                    <div className="pt-3 border-t border-amber-200/60 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/30 p-3 rounded-xl space-y-2">
                      {(() => {
                        const existingRating = ratings.find((r) => r.transactionId === app.id);
                        if (existingRating) {
                          return (
                            <div className="flex items-center justify-between text-xs">
                              <div className="flex items-center gap-1.5">
                                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                                <span className="font-bold text-amber-900 dark:text-amber-200">
                                  Rated {existingRating.rating}/5 Stars
                                </span>
                                <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                                  ({existingRating.ratingLabel})
                                </span>
                              </div>
                              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                                {new Date(existingRating.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          );
                        }

                        if (ratingAppId === app.id) {
                          return (
                            <div className="space-y-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-amber-300 dark:border-amber-800 shadow-xs">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-black text-slate-800 dark:text-white">
                                  Rate Guidance Service (1 - 5 Stars):
                                </span>
                                <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400">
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
                                placeholder="Write optional feedback on the guidance session..."
                                className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                              />

                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setRatingAppId(null)}
                                  className="px-3 py-1 text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveRating(app.id)}
                                  className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg cursor-pointer"
                                >
                                  Submit Review
                                </button>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-amber-900 dark:text-amber-200 font-semibold">
                              How was your counseling session?
                            </span>
                            <button
                              onClick={() => setRatingAppId(app.id)}
                              className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <Star className="w-3 h-3 fill-white" /> Leave Feedback
                            </button>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
