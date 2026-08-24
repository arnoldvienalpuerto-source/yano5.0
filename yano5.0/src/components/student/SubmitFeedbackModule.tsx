import React, { useState } from 'react';
import { User, OsasEvaluationQuestionAnswer } from '../../types';
import {
  submitOsasEvaluation,
  canStudentSubmitWeeklyEvaluation,
  getOsasEvaluations,
} from '../../services/storage';
import { MessageSquarePlus, AlertCircle, CheckCircle2, Send, Star, Award } from 'lucide-react';

interface SubmitFeedbackModuleProps {
  user: User;
}

const EVALUATION_QUESTIONS = [
  {
    id: 1,
    title: '1. OSAS Promptness & Efficiency',
    description: 'Kabilis at kaayusan ng pag-proseso ng mga dokumento at mga aplikasyon sa OSAS.',
  },
  {
    id: 2,
    title: '2. OSAS Staff Courtesy & Professionalism',
    description: 'Pagiging magalang, maunawain, at propesyonal ng mga opisyal at personnel ng OSAS.',
  },
  {
    id: 3,
    title: '3. Clarity of OSAS Information & Announcements',
    description: 'Kalinawan at kabilisan ng pagpapakalat ng impormasyon at mga anunsyo sa mga estudyante.',
  },
  {
    id: 4,
    title: '4. OSAS Accessibility & Student Support',
    description: 'Kagustuhang tumulong at madaling pag-lapit ng mga mag-aaral kapag may pangangailangan.',
  },
  {
    id: 5,
    title: '5. Scholarship & Financial Assistance Management',
    description: 'Kasiyahan sa proseso, pag-apruba, at pag-asikaso ng mga scholarship at financial grant.',
  },
  {
    id: 6,
    title: '6. Guidance & Counseling Appointment Handling',
    description: 'Karanasan sa konsultasyon, appointment scheduling, at gabay ng guidance counselor.',
  },
  {
    id: 7,
    title: '7. Dormitory & Facilities Incident Response',
    description: 'Pangangalaga, kalinisan, at bilis ng aksyon sa mga ulat at maintenance sa dormitoryo.',
  },
  {
    id: 8,
    title: '8. Overall OSAS Student Affairs Service Satisfaction',
    description: 'Pangkalahatang kalidad at kahusayan ng serbisyong ibinibigay ng buong tanggapan ng OSAS.',
  },
];

const RATING_OPTIONS = [
  { score: 5, label: '5 Stars - Napakahusay (Excellent)' },
  { score: 4, label: '4 Stars - Napakamabuti (Very Good)' },
  { score: 3, label: '3 Stars - Mabuti (Good)' },
  { score: 2, label: '2 Stars - Katamtaman (Fair)' },
  { score: 1, label: '1 Star - Masama (Poor)' },
];

export const SubmitFeedbackModule: React.FC<SubmitFeedbackModuleProps> = ({ user }) => {
  const studentIdVal = user.studentId || user.id;
  const [refreshTick, setRefreshTick] = useState(0);

  React.useEffect(() => {
    const handleUpdate = () => setRefreshTick((prev) => prev + 1);
    window.addEventListener('osas_storage_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('osas_storage_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const weeklyCheck = canStudentSubmitWeeklyEvaluation(studentIdVal);

  // Default state for 8 questions (all set to 5 stars by default)
  const [answers, setAnswers] = useState<Record<number, number>>({
    1: 5,
    2: 5,
    3: 5,
    4: 5,
    5: 5,
    6: 5,
    7: 5,
    8: 5,
  });

  const [feedbackContent, setFeedbackContent] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const previousEvaluations = getOsasEvaluations().filter((e) => e.studentId === studentIdVal);

  const handleOptionChange = (questionId: number, score: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: score }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Prepare answers array
    const answersArray: OsasEvaluationQuestionAnswer[] = EVALUATION_QUESTIONS.map((q) => ({
      questionId: q.id,
      questionText: q.title,
      score: answers[q.id] || 5,
    }));

    const res = submitOsasEvaluation(user, answersArray, feedbackContent);
    if (!res.success) {
      setErrorMsg(res.message);
      return;
    }

    setSubmitted(true);
    setFeedbackContent('');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="p-2.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-2xl">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
              OSAS Service Evaluation & Student Feedback
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Evaluate OSAS service quality across 8 key areas and submit your feedback comments to Admin.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 font-bold text-xs rounded-2xl">
            {errorMsg}
          </div>
        )}

        {submitted ? (
          <div className="p-8 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-3xl text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
            <div className="space-y-1">
              <h4 className="text-base font-black text-emerald-950 dark:text-emerald-100">
                Evaluation & Feedback Received!
              </h4>
              <p className="text-xs text-emerald-800 dark:text-emerald-300 max-w-md mx-auto">
                Maraming salamat sa iyong pagsagot sa OSAS Service Evaluation! Ang iyong mga sagot at rating ay nai-replicate na sa Admin Ratings Module line graph.
              </p>
            </div>
            <button
              onClick={() => setSubmitted(false)}
              className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer"
            >
              Back to Evaluation Status
            </button>
          </div>
        ) : !weeklyCheck.allowed ? (
          /* When weekly limit is reached: Questions are hidden, showing locked status banner */
          <div className="p-6 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-3xl text-center space-y-4">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 rounded-2xl flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                Weekly Evaluation Limit Active
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Naisumite mo na ang iyong OSAS Service Evaluation para sa linggong ito. Ang 8-question evaluation form ay kusa muling lalabas at magbubukas sa o pagkatapos ng:
              </p>
              <div className="inline-block px-4 py-1.5 bg-amber-100 dark:bg-amber-900/60 border border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-200 font-extrabold text-xs rounded-xl mt-1">
                📅 Reset Date: {weeklyCheck.nextAllowedDate}
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Weekly Limit Rule Banner for when allowed */}
            <div className="p-3.5 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-2xl text-xs text-blue-900 dark:text-blue-200 flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <p className="font-semibold">
                Note: OSAS Service Evaluation submissions are restricted to once per week per student.
              </p>
            </div>

            {/* 8 Questions Radio Group Section */}
            <div className="space-y-5">
              <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" /> 8-Question OSAS Service Rating Scale:
              </h4>

              {EVALUATION_QUESTIONS.map((q) => (
                <div
                  key={q.id}
                  className="p-4 bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl space-y-3"
                >
                  <div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">{q.title}</h5>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 italic mt-0.5">{q.description}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
                    {RATING_OPTIONS.map((opt) => {
                      const isSelected = answers[q.id] === opt.score;
                      return (
                        <label
                          key={opt.score}
                          className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-amber-100/90 dark:bg-amber-950/80 border-amber-400 dark:border-amber-600 text-amber-950 dark:text-amber-100 font-bold shadow-2xs'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`question_${q.id}`}
                            value={opt.score}
                            checked={isSelected}
                            onChange={() => handleOptionChange(q.id, opt.score)}
                            className="w-3.5 h-3.5 text-amber-600 focus:ring-amber-500 cursor-pointer"
                          />
                          <span className="truncate">{opt.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Optional Additional Feedback Content Textarea */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                Additional Comments / Message Content for OSAS Admin:
              </label>
              <textarea
                rows={4}
                value={feedbackContent}
                onChange={(e) => setFeedbackContent(e.target.value)}
                placeholder="Isulat ang iyong karagdagang puna, mungkahi, o mensahe para sa tanggapan ng OSAS..."
                className="w-full p-3.5 text-xs border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 font-bold text-xs rounded-2xl shadow-md transition-all uppercase tracking-wider flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Submit Weekly OSAS Service Evaluation
            </button>
          </form>
        )}

        {/* Previous OSAS Service Evaluations History */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            Your Evaluation Submissions History ({previousEvaluations.length})
          </h4>
          {previousEvaluations.length === 0 ? (
            <p className="text-xs text-slate-400 dark:text-slate-500">No previous OSAS evaluation submissions found.</p>
          ) : (
            previousEvaluations.map((item) => (
              <div key={item.id} className="p-3.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs space-y-1.5">
                <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                  <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                    ★ {item.overallAverage} / 5.0 Rating ({item.overallLabel})
                  </span>
                  <span className="text-[10px] text-slate-700 dark:text-slate-200 font-bold font-mono">{new Date(item.submittedAt).toLocaleDateString()}</span>
                </div>
                {item.feedbackContent && (
                  <p className="text-slate-600 dark:text-slate-300 italic">"{item.feedbackContent}"</p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

