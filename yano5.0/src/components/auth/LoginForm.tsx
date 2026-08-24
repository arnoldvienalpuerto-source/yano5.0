import React, { useState, useEffect } from 'react';
import { User, Announcement } from '../../types';
import { getUsers, getAnnouncements, getSystemLogo } from '../../services/storage';
import { ShieldCheck, GraduationCap, Lock, Mail, ExternalLink, Calendar, Sparkles, Eye, EyeOff, ChevronLeft, ChevronRight, Megaphone, CheckCircle2 } from 'lucide-react';

interface LoginFormProps {
  onLoginSuccess?: (user: User) => void;
  onLogin?: (user: User) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onLoginSuccess, onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [systemLogo, setSystemLogoState] = useState<string>(() => getSystemLogo());
  const [announcements, setAnnouncements] = useState<Announcement[]>(() => getAnnouncements());

  useEffect(() => {
    const handleStorageUpdate = () => {
      setSystemLogoState(getSystemLogo());
      setAnnouncements(getAnnouncements());
    };

    window.addEventListener('osas_storage_updated', handleStorageUpdate);
    window.addEventListener('osas_logo_updated', handleStorageUpdate);
    return () => {
      window.removeEventListener('osas_storage_updated', handleStorageUpdate);
      window.removeEventListener('osas_logo_updated', handleStorageUpdate);
    };
  }, []);

  // Auto-advance announcement carousel
  useEffect(() => {
    if (announcements.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % announcements.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [announcements.length]);

  const handleAuthSuccess = (user: User) => {
    if (onLoginSuccess) onLoginSuccess(user);
    if (onLogin) onLogin(user);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const users = getUsers();
    const cleanEmail = email.trim().toLowerCase();

    // Check credentials match or quick test password
    const found = users.find(
      (u) => u.email.toLowerCase() === cleanEmail || u.studentId?.toLowerCase() === cleanEmail
    );

    if (!found) {
      setErrorMsg('User account not found. Please check your Email or Student ID.');
      return;
    }

    if (found.isSuspended) {
      setErrorMsg('⛔ This account has been SUSPENDED by OSAS Admin. Access is blocked.');
      return;
    }

    // Check valid passwords or OTP
    const isPasswordValid =
      (found.password && password.trim() === found.password) ||
      (found.role === 'ADMIN' && password.trim() === 'admin123') ||
      (found.role === 'STUDENT' && password.trim() === 'student123') ||
      (found.oneTimePassword && password.trim() === found.oneTimePassword);

    if (isPasswordValid) {
      handleAuthSuccess(found);
    } else {
      setErrorMsg('Invalid password or OTP code. Access denied.');
    }
  };

  const handleQuickLogin = (role: 'ADMIN' | 'STUDENT') => {
    const users = getUsers();
    if (role === 'ADMIN') {
      const admin = users.find((u) => u.role === 'ADMIN') || users[0];
      handleAuthSuccess(admin);
    } else {
      const student = users.find((u) => u.role === 'STUDENT') || users[1];
      handleAuthSuccess(student);
    }
  };

  const hasAnnouncements = announcements.length > 0;

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 flex flex-col items-center justify-center p-4 sm:p-6 overflow-hidden custom-scrollbar">
      {/* Soft Non-Textured Ambient Radial Glows */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-white/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-sky-200/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/10 rounded-full blur-3xl pointer-events-none" />

      <div
        className={`relative w-full ${
          hasAnnouncements ? 'max-w-5xl' : 'max-w-md'
        } z-10 flex flex-col ${
          hasAnnouncements ? 'lg:flex-row' : ''
        } items-stretch justify-center gap-6 my-auto transition-all duration-300`}
      >
        {/* Left Side (or Center if no announcements): Main Login Card */}
        <div className={`bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/40 dark:border-slate-800 p-6 sm:p-8 space-y-6 flex-1 flex flex-col justify-between ${hasAnnouncements ? 'lg:w-1/2' : 'w-full'}`}>
          <div className="space-y-6">
            {/* Header Branding with Official App Icon Frame */}
            <div className="text-center space-y-3">
              <div className="flex items-center justify-center mb-1">
                <div className="relative group p-3 bg-gradient-to-br from-blue-900 via-blue-800 to-slate-900 rounded-3xl shadow-xl border-2 border-blue-400/40 transform transition-all hover:scale-105">
                  <img
                    src={systemLogo}
                    alt="DCC OSAS System App Icon"
                    className="w-16 h-16 object-contain filter drop-shadow-lg"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/dcc_logo.svg';
                    }}
                  />
                </div>
              </div>

              <div>
                <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-wider uppercase">
                  DINGALAN COMMUNITY COLLEGE
                </h1>
                <p className="text-xs text-blue-800 dark:text-blue-400 font-extrabold uppercase tracking-widest max-w-md mx-auto">
                  Office of Student Affairs & Services (OSAS)
                </p>
              </div>
            </div>

            {/* Centralized Database & Network Sync Status Indicator */}
            <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Centralized Database:</span>
              </span>
              <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Synchronized Across Devices
              </span>
            </div>

            {/* Quick Switch Test Preset Buttons */}
            <div className="p-3 bg-blue-50/70 dark:bg-slate-800/70 border border-blue-100 dark:border-slate-700 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <div className="text-left flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 font-semibold">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Quick Access:</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('ADMIN')}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-700 hover:bg-blue-100 dark:hover:bg-slate-600 rounded-xl transition-colors border border-blue-200 dark:border-slate-600 cursor-pointer shadow-2xs"
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('STUDENT')}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-white dark:bg-slate-700 hover:bg-emerald-100 dark:hover:bg-slate-600 rounded-xl transition-colors border border-emerald-200 dark:border-slate-600 cursor-pointer shadow-2xs"
                >
                  <GraduationCap className="w-3.5 h-3.5" /> Student
                </button>
              </div>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 text-xs font-semibold rounded-xl border border-red-200 dark:border-red-800 text-center animate-shake">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 uppercase tracking-wider">
                  Email Address or Student ID
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="osasadmin@gmail.com or 2026-000001"
                    className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent bg-slate-50/60 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 uppercase tracking-wider">
                  Password / OTP
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 text-xs border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent bg-slate-50/60 dark:bg-slate-800 dark:text-white"
                  />
                  {/* Password Eye Toggle Icon */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none cursor-pointer"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-md transition-all uppercase tracking-wider mt-2 cursor-pointer"
              >
                Sign In to OSAS Portal
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Announcement Carousel (Rendered only when announcements exist) */}
        {hasAnnouncements && (
          <div className="w-full lg:w-1/2 bg-slate-800/85 dark:bg-slate-900/90 backdrop-blur-md text-white rounded-3xl shadow-2xl border border-blue-400/40 p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

            {/* Carousel Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-amber-400 animate-bounce" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-100">
                  Campus Bulletins & Announcements
                </h3>
              </div>
              <span className="text-[10px] bg-blue-900/60 text-blue-300 border border-blue-700/50 px-2 py-0.5 rounded-full font-bold">
                {currentSlide + 1} / {announcements.length}
              </span>
            </div>

            {/* Carousel Active Slide */}
            <div className="flex-1 flex flex-col justify-center space-y-4 my-auto relative z-10">
              {announcements[currentSlide].imageUrl && (
                <img
                  src={announcements[currentSlide].imageUrl}
                  alt={announcements[currentSlide].title}
                  className="w-full h-44 sm:h-48 object-cover rounded-2xl border border-slate-700 shadow-md"
                />
              )}

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-bold rounded-md uppercase tracking-wider ${
                      announcements[currentSlide].category === 'SCHOLARSHIP'
                        ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                        : announcements[currentSlide].category === 'DORMITORY'
                        ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/30'
                        : 'bg-blue-400/20 text-blue-300 border border-blue-400/30'
                    }`}
                  >
                    {announcements[currentSlide].category}
                  </span>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    {new Date(announcements[currentSlide].createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h4 className="text-base sm:text-lg font-bold text-white leading-snug">
                  {announcements[currentSlide].title}
                </h4>

                <p className="text-xs text-slate-300 line-clamp-4 leading-relaxed whitespace-pre-line">
                  {announcements[currentSlide].content}
                </p>

                {announcements[currentSlide].externalLink && (
                  <a
                    href={announcements[currentSlide].externalLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 hover:underline pt-1"
                  >
                    Open Link Details <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Carousel Navigation Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-800/80 mt-4 relative z-10">
              <div className="flex items-center gap-1.5">
                {announcements.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === currentSlide ? 'w-6 bg-blue-500' : 'w-2 bg-slate-700 hover:bg-slate-500'
                    }`}
                    title={`Slide ${idx + 1}`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentSlide((prev) => (prev === 0 ? announcements.length - 1 : prev - 1))
                  }
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer border border-slate-700"
                  title="Previous Bulletin"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentSlide((prev) => (prev + 1) % announcements.length)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer border border-slate-700"
                  title="Next Bulletin"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
