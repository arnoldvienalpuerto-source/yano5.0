import React, { useState, useEffect } from 'react';
import {
  getTransactionRatings,
  getOsasEvaluations,
} from '../../services/storage';
import { TransactionRating, OsasServiceEvaluation } from '../../types';
import {
  Star,
  TrendingUp,
  Filter,
  Calendar,
  MessageSquare,
  Award,
  CheckCircle2,
  Users,
  Search,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const RatingsModule: React.FC = () => {
  const [transactionRatings, setTransactionRatings] = useState<TransactionRating[]>(getTransactionRatings());
  const [osasEvaluations, setOsasEvaluations] = useState<OsasServiceEvaluation[]>(getOsasEvaluations());

  // Filters for Graph #1 (Transaction Ratings)
  const [txTimeFilter, setTxTimeFilter] = useState<'WEEK' | 'MONTH' | 'YEAR'>('MONTH');
  const [txCategoryFilter, setTxCategoryFilter] = useState<'ALL' | 'APPOINTMENT' | 'DORM_REPORT'>('ALL');
  const [txSearchQuery, setTxSearchQuery] = useState('');

  // Filters for Graph #2 (OSAS Service Evaluation)
  const [evalTimeFilter, setEvalTimeFilter] = useState<'WEEK' | 'MONTH' | 'YEAR'>('MONTH');
  const [evalSearchQuery, setEvalSearchQuery] = useState('');

  const [expandedEvalId, setExpandedEvalId] = useState<string | null>(null);

  useEffect(() => {
    const handleUpdate = () => {
      setTransactionRatings(getTransactionRatings());
      setOsasEvaluations(getOsasEvaluations());
    };
    window.addEventListener('osas_storage_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('osas_storage_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  // --- Helper to filter data by time frame ---
  const filterByTimeFrame = <T extends { createdAt?: string; submittedAt?: string }>(
    items: T[],
    timeFilter: 'WEEK' | 'MONTH' | 'YEAR'
  ): T[] => {
    const now = Date.now();
    const DAY_MS = 86400000;
    const daysLimit = timeFilter === 'WEEK' ? 7 : timeFilter === 'MONTH' ? 30 : 365;

    return items.filter((item) => {
      const dateStr = item.createdAt || item.submittedAt;
      if (!dateStr) return true;
      const itemTime = new Date(dateStr).getTime();
      return now - itemTime <= daysLimit * DAY_MS;
    });
  };

  // --- Filtered Transaction Ratings ---
  const filteredTxRatings = transactionRatings.filter((item) => {
    // Time filter
    const now = Date.now();
    const DAY_MS = 86400000;
    const daysLimit = txTimeFilter === 'WEEK' ? 7 : txTimeFilter === 'MONTH' ? 30 : 365;
    const itemTime = new Date(item.createdAt).getTime();
    if (now - itemTime > daysLimit * DAY_MS) return false;

    // Category filter
    if (txCategoryFilter !== 'ALL' && item.category !== txCategoryFilter) return false;

    // Search query
    if (txSearchQuery) {
      const q = txSearchQuery.toLowerCase();
      const matchName = item.studentName.toLowerCase().includes(q);
      const matchDetails = (item.titleOrDetails || '').toLowerCase().includes(q);
      const matchComment = (item.comment || '').toLowerCase().includes(q);
      if (!matchName && !matchDetails && !matchComment) return false;
    }

    return true;
  });

  // Calculate Graph 1 Line Data
  const getTxChartData = () => {
    const list = filteredTxRatings.slice().sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    if (list.length === 0) {
      return [
        { date: 'Mon', rating: 5 },
        { date: 'Tue', rating: 4 },
        { date: 'Wed', rating: 5 },
        { date: 'Thu', rating: 5 },
        { date: 'Fri', rating: 4.8 },
      ];
    }

    // Group by date format based on time filter
    const map = new Map<string, { total: number; count: number }>();

    list.forEach((item) => {
      const dateObj = new Date(item.createdAt);
      let dateKey = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (txTimeFilter === 'YEAR') {
        dateKey = dateObj.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      }

      const curr = map.get(dateKey) || { total: 0, count: 0 };
      map.set(dateKey, { total: curr.total + item.rating, count: curr.count + 1 });
    });

    return Array.from(map.entries()).map(([date, val]) => ({
      date,
      rating: Number((val.total / val.count).toFixed(2)),
    }));
  };

  const txChartData = getTxChartData();

  // Graph 1 Stats
  const txAvg = filteredTxRatings.length > 0
    ? (filteredTxRatings.reduce((s, r) => s + r.rating, 0) / filteredTxRatings.length).toFixed(2)
    : '5.00';
  const appRatings = filteredTxRatings.filter((r) => r.category === 'APPOINTMENT');
  const dormRatings = filteredTxRatings.filter((r) => r.category === 'DORM_REPORT');

  // --- Filtered OSAS Service Evaluations ---
  const filteredOsasEvals = osasEvaluations.filter((item) => {
    // Time filter
    const now = Date.now();
    const DAY_MS = 86400000;
    const daysLimit = evalTimeFilter === 'WEEK' ? 7 : evalTimeFilter === 'MONTH' ? 30 : 365;
    const itemTime = new Date(item.submittedAt).getTime();
    if (now - itemTime > daysLimit * DAY_MS) return false;

    // Search query
    if (evalSearchQuery) {
      const q = evalSearchQuery.toLowerCase();
      const matchName = item.studentName.toLowerCase().includes(q);
      const matchComment = (item.feedbackContent || '').toLowerCase().includes(q);
      if (!matchName && !matchComment) return false;
    }

    return true;
  });

  // Calculate Graph 2 Line Data
  const getEvalChartData = () => {
    const list = filteredOsasEvals.slice().sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime());
    if (list.length === 0) {
      return [
        { date: 'Week 1', score: 4.5 },
        { date: 'Week 2', score: 4.7 },
        { date: 'Week 3', score: 4.8 },
        { date: 'Week 4', score: 4.9 },
      ];
    }

    const map = new Map<string, { total: number; count: number }>();

    list.forEach((item) => {
      const dateObj = new Date(item.submittedAt);
      let dateKey = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (evalTimeFilter === 'YEAR') {
        dateKey = dateObj.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      }

      const curr = map.get(dateKey) || { total: 0, count: 0 };
      map.set(dateKey, { total: curr.total + item.overallAverage, count: curr.count + 1 });
    });

    return Array.from(map.entries()).map(([date, val]) => ({
      date,
      score: Number((val.total / val.count).toFixed(2)),
    }));
  };

  const evalChartData = getEvalChartData();

  // Graph 2 Stats
  const evalAvg = filteredOsasEvals.length > 0
    ? (filteredOsasEvals.reduce((s, e) => s + e.overallAverage, 0) / filteredOsasEvals.length).toFixed(2)
    : '4.80';

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5 text-amber-400">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star
            key={s}
            className={`w-4 h-4 ${s <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-indigo-700 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="px-3 py-1 bg-white/20 text-white rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-200" /> Administrative Intelligence
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Student Ratings & OSAS Service Evaluations
            </h2>
            <p className="text-xs sm:text-sm text-amber-100 max-w-2xl">
              Track student satisfaction star ratings across appointments and dormitory maintenance transactions, alongside overall OSAS service quality evaluations.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20 shrink-0">
            <div className="p-2 bg-amber-400 text-slate-900 rounded-xl font-black text-lg">
              ★ {txAvg}
            </div>
            <div>
              <p className="text-[11px] font-bold text-amber-100 uppercase tracking-wider">Overall Satisfaction</p>
              <p className="text-xs font-medium text-white">{transactionRatings.length + osasEvaluations.length} Total Ratings Logged</p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 1: TRANSACTION STAR RATINGS (Appointments & Dorm Reports)        */}
      {/* ========================================================================= */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
        {/* Section Header & Dual Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 rounded-xl">
                <Star className="w-5 h-5 fill-amber-500" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                  1. Transaction Star Ratings Line Graph
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Star rating trends submitted by students upon completing Appointments and Dormitory Reports.
                </p>
              </div>
            </div>
          </div>

          {/* DUAL FILTERS */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            {/* Filter 1: Time Frame */}
            <div className="grid grid-cols-3 sm:flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 w-full sm:w-auto">
              <span className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">Period:</span>
              {(['WEEK', 'MONTH', 'YEAR'] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setTxTimeFilter(period)}
                  className={`w-full sm:w-auto px-2 sm:px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center justify-center flex items-center ${
                    txTimeFilter === period
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {period === 'WEEK' ? '1 Week' : period === 'MONTH' ? '1 Month' : '1 Year'}
                </button>
              ))}
            </div>

            {/* Filter 2: Transaction Category */}
            <div className="grid grid-cols-3 sm:flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 w-full sm:w-auto">
              <span className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">Type:</span>
              {(['ALL', 'APPOINTMENT', 'DORM_REPORT'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setTxCategoryFilter(cat)}
                  className={`w-full sm:w-auto px-1 sm:px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center justify-center flex items-center truncate ${
                    txCategoryFilter === cat
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat === 'ALL' ? 'All Transactions' : cat === 'APPOINTMENT' ? 'Appointments' : 'Dorm Reports'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-yellow-100/90 dark:bg-yellow-400/20 border-2 border-yellow-400 dark:border-yellow-400/80 rounded-2xl shadow-sm transition-colors">
            <p className="text-[11px] font-black text-yellow-950 dark:text-yellow-200 uppercase tracking-wider">Average Star Score</p>
            <div className="flex items-baseline justify-between mt-1.5">
              <h4 className="text-2xl font-black text-yellow-950 dark:text-yellow-100">★ {txAvg} <span className="text-xs text-yellow-800 dark:text-yellow-200/90 font-bold">/ 5.0</span></h4>
              {renderStars(Math.round(Number(txAvg)))}
            </div>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-2xl shadow-2xs transition-colors">
            <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Total Ratings Received</p>
            <h4 className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1.5">{filteredTxRatings.length}</h4>
          </div>

          <div className="p-4 bg-blue-50/80 dark:bg-slate-800/60 border border-blue-200/80 dark:border-blue-500/20 rounded-2xl shadow-2xs transition-colors">
            <p className="text-[11px] font-bold text-blue-900 dark:text-blue-300/90 uppercase tracking-wider">Appointments Ratings</p>
            <h4 className="text-2xl font-black text-blue-950 dark:text-slate-100 mt-1.5">{appRatings.length} <span className="text-xs font-medium text-blue-700 dark:text-slate-400">submitted</span></h4>
          </div>

          <div className="p-4 bg-emerald-50/80 dark:bg-slate-800/60 border border-emerald-200/80 dark:border-emerald-500/20 rounded-2xl shadow-2xs transition-colors">
            <p className="text-[11px] font-bold text-emerald-900 dark:text-emerald-300/90 uppercase tracking-wider">Dorm Reports Ratings</p>
            <h4 className="text-2xl font-black text-emerald-950 dark:text-slate-100 mt-1.5">{dormRatings.length} <span className="text-xs font-medium text-emerald-700 dark:text-slate-400">submitted</span></h4>
          </div>
        </div>

        {/* Recharts Line Chart for Graph #1 */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs transition-colors">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-amber-500" /> Transaction Rating Score Trend
            </h4>
            <span className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-200 bg-slate-200/60 dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-300/60 dark:border-slate-700">
              Filtered: {txTimeFilter} • {txCategoryFilter}
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={txChartData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.3} />
                <XAxis
                  dataKey="date"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  tick={{ fill: 'currentColor' }}
                  className="text-slate-700 dark:text-slate-200 font-bold"
                />
                <YAxis
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  tick={{ fill: 'currentColor' }}
                  className="text-slate-700 dark:text-slate-200 font-bold"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                    fontWeight: 'bold',
                  }}
                  formatter={(value: any) => [`★ ${value} Stars`, 'Average Rating']}
                />
                <Line
                  type="monotone"
                  dataKey="rating"
                  stroke="#f59e0b"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#f59e0b', strokeWidth: 2, stroke: '#ffffff' }}
                  activeDot={{ r: 8, fill: '#d97706' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Transaction Ratings Breakdown Table */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Submitted Transaction Star Ratings ({filteredTxRatings.length})
            </h4>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={txSearchQuery}
                onChange={(e) => setTxSearchQuery(e.target.value)}
                placeholder="Search student or comment..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Star Rating</th>
                  <th className="p-3">Level Label</th>
                  <th className="p-3">Transaction / Details</th>
                  <th className="p-3">Student Comment</th>
                  <th className="p-3 text-right">Date Rated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredTxRatings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-slate-400 dark:text-slate-500">
                      No transaction star ratings recorded for the selected filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredTxRatings.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-3 font-bold text-slate-900 dark:text-slate-100">
                        {r.studentName}
                        <span className="block text-[10px] font-mono text-slate-400 font-normal">{r.studentId}</span>
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider ${
                            r.category === 'APPOINTMENT'
                              ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                              : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          }`}
                        >
                          {r.category === 'APPOINTMENT' ? 'Appointment' : 'Dorm Report'}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-amber-600 dark:text-amber-400">
                        {renderStars(r.rating)}
                      </td>
                      <td className="p-3 font-bold text-slate-800 dark:text-slate-200">
                        {r.ratingLabel}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                        {r.titleOrDetails || r.transactionId}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-300 italic max-w-xs truncate">
                        "{r.comment || 'No comment provided'}"
                      </td>
                      <td className="p-3 text-right font-mono text-[11px] text-slate-700 dark:text-slate-200 font-bold">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 2: OSAS SERVICE EVALUATION LINE GRAPH                             */}
      {/* ========================================================================= */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
        {/* Section Header & Time Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-xl">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                2. OSAS Service Evaluation Line Graph
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Evaluation trends based on student responses to the 8 OSAS service quality questions in the Submit Feedback module.
              </p>
            </div>
          </div>

          {/* Time Filter for Graph #2 */}
          <div className="grid grid-cols-3 sm:flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 w-full sm:w-auto">
            <span className="px-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">Period:</span>
            {(['WEEK', 'MONTH', 'YEAR'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setEvalTimeFilter(period)}
                className={`w-full sm:w-auto px-2 sm:px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center justify-center flex items-center ${
                  evalTimeFilter === period
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {period === 'WEEK' ? '1 Week' : period === 'MONTH' ? '1 Month' : '1 Year'}
              </button>
            ))}
          </div>
        </div>

        {/* Metric Cards Grid for Evaluation */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-indigo-50/80 dark:bg-slate-800/60 border border-indigo-200/80 dark:border-indigo-500/20 rounded-2xl shadow-2xs transition-colors">
            <p className="text-[11px] font-bold text-indigo-900 dark:text-indigo-300/90 uppercase tracking-wider">Overall Service Score</p>
            <div className="flex items-baseline justify-between mt-1.5">
              <h4 className="text-2xl font-black text-indigo-950 dark:text-slate-100">{evalAvg} <span className="text-xs text-indigo-700 dark:text-slate-400 font-semibold">/ 5.0</span></h4>
              {renderStars(Math.round(Number(evalAvg)))}
            </div>
          </div>

          <div className="p-4 bg-purple-50/80 dark:bg-slate-800/60 border border-purple-200/80 dark:border-purple-500/20 rounded-2xl shadow-2xs transition-colors">
            <p className="text-[11px] font-bold text-purple-900 dark:text-purple-300/90 uppercase tracking-wider">Total Service Evaluations</p>
            <h4 className="text-2xl font-black text-purple-950 dark:text-slate-100 mt-1.5">{filteredOsasEvals.length}</h4>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-2xl shadow-2xs transition-colors">
            <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Evaluation Frequency</p>
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-200 mt-2">1 Submission per Student / Week</h4>
          </div>
        </div>

        {/* Recharts Line Chart for Graph #2 */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs transition-colors">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-indigo-500" /> OSAS Service Satisfaction Trend
            </h4>
            <span className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-200 bg-slate-200/60 dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-300/60 dark:border-slate-700">
              Filtered: {evalTimeFilter}
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={evalChartData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.3} />
                <XAxis
                  dataKey="date"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  tick={{ fill: 'currentColor' }}
                  className="text-slate-700 dark:text-slate-200 font-bold"
                />
                <YAxis
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  tick={{ fill: 'currentColor' }}
                  className="text-slate-700 dark:text-slate-200 font-bold"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                    fontWeight: 'bold',
                  }}
                  formatter={(value: any) => [`${value} / 5.0 Score`, 'OSAS Evaluation Score']}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#6366f1"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#6366f1', strokeWidth: 2, stroke: '#ffffff' }}
                  activeDot={{ r: 8, fill: '#4338ca' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detailed List of OSAS Service Evaluations */}
        <div className="space-y-4 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Student OSAS Service Evaluations ({filteredOsasEvals.length})
            </h4>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={evalSearchQuery}
                onChange={(e) => setEvalSearchQuery(e.target.value)}
                placeholder="Search student or feedback..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-3">
            {filteredOsasEvals.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                No OSAS service evaluations submitted for the selected timeframe.
              </p>
            ) : (
              filteredOsasEvals.map((item) => {
                const isExpanded = expandedEvalId === item.id;
                return (
                  <div
                    key={item.id}
                    className="p-4 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-3 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <h5 className="text-xs font-extrabold text-slate-900 dark:text-white">{item.studentName}</h5>
                          <span className="text-[10px] font-mono text-slate-400">{item.studentId}</span>
                        </div>
                        <p className="text-[11px] text-slate-700 dark:text-slate-200 font-bold font-mono">
                          Submitted on: {new Date(item.submittedAt).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200 font-black text-xs rounded-full border border-indigo-200 dark:border-indigo-800">
                            ★ {item.overallAverage} / 5.0
                          </span>
                          <span className="block text-[10px] font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                            {item.overallLabel}
                          </span>
                        </div>

                        <button
                          onClick={() => setExpandedEvalId(isExpanded ? null : item.id)}
                          className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                          title={isExpanded ? 'Collapse Question Breakdown' : 'View 8 Question Answers'}
                        >
                          <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Feedback comment content */}
                    {item.feedbackContent && (
                      <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200">
                        <span className="font-bold text-slate-900 dark:text-white block mb-0.5">Feedback Comment Content:</span>
                        "{item.feedbackContent}"
                      </div>
                    )}

                    {/* Expandable 8-Question Answers Grid */}
                    {isExpanded && (
                      <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2 animate-in fade-in duration-150">
                        <h6 className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                          8-Question OSAS Service Rating Breakdown:
                        </h6>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {item.answers.map((ans, idx) => (
                            <div
                              key={idx}
                              className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                            >
                              <span className="text-slate-600 dark:text-slate-300 font-medium truncate pr-2">
                                {idx + 1}. {ans.questionText}
                              </span>
                              <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold rounded-md text-[11px] shrink-0">
                                ★ {ans.score} / 5
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
