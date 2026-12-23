import React, { useEffect, useState, useCallback } from 'react';
import { Search, Shield, UserCheck, UserX, ChevronLeft, ChevronRight } from 'lucide-react';
import adminApi from '../../api/adminApi';
import { useAuth } from '../../context/AuthContext';
import { Card, Loader, ErrorMessage, Button } from '../../components/common/Common';

const AdminUsersPage = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const pageSize = 15;
  const totalPages = Math.max(1, Math.ceil(count / pageSize));

  const fetchUsers = useCallback(() => {
    setLoading(true);
    setError('');
    adminApi
      .getUsers({ page, page_size: pageSize, search: search.trim(), role: roleFilter })
      .then((res) => {
        setUsers(res.data.results || []);
        setCount(res.data.count || 0);
      })
      .catch((err) => setError(err.response?.data?.detail || 'Foydalanuvchilarni yuklab bo‘lmadi'))
      .finally(() => setLoading(false));
  }, [page, search, roleFilter]);

  useEffect(() => {
    const t = setTimeout(fetchUsers, 250);
    return () => clearTimeout(t);
  }, [fetchUsers]);

  const handleToggleActive = async (target) => {
    setUpdatingId(target.id);
    try {
      await adminApi.updateUser(target.id, { is_active: !target.is_active });
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.detail || 'Yangilab bo‘lmadi');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleRole = async (target) => {
    const nextRole = target.role === 'admin' ? 'student' : 'admin';
    setUpdatingId(target.id);
    try {
      await adminApi.updateUser(target.id, { role: nextRole });
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.detail || 'Rolni o‘zgartirib bo‘lmadi');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Foydalanuvchilar</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Jami <span className="font-bold text-slate-800">{count}</span> ta foydalanuvchi ro‘yxatdan o‘tgan
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Ism yoki email bo‘yicha qidirish..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white/80 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
          <div className="flex gap-2">
            {[
              { label: 'Barchasi', value: '' },
              { label: 'Talabalar', value: 'student' },
              { label: 'Adminlar', value: 'admin' },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  setRoleFilter(opt.value);
                  setPage(1);
                }}
                className={`px-4 h-11 rounded-xl text-xs font-bold transition-all ${
                  roleFilter === opt.value
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                    : 'bg-white/70 border border-slate-200 text-slate-600 hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {error && <ErrorMessage message={error} />}

      <Card className="p-0 overflow-hidden">
        {loading ? (
          <Loader />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/60 bg-slate-50/60 text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                    <th className="py-3.5 px-6">Foydalanuvchi</th>
                    <th className="py-3.5 px-4">Rol</th>
                    <th className="py-3.5 px-4 text-center">Testlar</th>
                    <th className="py-3.5 px-4 text-center">O‘rtacha</th>
                    <th className="py-3.5 px-4 text-center">Holat</th>
                    <th className="py-3.5 px-6 text-right">Amallar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {users.map((u) => {
                    const isSelf = u.id === currentUser?.id;
                    return (
                      <tr key={u.id} className="hover:bg-white/60 transition-colors">
                        <td className="py-3.5 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-600 font-bold text-sm flex items-center justify-center shrink-0">
                              {(u.full_name || u.email).charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-slate-800 truncate">{u.full_name || '—'}</p>
                              <p className="text-xs text-slate-500 truncate">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              u.role === 'admin'
                                ? 'bg-indigo-100 text-indigo-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {u.role === 'admin' && <Shield className="h-3 w-3" />}
                            {u.role === 'admin' ? 'Admin' : 'Talaba'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center font-semibold text-slate-700">
                          {u.tests_count}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {u.avg_percentage !== null ? (
                            <span
                              className={`font-bold ${
                                u.avg_percentage >= 80
                                  ? 'text-emerald-600'
                                  : u.avg_percentage >= 60
                                  ? 'text-amber-600'
                                  : 'text-rose-600'
                              }`}
                            >
                              {u.avg_percentage}%
                            </span>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              u.is_active
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {u.is_active ? 'Faol' : 'Bloklangan'}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          {!isSelf ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                disabled={updatingId === u.id}
                                onClick={() => handleToggleRole(u)}
                                title={u.role === 'admin' ? 'Talabaga tushirish' : 'Admin qilish'}
                                className="p-2 rounded-xl border border-slate-200 bg-white/80 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 transition-colors disabled:opacity-50"
                              >
                                <Shield className="h-4 w-4" />
                              </button>
                              <button
                                disabled={updatingId === u.id}
                                onClick={() => handleToggleActive(u)}
                                title={u.is_active ? 'Bloklash' : 'Faollashtirish'}
                                className={`p-2 rounded-xl border transition-colors disabled:opacity-50 ${
                                  u.is_active
                                    ? 'border-slate-200 bg-white/80 text-slate-600 hover:text-rose-600 hover:border-rose-200'
                                    : 'border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                                }`}
                              >
                                {u.is_active ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs font-medium text-slate-400">Siz</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-sm text-slate-400">
                        Foydalanuvchi topilmadi
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200/60 bg-slate-50/40">
              <p className="text-xs font-medium text-slate-500">
                Sahifa <span className="font-bold text-slate-800">{page}</span> / {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

export default AdminUsersPage;
