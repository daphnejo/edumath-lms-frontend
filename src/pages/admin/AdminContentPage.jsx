import React, { useEffect, useState } from 'react';
import { BookOpen, HelpCircle, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import adminApi from '../../api/adminApi';
import { Card, Loader, ErrorMessage } from '../../components/common/Common';

const AdminContentPage = () => {
  const [modules, setModules] = useState([]);
  const [openIds, setOpenIds] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi
      .getContent()
      .then((res) => {
        const list = res.data || [];
        setModules(list);
        const initialOpen = {};
        if (list[0]) initialOpen[list[0].id] = true;
        setOpenIds(initialOpen);
      })
      .catch((err) => setError(err.response?.data?.detail || 'Kurs kontentini yuklab bo‘lmadi'))
      .finally(() => setLoading(false));
  }, []);

  const toggle = (id) => setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Kurs kontenti</h1>
        <p className="text-sm font-medium text-slate-500 mt-1">
          Barcha modullar, mavzular, testlar va materiallar kesimidagi holat
        </p>
      </div>

      <div className="space-y-4">
        {modules.map((m) => {
          const isOpen = !!openIds[m.id];
          const totalQ = m.topics.reduce((acc, t) => acc + t.questions_count, 0);
          const totalM = m.topics.reduce((acc, t) => acc + t.materials_count, 0);

          return (
            <Card key={m.id} className="p-0 overflow-hidden">
              <button
                onClick={() => toggle(m.id)}
                className="w-full px-6 py-5 flex items-center justify-between gap-4 hover:bg-white/60 transition-colors text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-extrabold text-slate-900 truncate">{m.title}</p>
                    <p className="text-xs font-medium text-slate-500">
                      {m.topics.length} ta mavzu • {totalQ} ta test savoli • {totalM} ta material
                    </p>
                  </div>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-5 w-5 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-slate-400 shrink-0" />
                )}
              </button>

              {isOpen && (
                <div className="border-t border-slate-200/60 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/60 text-[11px] uppercase tracking-wider text-slate-400 font-bold border-b border-slate-100">
                        <th className="py-3 px-6">Mavzu</th>
                        <th className="py-3 px-3 text-center">Test savollari</th>
                        <th className="py-3 px-3 text-center">Materiallar</th>
                        <th className="py-3 px-3 text-center">Urinishlar</th>
                        <th className="py-3 px-6 text-right">O‘rtacha ball</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {m.topics.map((t) => (
                        <tr key={t.id} className="hover:bg-white/60 transition-colors">
                          <td className="py-3.5 px-6 font-semibold text-slate-800">{t.title}</td>
                          <td className="py-3.5 px-3 text-center">
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                              <HelpCircle className="h-3 w-3" /> {t.questions_count}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-center">
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                              <FileText className="h-3 w-3" /> {t.materials_count}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-center font-medium text-slate-600">
                            {t.attempts_count}
                          </td>
                          <td className="py-3.5 px-6 text-right font-bold text-slate-800">
                            {t.avg_percentage !== null ? `${t.avg_percentage}%` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default AdminContentPage;
