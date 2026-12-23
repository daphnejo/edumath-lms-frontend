import React, { useEffect, useState, useCallback } from 'react';
import { Search, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import adminApi from '../../api/adminApi';
import { Card, Loader, ErrorMessage, Button } from '../../components/common/Common';

const AdminResultsPage = () => {
  const [results, setResults] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const pageSize = 15;
  const totalPages = Math.max(1, Math.ceil(count / pageSize));

  const fetchResults = useCallback(() => {
    setLoading(true);
    setError('');
    adminApi
      .getResults({ page, page_size: pageSize, search: search.trim() })
      .then((res) => {
        setResults(res.data.results || []);
        setCount(res.data.count || 0);
      })
      .catch((err) => setError(err.response?.data?.detail || 'Natijalarni yuklab bo‘lmadi'))
      .finally(() => setLoading(false));
  }, [page, search]);

  useEffect(() => {
    const t = setTimeout(fetchResults, 250);
    return () => clearTimeout(t);
  }, [fetchResults]);

  const handleDelete = async (r) => {
    if (!window.confirm(`${r.user_name} ning "${r.topic_title}" natijasini o‘chirmoqchimisiz?`)) return;
    try {
      await adminApi.deleteResult(r.id);
      fetchResults();
    } catch (err) {
      setError(err.response?.data?.detail || 'O‘chirib bo‘lmadi');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Test natijalari</h1>
        <p className="text-sm font-medium text-slate-500 mt-1">
          Jami <span className="font-bold text-slate-800">{count}</span> ta topshirilgan test
        </p>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Talaba ismi, email yoki mavzu bo‘yicha qidirish..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-white/80 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          />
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
                    <th className="py-3.5 px-6">Talaba</th>
                    <th className="py-3.5 px-4">Mavzu</th>
                    <th className="py-3.5 px-4 text-center">Natija</th>
                    <th className="py-3.5 px-4 text-right">Sana</th>
                    <th className="py-3.5 px-6 text-right">Amal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {results.map((r) => (
                    <tr key={r.id} className="hover:bg-white/60 transition-colors">
                      <td className="py-3.5 px-6">
                        <p className="font-bold text-slate-800">{r.user_name}</p>
                        <p className="text-xs text-slate-500">{r.user_email}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-700">{r.topic_title}</p>
                        <p className="text-xs text-slate-400">{r.module_title}</p>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex rounded-xl px-3 py-1 text-xs font-extrabold ${
                            r.percentage >= 80
                              ? 'bg-emerald-50 text-emerald-700'
                              : r.percentage >= 60
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {r.score}/{r.total_questions} ({r.percentage}%)
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right text-xs font-medium text-slate-500 whitespace-nowrap">
                        {new Date(r.created_at).toLocaleDateString('uz-UZ')}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <button
                          onClick={() => handleDelete(r)}
                          title="O‘chirish"
                          className="p-2 rounded-xl border border-slate-200 bg-white/80 text-slate-500 hover:text-rose-600 hover:border-rose-200 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {results.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-sm text-slate-400">
                        Natija topilmadi
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200/60 bg-slate-50/40">
              <p className="text-xs font-medium text-slate-500">
                Sahifa <span className="font-bold text-slate-800">{page}</span> / {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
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

export default AdminResultsPage;
