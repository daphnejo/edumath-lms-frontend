import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, ExternalLink, FileText, Upload, Link2, CheckCircle2 } from 'lucide-react';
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

const typeLabel = (val) => MATERIAL_TYPES.find((t) => t.value === val)?.label || val;

const AdminMaterialsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [topics, setTopics] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(searchParams.get('topic') || '');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    topic: '',
    title: '',
    description: '',
    material_type: 'theory',
    external_url: '',
    order: 1,
  });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadMode, setUploadMode] = useState('file'); // 'file' | 'url'
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadedName, setUploadedName] = useState('');

  const loadTopics = useCallback(() => {
    adminApi
      .getTopics()
      .then((res) => setTopics(res.data || []))
      .catch(() => {});
  }, []);

  const loadMaterials = useCallback(() => {
    setLoading(true);
    setError('');
    const params = selectedTopic ? { topic: selectedTopic } : {};
    adminApi
      .getMaterials(params)
      .then((res) => setMaterials(res.data || []))
      .catch((err) => setError(err.response?.data?.detail || 'Materiallarni yuklab bo‘lmadi'))
      .finally(() => setLoading(false));
  }, [selectedTopic]);

  useEffect(() => {
    loadTopics();
  }, [loadTopics]);

  useEffect(() => {
    loadMaterials();
  }, [loadMaterials]);

  const handleTopicFilter = (val) => {
    setSelectedTopic(val);
    if (val) setSearchParams({ topic: val });
    else setSearchParams({});
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return materials;
    return materials.filter(
      (m) =>
        m.title?.toLowerCase().includes(q) ||
        m.topic_title?.toLowerCase().includes(q) ||
        m.external_url?.toLowerCase().includes(q)
    );
  }, [materials, search]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      topic: selectedTopic || topics[0]?.id || '',
      title: '',
      description: '',
      material_type: 'theory',
      external_url: '',
      order: filtered.length + 1,
    });
    setUploadMode('file');
    setUploadedName('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (m) => {
    setEditing(m);
    setForm({
      topic: m.topic,
      title: m.title || '',
      description: m.description || '',
      material_type: m.material_type || 'theory',
      external_url: m.external_url || '',
      order: m.order || 1,
    });
    setUploadMode('url');
    setUploadedName('');
    setFormError('');
    setModalOpen(true);
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    setFormError('');
    setUploadedName('');
    try {
      const res = await adminApi.uploadMaterialFile(file, form.topic || selectedTopic);
      const url = res.data?.url;
      if (!url) throw new Error('Server URL qaytarmadi');
      setForm((prev) => ({
        ...prev,
        external_url: url,
        title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
      }));
      setUploadedName(file.name);
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Faylni Supabase Storage ga yuklab bo‘lmadi');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = { ...form, topic: Number(form.topic) };
      if (editing) {
        await adminApi.updateMaterial(editing.id, payload);
      } else {
        await adminApi.createMaterial(payload);
      }
      setModalOpen(false);
      loadMaterials();
    } catch (err) {
      const d = err.response?.data;
      setFormError(d?.external_url?.[0] || d?.topic?.[0] || d?.detail || 'Materialni saqlab bo‘lmadi');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (m) => {
    if (!window.confirm(`"${m.title}" materialini o‘chirmoqchimisiz?`)) return;
    try {
      await adminApi.deleteMaterial(m.id);
      loadMaterials();
    } catch (err) {
      setError(err.response?.data?.detail || 'Materialni o‘chirib bo‘lmadi');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Materiallar</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Barcha mavzular bo‘yicha ma’ruza, amaliy, prezentatsiya va mustaqil ish fayllari CRUD
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Yangi material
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
              placeholder="Material nomi yoki havola bo‘yicha qidirish..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white/80 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <select
            value={selectedTopic}
            onChange={(e) => handleTopicFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white/80 px-4 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Barcha mavzular ({materials.length})</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title} ({t.materials_count})
              </option>
            ))}
          </select>
        </div>
      </Card>

      {error && <ErrorMessage message={error} />}

      <Card className="p-0 overflow-hidden">
        {loading ? (
          <Loader />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/60 bg-slate-50/60 text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                  <th className="py-3.5 px-6">Material</th>
                  <th className="py-3.5 px-4">Mavzu</th>
                  <th className="py-3.5 px-4">Turi</th>
                  <th className="py-3.5 px-4 text-center">Tartib</th>
                  <th className="py-3.5 px-6 text-right">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-white/60 transition-colors">
                    <td className="py-3.5 px-6">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <FileText className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800">{m.title}</p>
                          {m.external_url && (
                            <a
                              href={m.external_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-sky-600 hover:underline mt-0.5"
                            >
                              Faylni ochish <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-600">{m.topic_title}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 whitespace-nowrap">
                        {typeLabel(m.material_type)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-slate-600">{m.order}</td>
                    <td className="py-3.5 px-6 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEdit(m)}
                          title="Tahrirlash"
                          className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-indigo-600 hover:border-indigo-200"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(m)}
                          title="O‘chirish"
                          className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-rose-600 hover:border-rose-200"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-sm text-slate-400">
                      Material topilmadi
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Materialni tahrirlash' : 'Yangi material qo‘shish'}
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
          <Input
            label="Material nomi"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Turi</label>
            <select
              value={form.material_type}
              onChange={(e) => setForm({ ...form, material_type: e.target.value })}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {MATERIAL_TYPES.map((mt) => (
                <option key={mt.value} value={mt.value}>
                  {mt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">
              Fayl manbasi
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setUploadMode('file')}
                className={`h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  uploadMode === 'file'
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Upload className="h-3.5 w-3.5" /> Fayl yuklash (Supabase)
              </button>
              <button
                type="button"
                onClick={() => setUploadMode('url')}
                className={`h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  uploadMode === 'url'
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Link2 className="h-3.5 w-3.5" /> URL kiritish
              </button>
            </div>

            {uploadMode === 'file' ? (
              <div className="space-y-2">
                <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 hover:bg-indigo-50/40 hover:border-indigo-300 transition-colors p-5 cursor-pointer text-center">
                  <Upload className="h-6 w-6 text-indigo-600 mb-1.5" />
                  <span className="text-sm font-bold text-slate-700">
                    {uploadingFile ? 'Supabase Storage ga yuklanmoqda...' : 'Faylni tanlang (max 50 MB)'}
                  </span>
                  <span className="text-xs text-slate-400 mt-0.5">
                    PDF, PPTX, PPSX, DOC, DOCX, XLS, XLSX va boshqalar
                  </span>
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    disabled={uploadingFile}
                    className="hidden"
                  />
                </label>
                {uploadedName && (
                  <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Yuklandi: {uploadedName}
                  </p>
                )}
              </div>
            ) : null}

            <Input
              label="Fayl havolasi (URL)"
              type="url"
              value={form.external_url}
              onChange={(e) => setForm({ ...form, external_url: e.target.value })}
              placeholder="Fayl yuklanganda avtomatik to‘ldiriladi yoki URL kiriting"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Tavsif</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <Input
            label="Tartib raqami"
            type="number"
            min={1}
            value={form.order}
            onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
          />
          {formError && <ErrorMessage message={formError} />}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Bekor qilish
            </Button>
            <Button type="submit" isLoading={saving} disabled={uploadingFile}>
              Saqlash
            </Button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default AdminMaterialsPage;
