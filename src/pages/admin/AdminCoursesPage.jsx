import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, BookOpen, CheckCircle2, XCircle } from 'lucide-react';
import adminApi from '../../api/adminApi';
import { Card, Loader, ErrorMessage, Button, Input } from '../../components/common/Common';
import AdminModal from '../../components/admin/AdminModal';

const emptyForm = { title: '', slug: '', description: '', is_active: true };

const AdminCoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    adminApi
      .getCourses()
      .then((res) => setCourses(res.data || []))
      .catch((err) => setError(err.response?.data?.detail || 'Kurslarni yuklab bo‘lmadi'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      title: c.title || '',
      slug: c.slug || '',
      description: c.description || '',
      is_active: !!c.is_active,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        is_active: form.is_active,
      };
      if (form.slug.trim()) payload.slug = form.slug.trim();

      if (editing) {
        await adminApi.updateCourse(editing.id, payload);
      } else {
        await adminApi.createCourse(payload);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      const d = err.response?.data;
      setFormError(d?.slug?.[0] || d?.title?.[0] || d?.detail || 'Kursni saqlab bo‘lmadi');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`"${c.title}" kursini va unga tegishli barcha modullarni o‘chirmoqchimisiz?`)) return;
    try {
      await adminApi.deleteCourse(c.id);
      load();
    } catch (err) {
      setError(err.response?.data?.detail || 'Kursni o‘chirib bo‘lmadi');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Kurslar</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Yangi kurs qo‘shish, tahrirlash, faolligini boshqarish va o‘chirish
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Yangi kurs
        </Button>
      </div>

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <Loader />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {courses.map((c) => (
            <Card key={c.id} className="p-6 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg font-extrabold text-slate-900 truncate">{c.title}</h2>
                    <p className="text-xs font-mono text-slate-400 truncate">/{c.slug}</p>
                  </div>
                </div>
                <span
                  className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    c.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {c.is_active ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                  {c.is_active ? 'Faol' : 'Nofaol'}
                </span>
              </div>

              <p className="text-sm text-slate-600 line-clamp-3">{c.description || 'Tavsif kiritilmagan'}</p>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-500">
                  {c.modules_count ?? 0} ta modul
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEdit(c)}
                    title="Tahrirlash"
                    className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-indigo-600 hover:border-indigo-200 transition-colors"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(c)}
                    title="O‘chirish"
                    className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-rose-600 hover:border-rose-200 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
          {courses.length === 0 && (
            <Card className="md:col-span-2 py-12 text-center text-sm text-slate-400">
              Hali kurs yaratilmagan. “Yangi kurs” tugmasini bosing.
            </Card>
          )}
        </div>
      )}

      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Kursni tahrirlash' : 'Yangi kurs yaratish'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Kurs nomi"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <Input
            label="Slug (ixtiyoriy — avtomatik yaratiladi)"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            placeholder="masalan: iqtisodchilar-uchun-matematika"
          />
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">
              Tavsif
            </label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Faol kurs (talabalarga ko‘rinadi)
          </label>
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

export default AdminCoursesPage;
