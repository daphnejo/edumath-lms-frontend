import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, CheckCircle2 } from 'lucide-react';
import adminApi from '../../api/adminApi';
import { Card, Loader, ErrorMessage, Button, Input } from '../../components/common/Common';
import AdminModal from '../../components/admin/AdminModal';

const emptyAnswers = () => [
  { text: '', is_correct: true },
  { text: '', is_correct: false },
  { text: '', is_correct: false },
  { text: '', is_correct: false },
];

const AdminTestsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [topics, setTopics] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(searchParams.get('topic') || '');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    topic: '',
    text: '',
    order: 1,
    is_active: true,
    answers: emptyAnswers(),
  });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadTopics = useCallback(() => {
    adminApi
      .getTopics()
      .then((res) => setTopics(res.data || []))
      .catch(() => {});
  }, []);

  const loadQuestions = useCallback(() => {
    setLoading(true);
    setError('');
    const params = selectedTopic ? { topic: selectedTopic } : {};
    adminApi
      .getQuestions(params)
      .then((res) => setQuestions(res.data || []))
      .catch((err) => setError(err.response?.data?.detail || 'Test savollarini yuklab bo‘lmadi'))
      .finally(() => setLoading(false));
  }, [selectedTopic]);

  useEffect(() => {
    loadTopics();
  }, [loadTopics]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const handleTopicFilter = (val) => {
    setSelectedTopic(val);
    if (val) setSearchParams({ topic: val });
    else setSearchParams({});
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return questions;
    return questions.filter(
      (item) =>
        item.text?.toLowerCase().includes(q) ||
        item.topic_title?.toLowerCase().includes(q) ||
        item.answers?.some((a) => a.text?.toLowerCase().includes(q))
    );
  }, [questions, search]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      topic: selectedTopic || topics[0]?.id || '',
      text: '',
      order: filtered.length + 1,
      is_active: true,
      answers: emptyAnswers(),
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (q) => {
    setEditing(q);
    setForm({
      topic: q.topic,
      text: q.text || '',
      order: q.order || 1,
      is_active: !!q.is_active,
      answers:
        q.answers && q.answers.length >= 2
          ? q.answers.map((a) => ({ text: a.text, is_correct: !!a.is_correct }))
          : emptyAnswers(),
    });
    setFormError('');
    setModalOpen(true);
  };

  const setCorrect = (idx) => {
    setForm((prev) => ({
      ...prev,
      answers: prev.answers.map((a, i) => ({ ...a, is_correct: i === idx })),
    }));
  };

  const setAnswerText = (idx, text) => {
    setForm((prev) => ({
      ...prev,
      answers: prev.answers.map((a, i) => (i === idx ? { ...a, text } : a)),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = { ...form, topic: Number(form.topic) };
      if (editing) {
        await adminApi.updateQuestion(editing.id, payload);
      } else {
        await adminApi.createQuestion(payload);
      }
      setModalOpen(false);
      loadQuestions();
    } catch (err) {
      const d = err.response?.data;
      setFormError(d?.answers?.[0] || d?.topic?.[0] || d?.detail || 'Savolni saqlab bo‘lmadi');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (q) => {
    if (!window.confirm('Ushbu test savolini o‘chirmoqchimisiz?')) return;
    try {
      await adminApi.deleteQuestion(q.id);
      loadQuestions();
    } catch (err) {
      setError(err.response?.data?.detail || 'Savolni o‘chirib bo‘lmadi');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Test savollari</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Har bir mavzu bo‘yicha test savollari va javob variantlarini boshqarish (CRUD)
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Yangi savol
        </Button>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Savol yoki javob matni bo‘yicha qidirish..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white/80 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <select
            value={selectedTopic}
            onChange={(e) => handleTopicFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white/80 px-4 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Barcha mavzular ({questions.length})</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title} ({t.questions_count})
              </option>
            ))}
          </select>
        </div>
      </Card>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <Loader />
      ) : (
        <div className="space-y-3">
          {filtered.slice(0, 100).map((q, i) => (
            <Card key={q.id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-1">
                    {q.topic_title} • #{q.order}
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    {i + 1}. {q.text}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => openEdit(q)}
                    title="Tahrirlash"
                    className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-indigo-600 hover:border-indigo-200"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(q)}
                    title="O‘chirish"
                    className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-rose-600 hover:border-rose-200"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {(q.answers || []).map((a) => (
                  <li
                    key={a.id}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl ${
                      a.is_correct ? 'bg-emerald-50 text-emerald-700 font-bold border border-emerald-100' : 'bg-slate-50 text-slate-600'
                    }`}
                  >
                    {a.is_correct && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                    <span>{a.text}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
          {filtered.length > 100 && (
            <p className="text-center text-xs font-medium text-slate-500 py-2">
              Dastlabki 100 ta savol ko‘rsatilmoqda. Aniq mavzuni tanlang yoki qidiruvdan foydalaning.
            </p>
          )}
          {filtered.length === 0 && (
            <Card className="py-12 text-center text-sm text-slate-400">
              Savol topilmadi
            </Card>
          )}
        </div>
      )}

      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Savolni tahrirlash' : 'Yangi test savoli'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Mavzu</label>
            <select
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              required
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="">Mavzuni tanlang...</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Savol matni</label>
            <textarea
              rows={3}
              value={form.text}
              onChange={(e) => setForm({ ...form, text: e.target.value })}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">
              Javob variantlari (to‘g‘risini belgilang)
            </p>
            {form.answers.map((ans, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correct_ans"
                  checked={ans.is_correct}
                  onChange={() => setCorrect(idx)}
                  className="h-4 w-4 text-indigo-600 shrink-0"
                />
                <input
                  type="text"
                  value={ans.text}
                  onChange={(e) => setAnswerText(idx, e.target.value)}
                  placeholder={`Variant ${idx + 1}`}
                  required
                  className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-6">
            <div className="w-32">
              <Input
                label="Tartib"
                type="number"
                min={1}
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
              />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer pt-5">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                className="rounded border-slate-300 text-indigo-600"
              />
              Faol savol
            </label>
          </div>
          {formError && <ErrorMessage message={formError} />}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={saving}>
              Saqlash
            </Button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default AdminTestsPage;
