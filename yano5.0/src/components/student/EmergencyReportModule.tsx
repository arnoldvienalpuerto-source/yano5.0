import React, { useState } from 'react';
import { User } from '../../types';
import { submitSafetyReport } from '../../services/storage';
import { compressImage } from '../../utils/imageCompressor';
import { ShieldAlert, AlertTriangle, Camera, Clock, CheckCircle2, Lock } from 'lucide-react';

interface EmergencyReportModuleProps {
  user: User;
}

export const EmergencyReportModule: React.FC<EmergencyReportModuleProps> = ({ user }) => {
  const [description, setDescription] = useState('');
  const [involvedPersons, setInvolvedPersons] = useState('');
  const [location, setLocation] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        if (typeof reader.result === 'string') {
          const compressed = await compressImage(reader.result, 500, 500, 0.7);
          setEvidenceUrl(compressed);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitSafetyReport({
      studentId: user.studentId || user.id,
      studentName: user.fullName,
      isAnonymous,
      description,
      involvedPersons,
      location,
      evidenceUrl,
    });

    setSubmitted(true);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Prominent Warning Note at Top as required */}
      <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white rounded-2xl p-4 shadow-lg border-2 border-red-400 flex items-start gap-3">
        <AlertTriangle className="w-6 h-6 text-yellow-300 shrink-0 mt-0.5 animate-bounce" />
        <div className="space-y-1">
          <h3 className="text-xs font-black uppercase tracking-wider text-yellow-200">
            WARNING: Genuine Emergencies Only
          </h3>
          <p className="text-xs text-red-100 leading-relaxed font-medium">
            This module dispatches an immediate urgent alert to campus security and the OSAS Dean. Please use this feature strictly for actual safety emergencies, accidents, or urgent security hazards.
          </p>
        </div>
      </div>

      {submitted ? (
        <div className="bg-white rounded-2xl border border-emerald-200 p-8 text-center space-y-4 shadow-xl">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h3 className="text-lg font-extrabold text-slate-900">Emergency Report Dispatched!</h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            Your emergency alert has been broadcasted to the OSAS Admin safety desk. Campus response officers have been notified.
          </p>
          <button
            onClick={() => {
              setSubmitted(false);
              setDescription('');
              setInvolvedPersons('');
              setLocation('');
              setEvidenceUrl('');
            }}
            className="px-6 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md hover:bg-blue-700 transition-colors"
          >
            Submit Another Report
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-red-100 text-red-600 rounded-xl">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Emergency Incident Form</h3>
            </div>
            {/* Automatic Date & Time Indicator */}
            <span className="text-[10px] text-slate-500 font-mono font-semibold flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg">
              <Clock className="w-3 h-3 text-slate-400" /> Auto Date: {new Date().toLocaleString()}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Incident Location *</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Science Building 2nd Floor Corridor / Main Cafeteria"
                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Involved Individuals / Details *</label>
              <input
                type="text"
                required
                value={involvedPersons}
                onChange={(e) => setInvolvedPersons(e.target.value)}
                placeholder="e.g. Unknown individual / Facilities issue"
                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Incident Description *</label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what happened, injuries, or hazards in detail..."
                className="w-full p-3 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>

            {/* Photo Evidence Upload */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Photo Evidence Upload (Optional)</label>
              <div className="border-2 border-dashed border-slate-300 hover:border-red-400 p-4 rounded-xl text-center cursor-pointer transition-colors relative bg-slate-50/50">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center justify-center gap-1 text-slate-500">
                  <Camera className="w-5 h-5 text-slate-400" />
                  <span className="text-xs font-semibold">Click to attach image evidence</span>
                </div>
              </div>
              {evidenceUrl && (
                <img src={evidenceUrl} alt="Evidence" className="mt-2 w-full h-32 rounded-xl object-cover border border-slate-200" />
              )}
            </div>

            {/* Anonymous Report Toggle */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-500" />
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Report Anonymously</span>
                  <span className="text-[10px] text-slate-500">Hides your student ID and name from admin view</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 text-red-600 rounded cursor-pointer"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-red-600/30 transition-colors uppercase tracking-wider"
            >
              Dispatch Emergency Report Now
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
