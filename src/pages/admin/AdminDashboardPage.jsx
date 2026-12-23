import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  ClipboardCheck,
  TrendingUp,
  BookOpen,
  FileText,
  HelpCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import adminApi from '../../api/adminApi';
import { Card, Loader, ErrorMessage } from '../../components/common/Common';

const StatCard = ({ title, value, subtitle, icon: Icon, accent }) => (
  <Card className="p-6 hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div className="space-y-1.5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{title}</p>
        <p className="text-3xl font-extrabold text-slate-900 tracking-tight">{value}</p>
        {subtitle && <p className="text-xs font-medium text-slate-500">{subtitle}</p>}
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${accent}`}>
        <Icon className="h-6 w-6" />
      </div>
    </div>
  </Card>
);

const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .getOverview()
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.detail || 'Ma’lumotlarni yuklab bo‘lmadi'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const { stats, module_stats, recent_results, recent_users } = data;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Boshqaruv paneli</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            EduMath LMS platformasining jonli statistikasi va faolligi
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-white/70 border border-slate-200/60 px-4 py-2 rounded-2xl">
          <BookOpen className="h-4 w-4 text-indigo-600" />
          {stats.total_modules} ta modul • {stats.total_topics} ta mavzu
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Foydalanuvchilar"
          value={stats.total_users}
          subtitle={`${stats.verified_users} tasdiqlangan • ${stats.admins_count} admin`}
          icon={Users}
          accent="bg-indigo-100 text-indigo-600"
        />
        <StatCard
          title="Ishlangan testlar"
          value={stats.total_test_results}
          subtitle={`${stats.total_questions} ta test savoli`}
          icon={ClipboardCheck}
          accent="bg-sky-100 text-sky-600"
        />
        <StatCard
          title="O‘rtacha natija"
          value={`${stats.average_score}%`}
          subtitle="Barcha urinishlar bo‘yicha"
          icon={TrendingUp}
          accent="bg-emerald-100 text-emerald-600"
        />
        <StatCard
          title="O‘quv materiallari"
          value={stats.total_materials}
          subtitle={`${stats.total_courses} ta faol kurs`}
          icon={FileText}
          accent="bg-amber-100 text-amber-600"
        />
      </div>

      {/* Modules Breakdown */}
      <Card>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Modullar bo‘yicha holat</h2>
            <p className="text-xs font-medium text-slate-500">Kontent va test natijalari qamrovi</p>
          </div>
          <Link
            to="/admin/content"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            Batafsil <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/60 text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                <th className="py-3 pr-4">Modul</th>
                <th className="py-3 px-3 text-center">Mavzular</th>
                <th className="py-3 px-3 text-center">Savollar</th>
                <th className="py-3 px-3 text-center">Materiallar</th>
                <th className="py-3 px-3 text-center">Urinishlar</th>
                <th className="py-3 pl-3 text-right">O‘rtacha ball</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {module_stats.map((m) => (
                <tr key={m.id} className="hover:bg-white/50 transition-colors">
                  <td className="py-3.5 pr-4 font-semibold text-slate-800">{m.title}</td>
                  <td className="py-3.5 px-3 text-center text-slate-600">{m.topics_count}</td>
                  <td className="py-3.5 px-3 text-center">
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                      <HelpCircle className="h-3 w-3" /> {m.questions_count}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-center text-slate-600 font-medium">{m.materials_count}</td>
                  <td className="py-3.5 px-3 text-center text-slate-600 font-medium">{m.attempts_count}</td>
                  <td className="py-3.5 pl-3 text-right">
                    <div className="inline-flex items-center gap-2 justify-end">
                      <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
                        <div
                          className="h-full bg-indigo-600 rounded-full"
                          style={{ width: `${Math.min(100, m.avg_percentage)}%` }}
                        />
                      </div>
                      <span className="font-bold text-slate-800 w-12 text-right">{m.avg_percentage}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Bottom Grid: Recent Results & Recent Users */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">So‘nggi test natijalari</h2>
            <Link
              to="/admin/results"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              Hammasi <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recent_results.map((r) => (
              <div key={r.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-800 truncate">{r.user_name}</p>
                  <p className="text-xs text-slate-500 truncate">{r.topic_title}</p>
                </div>
                <span
                  className={`shrink-0 rounded-xl px-3 py-1 text-xs font-extrabold ${
                    r.percentage >= 80
                      ? 'bg-emerald-50 text-emerald-700'
                      : r.percentage >= 60
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {r.score}/{r.total_questions} ({r.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">So‘nggi foydalanuvchilar</h2>
            <Link
              to="/admin/users"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              Hammasi <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recent_users.map((u) => (
              <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-600 font-bold text-sm flex items-center justify-center shrink-0">
                    {(u.full_name || u.email).charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{u.full_name}</p>
                    <p className="text-xs text-slate-500 truncate">{u.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {u.is_email_verified && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      u.role === 'admin'
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {u.role === 'admin' ? 'Admin' : 'Talaba'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
