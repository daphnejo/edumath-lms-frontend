import React, { useEffect, useState, useCallback } from 'react';
import {
  BookOpen,
  HelpCircle,
  FileText,
  ChevronDown,
  ChevronUp,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import adminApi from '../../api/adminApi';
import { Card, Loader, ErrorMessage, Button, Input } from '../../components/common/Common';
import AdminModal from '../../components/admin/AdminModal';

const MATERIAL_TYPES = [
  { value: 'theory', label: 'Nazariy qism' },
  { value: 'practice', label: 'Amaliy qism' },
  { value: 'presentation', label: 'Prezentatsiya' },
  { value: 'assignment', label: 'Mustaqil ish' },
  { value: 'literature', label: 'Adabiyot' },
  { value: 'other', label: 'Boshqa' },
];

const emptyAnswers = () => [
  { text: '', is_correct: true },
  { text: '', is_correct: false },
  { text: '', is_correct: false },
  { text: '', is_correct: false },
];

const AdminContentPage = () => {
  const [modules, setModules] = useState([]);
  const [courses, setCourses] = useState([]);
  const [openIds, setOpenIds] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Module modal
  const [modModal, setModModal] = useState(false);
  const [editMod, setEditMod] = useState(null);
  const [modForm, setModForm] = useState({ course: '', title: '', description: '', order: 1, is_active: true });

  // Topic modal
  const [topicModal, setTopicModal] = useState(false);
  const [editTopic, setEditTopic] = useState(null);
  const [topicForm, setTopicForm] = useState({ module: '', title: '', description: '', order: 1, is_active: true });

  // Topic detail manager modal (materials & questions CRUD)
  const [activeTopic, setActiveTopic] = useState(null);
  const [activeTab, setActiveTab] = useState('questions');
  const [materials, setMaterials] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);

  // Material form inside topic modal
  const [matFormOpen, setMatFormOpen] = useState(false);
  const [editMat, setEditMat] = useState(null);
  const [matForm, setMatForm] = useState({ title: '', description: '', material_type: 'theory', external_url: '', order: 1 });

  // Question form inside topic modal
  const [qFormOpen, setQFormOpen] = useState(false);
  const [editQ, setEditQ] = useState(null);
  const [qForm, setQForm] = useState({ text: '', order: 1, is_active: true, answers: emptyAnswers() });

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadContent = useCallback(() => {
    setLoading(true);
    Promise.all([adminApi.getContent(), adminApi.getCourses()])
      .then(([contentRes, coursesRes]) => {
        const list = contentRes.data || [];
        setModules(list);
        setCourses(coursesRes.data || []);
        setOpenIds((prev) => (Object.keys(prev).length === 0 && list[0] ? { [list[0].id]: true } : prev));
      })
      .catch((err) => setError(err.response?.data?.detail || 'Kurs kontentini yuklab bo‘lmadi'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const loadTopicDetails = async (topic) => {
    setDetailLoading(true);
    try {
      const [mRes, qRes] = await Promise.all([
        adminApi.getMaterials({ topic: topic.id }),
        adminApi.getQuestions({ topic: topic.id }),
      ]);
      setMaterials(mRes.data || []);
      setQuestions(qRes.data || []);
    } catch {
      setError('Mavzu ichidagi ma’lumotlarni yuklab bo‘lmadi');
    } finally {
      setDetailLoading(false);
    }
  };

  const openTopicManager = (topic, tab = 'questions') => {
    setActiveTopic(topic);
    setActiveTab(tab);
    setMatFormOpen(false);
    setQFormOpen(false);
    setFormError('');
    loadTopicDetails(topic);
  };

  // Module CRUD
  const openCreateMod = () => {
    setEditMod(null);
    setModForm({ course: courses[0]?.id || '', title: '', description: '', order: modules.length + 1, is_active: true });
    setFormError('');
    setModModal(true);
  };
  const openEditMod = (m) => {
    setEditMod(m);
    setModForm({ course: courses[0]?.id || '', title: m.title, description: m.description || '', order: m.order || 1, is_active: true });
    setFormError('');
    setModModal(true);
  };
  const saveMod = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editMod) {
        await adminApi.updateModule(editMod.id, modForm);
      } else {
        await adminApi.createModule(modForm);
      }
      setModModal(false);
      loadContent();
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Modulni saqlab bo‘lmadi');
    } finally {
      setSaving(false);
    }
  };
  const deleteMod = async (m) => {
    if (!window.confirm(`"${m.title}" modulini va undagi barcha mavzularni o‘chirmoqchimisiz?`)) return;
    try {
      await adminApi.deleteModule(m.id);
      loadContent();
    } catch (err) {
      setError(err.response?.data?.detail || 'Modulni o‘chirib bo‘lmadi');
    }
  };

  // Topic CRUD
  const openCreateTopic = (m) => {
    setEditTopic(null);
    setTopicForm({ module: m.id, title: '', description: '', order: m.topics.length + 1, is_active: true });
    setFormError('');
    setTopicModal(true);
  };
  const openEditTopic = (t, moduleId) => {
    setEditTopic(t);
    setTopicForm({ module: moduleId, title: t.title, description: t.description || '', order: t.order || 1, is_active: t.is_active });
    setFormError('');
    setTopicModal(true);
  };
  const saveTopic = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editTopic) {
        await adminApi.updateTopic(editTopic.id, topicForm);
      } else {
        await adminApi.createTopic(topicForm);
      }
      setTopicModal(false);
      loadContent();
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Mavzuni saqlab bo‘lmadi');
    } finally {
      setSaving(false);
    }
  };
  const deleteTopic = async (t) => {
    if (!window.confirm(`"${t.title}" mavzusini o‘chirmoqchimisiz?`)) return;
    try {
      await adminApi.deleteTopic(t.id);
      loadContent();
    } catch (err) {
      setError(err.response?.data?.detail || 'Mavzuni o‘chirib bo‘lmadi');
    }
  };

  // Material CRUD
  const openCreateMat = () => {
    setEditMat(null);
    setMatForm({ title: '', description: '', material_type: 'theory', external_url: '', order: materials.length + 1 });
    setFormError('');
    setMatFormOpen(true);
  };
  const openEditMat = (mat) => {
    setEditMat(mat);
    setMatForm({
      title: mat.title,
      description: mat.description || '',
      material_type: mat.material_type || 'theory',
      external_url: mat.external_url || '',
      order: mat.order || 1,
    });
    setFormError('');
    setMatFormOpen(true);
  };
  const saveMat = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = { ...matForm, topic: activeTopic.id };
      if (editMat) {
        await adminApi.updateMaterial(editMat.id, payload);
      } else {
        await adminApi.createMaterial(payload);
      }
      setMatFormOpen(false);
      loadTopicDetails(activeTopic);
      loadContent();
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Materialni saqlab bo‘lmadi');
    } finally {
      setSaving(false);
    }
  };
  const deleteMat = async (mat) => {
    if (!window.confirm(`"${mat.title}" materialini o‘chirmoqchimisiz?`)) return;
    await adminApi.deleteMaterial(mat.id);
    loadTopicDetails(activeTopic);
    loadContent();
  };

  // Question CRUD
  const openCreateQ = () => {
    setEditQ(null);
    setQForm({ text: '', order: questions.length + 1, is_active: true, answers: emptyAnswers() });
    setFormError('');
    setQFormOpen(true);
  };
  const openEditQ = (q) => {
    setEditQ(q);
    setQForm({
      text: q.text,
      order: q.order || 1,
      is_active: q.is_active,
      answers: q.answers.length >= 2 ? q.answers.map((a) => ({ text: a.text, is_correct: a.is_correct })) : emptyAnswers(),
    });
    setFormError('');
    setQFormOpen(true);
  };
  const setCorrectAnswer = (idx) => {
    setQForm((prev) => ({
      ...prev,
      answers: prev.answers.map((a, i) => ({ ...a, is_correct: i === idx })),
    }));
  };
  const updateAnswerText = (idx, text) => {
    setQForm((prev) => ({
      ...prev,
      answers: prev.answers.map((a, i) => (i === idx ? { ...a, text } : a)),
    }));
  };
  const saveQ = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = { ...qForm, topic: activeTopic.id };
      if (editQ) {
        await adminApi.updateQuestion(editQ.id, payload);
      } else {
        await adminApi.createQuestion(payload);
      }
      setQFormOpen(false);
      loadTopicDetails(activeTopic);
      loadContent();
    } catch (err) {
      const d = err.response?.data;
      setFormError(d?.answers?.[0] || d?.detail || 'Savolni saqlab bo‘lmadi');
    } finally {
      setSaving(false);
    }
  };
  const deleteQ = async (q) => {
    if (!window.confirm('Ushbu test savolini o‘chirmoqchimisiz?')) return;
    await adminApi.deleteQuestion(q.id);
    loadTopicDetails(activeTopic);
    loadContent();
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Kurs kontenti</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Modullar, mavzular, materiallar va test savollarini to‘liq boshqarish (CRUD)
          </p>
        </div>
        <Button onClick={openCreateMod} className="gap-2">
          <Plus className="h-4 w-4" /> Yangi modul
        </Button>
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="space-y-4">
        {modules.map((m) => {
          const isOpen = !!openIds[m.id];
          const totalQ = m.topics.reduce((acc, t) => acc + t.questions_count, 0);
          const totalM = m.topics.reduce((acc, t) => acc + t.materials_count, 0);

          return (
            <Card key={m.id} className="p-0 overflow-hidden">
              <div className="px-6 py-4 flex items-center justify-between gap-3 hover:bg-white/60 transition-colors">
                <button
                  onClick={() => setOpenIds((p) => ({ ...p, [m.id]: !p[m.id] }))}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-extrabold text-slate-900 truncate">{m.title}</p>
                    <p className="text-xs font-medium text-slate-500">
                      {m.topics.length} ta mavzu • {totalQ} ta test • {totalM} ta material
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button size="sm" variant="secondary" onClick={() => openCreateTopic(m)}>
                    <Plus className="h-3.5 w-3.5 mr-1" /> Mavzu
                  </Button>
                  <button
                    onClick={() => openEditMod(m)}
                    title="Modulni tahrirlash"
                    className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-indigo-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => deleteMod(m)}
                    title="Modulni o‘chirish"
                    className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setOpenIds((p) => ({ ...p, [m.id]: !p[m.id] }))}
                    className="p-2 text-slate-400"
                  >
                    {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="border-t border-slate-200/60 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/60 text-[11px] uppercase tracking-wider text-slate-400 font-bold border-b border-slate-100">
                        <th className="py-3 px-6">Mavzu</th>
                        <th className="py-3 px-3 text-center">Testlar</th>
                        <th className="py-3 px-3 text-center">Materiallar</th>
                        <th className="py-3 px-3 text-center">Urinishlar</th>
                        <th className="py-3 px-6 text-right">Amallar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {m.topics.map((t) => (
                        <tr key={t.id} className="hover:bg-white/60 transition-colors">
                          <td className="py-3.5 px-6 font-semibold text-slate-800">{t.title}</td>
                          <td className="py-3.5 px-3 text-center">
                            <button
                              onClick={() => openTopicManager(t, 'questions')}
                              className="inline-flex items-center gap-1 rounded-full bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-700 transition-colors"
                            >
                              <HelpCircle className="h-3.5 w-3.5" /> {t.questions_count}
                            </button>
                          </td>
                          <td className="py-3.5 px-3 text-center">
                            <button
                              onClick={() => openTopicManager(t, 'materials')}
                              className="inline-flex items-center gap-1 rounded-full bg-amber-50 hover:bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700 transition-colors"
                            >
                              <FileText className="h-3.5 w-3.5" /> {t.materials_count}
                            </button>
                          </td>
                          <td className="py-3.5 px-3 text-center font-medium text-slate-600">{t.attempts_count}</td>
                          <td className="py-3.5 px-6 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => openEditTopic(t, m.id)}
                                title="Mavzuni tahrirlash"
                                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-indigo-600"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => deleteTopic(t)}
                                title="Mavzuni o‘chirish"
                                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-rose-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {m.topics.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                            Hali mavzu qo‘shilmagan
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Module Modal */}
      <AdminModal isOpen={modModal} onClose={() => setModModal(false)} title={editMod ? 'Modulni tahrirlash' : 'Yangi modul'}>
        <form onSubmit={saveMod} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Kurs</label>
            <select
              value={modForm.course}
              onChange={(e) => setModForm({ ...modForm, course: Number(e.target.value) })}
              required
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="">Kursni tanlang...</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <Input label="Modul nomi" value={modForm.title} onChange={(e) => setModForm({ ...modForm, title: e.target.value })} required />
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Tavsif</label>
            <textarea
              rows={3}
              value={modForm.description}
              onChange={(e) => setModForm({ ...modForm, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <Input label="Tartib raqami" type="number" min={1} value={modForm.order} onChange={(e) => setModForm({ ...modForm, order: Number(e.target.value) })} required />
          {formError && <ErrorMessage message={formError} />}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModModal(false)}>Bekor qilish</Button>
            <Button type="submit" isLoading={saving}>Saqlash</Button>
          </div>
        </form>
      </AdminModal>

      {/* Topic Modal */}
      <AdminModal isOpen={topicModal} onClose={() => setTopicModal(false)} title={editTopic ? 'Mavzuni tahrirlash' : 'Yangi mavzu'}>
        <form onSubmit={saveTopic} className="space-y-4">
          <Input label="Mavzu nomi" value={topicForm.title} onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })} required />
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Tavsif</label>
            <textarea
              rows={3}
              value={topicForm.description}
              onChange={(e) => setTopicForm({ ...topicForm, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <Input label="Tartib raqami" type="number" min={1} value={topicForm.order} onChange={(e) => setTopicForm({ ...topicForm, order: Number(e.target.value) })} required />
          {formError && <ErrorMessage message={formError} />}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setTopicModal(false)}>Bekor qilish</Button>
            <Button type="submit" isLoading={saving}>Saqlash</Button>
          </div>
        </form>
      </AdminModal>

      {/* Topic Materials & Questions Manager Modal */}
      <AdminModal
        isOpen={!!activeTopic}
        onClose={() => setActiveTopic(null)}
        title={activeTopic?.title || 'Mavzu kontenti'}
        maxWidth="max-w-3xl"
      >
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex gap-2">
              <button
                onClick={() => { setActiveTab('questions'); setQFormOpen(false); }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'questions' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}
              >
                Test savollari ({questions.length})
              </button>
              <button
                onClick={() => { setActiveTab('materials'); setMatFormOpen(false); }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'materials' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}
              >
                Materiallar ({materials.length})
              </button>
            </div>
            {activeTab === 'questions' ? (
              <Button size="sm" onClick={openCreateQ}><Plus className="h-3.5 w-3.5 mr-1" /> Savol</Button>
            ) : (
              <Button size="sm" onClick={openCreateMat}><Plus className="h-3.5 w-3.5 mr-1" /> Material</Button>
            )}
          </div>

          {detailLoading ? (
            <Loader />
          ) : activeTab === 'questions' ? (
            qFormOpen ? (
              <form onSubmit={saveQ} className="space-y-4 bg-slate-50/70 p-4 rounded-2xl border border-slate-200/60">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">Savol matni</label>
                  <textarea
                    rows={3}
                    value={qForm.text}
                    onChange={(e) => setQForm({ ...qForm, text: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <Input label="Tartib" type="number" min={1} value={qForm.order} onChange={(e) => setQForm({ ...qForm, order: Number(e.target.value) })} />
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Variantlar (to‘g‘risini belgilang)</p>
                  {qForm.answers.map((ans, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="correct_ans"
                        checked={ans.is_correct}
                        onChange={() => setCorrectAnswer(idx)}
                        className="h-4 w-4 text-indigo-600"
                      />
                      <input
                        type="text"
                        value={ans.text}
                        onChange={(e) => updateAnswerText(idx, e.target.value)}
                        placeholder={`Variant ${idx + 1}`}
                        required
                        className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
                {formError && <ErrorMessage message={formError} />}
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setQFormOpen(false)}>Bekor qilish</Button>
                  <Button type="submit" size="sm" isLoading={saving}>Saqlash</Button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                {questions.map((q, i) => (
                  <div key={q.id} className="p-4 rounded-2xl border border-slate-200/70 bg-white">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-bold text-slate-800">{i + 1}. {q.text}</p>
                      <div className="flex items-center gap-1 shrink-0">
                        <button onClick={() => openEditQ(q)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => deleteQ(q)} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                    <ul className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                      {q.answers.map((a) => (
                        <li
                          key={a.id}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${
                            a.is_correct ? 'bg-emerald-50 text-emerald-700 font-bold' : 'bg-slate-50 text-slate-600'
                          }`}
                        >
                          {a.is_correct && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                          <span className="truncate">{a.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {questions.length === 0 && <p className="text-center text-sm text-slate-400 py-8">Savollar yo‘q</p>}
              </div>
            )
          ) : matFormOpen ? (
            <form onSubmit={saveMat} className="space-y-4 bg-slate-50/70 p-4 rounded-2xl border border-slate-200/60">
              <Input label="Material nomi" value={matForm.title} onChange={(e) => setMatForm({ ...matForm, title: e.target.value })} required />
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">Turi</label>
                <select
                  value={matForm.material_type}
                  onChange={(e) => setMatForm({ ...matForm, material_type: e.target.value })}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm"
                >
                  {MATERIAL_TYPES.map((mt) => (
                    <option key={mt.value} value={mt.value}>{mt.label}</option>
                  ))}
                </select>
              </div>
              <Input label="Fayl havolasi (URL)" type="url" value={matForm.external_url} onChange={(e) => setMatForm({ ...matForm, external_url: e.target.value })} placeholder="https://..." required />
              <Input label="Tavsif" value={matForm.description} onChange={(e) => setMatForm({ ...matForm, description: e.target.value })} />
              <Input label="Tartib" type="number" min={1} value={matForm.order} onChange={(e) => setMatForm({ ...matForm, order: Number(e.target.value) })} />
              {formError && <ErrorMessage message={formError} />}
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setMatFormOpen(false)}>Bekor qilish</Button>
                <Button type="submit" size="sm" isLoading={saving}>Saqlash</Button>
              </div>
            </form>
          ) : (
            <div className="space-y-2.5">
              {materials.map((mat) => (
                <div key={mat.id} className="p-4 rounded-2xl border border-slate-200/70 bg-white flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{mat.title}</p>
                    <p className="text-xs text-slate-500 truncate">{mat.material_type} • {mat.external_url}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => openEditMat(mat)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => deleteMat(mat)} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
              {materials.length === 0 && <p className="text-center text-sm text-slate-400 py-8">Materiallar yo‘q</p>}
            </div>
          )}
        </div>
      </AdminModal>
    </div>
  );
};

export default AdminContentPage;
