import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import adminApi from '../../api/adminApi';
import { Card, Loader, ErrorMessage, Button, Input } from '../../components/common/Common';
import AdminModal from '../../components/admin/AdminModal';

const emptyForm = { term_uz: '', term_en: '', term_ru: '', definition: '' };

const AdminGlossaryPage = () => {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getGlossary({ search: search.trim(), page_size: 200 })
      .then((res) => setItems(res.data.results || res.data || []))
      .catch(() => setError('Glossariyni yuklab bo‘lmadi'))
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };
  const openEdit = (item) => {
    setEditing(item);
    setForm({
      term_uz: item.term_uz || '',
      term_en: item.term_en || '',
      term_ru: item.term_ru || '',
      definition: item.definition || '',
    });
    setModalOpen(true);
  };
  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await adminApi.updateGlossary(editing.id, form);
      } else {
        await adminApi.createGlossary(form);
      }
      setModalOpen(false);
      load();
    } catch {
      setError('Saqlashda xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };
  const remove = async (item) => {
    if (!window.confirm(`"${item.term_uz}" atamasini o‘chirmoqchimisiz?`)) return;
    await adminApi.deleteGlossary(item.id);
    load();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Glossariy</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Atamalar lug‘atini qo‘shish, tahrirlash va o‘chirish</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Yangi atama
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Atama bo‘yicha qidirish..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-white/80 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </Card>

      {error && <ErrorMessage message={error} />}

      <Card className="p-0 overflow-hidden">
        {loading ? (
          <Loader />
        ) : (
          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <div key={item.id} className="p-5 flex items-start justify-between gap-4 hover:bg-white/60">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-extrabold text-slate-900">{item.term_uz}</p>
                    {item.term_en && <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">{item.term_en}</span>}
                    {item.term_ru && <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{item.term_ru}</span>}
                  </div>
                  <p className="text-sm text-slate-600 mt-1">{item.definition}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button onClick={() => openEdit(item)} className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-indigo-600"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(item)} className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
            {items.length === 0 && <p className="py-12 text-center text-sm text-slate-400">Atama topilmadi</p>}
          </div>
        )}
      </Card>

      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Atamani tahrirlash' : 'Yangi atama'}>
        <form onSubmit={save} className="space-y-4">
          <Input label="O‘zbekcha atama" value={form.term_uz} onChange={(e) => setForm({ ...form, term_uz: e.target.value })} required />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Inglizcha" value={form.term_en} onChange={(e) => setForm({ ...form, term_en: e.target.value })} />
            <Input label="Ruscha" value={form.term_ru} onChange={(e) => setForm({ ...form, term_ru: e.target.value })} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Ta’rif</label>
            <textarea
              rows={4}
              value={form.definition}
              onChange={(e) => setForm({ ...form, definition: e.target.value })}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Bekor qilish</Button>
            <Button type="submit" isLoading={saving}>Saqlash</Button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
};

export default AdminGlossaryPage;
