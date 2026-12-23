import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search, ExternalLink } from 'lucide-react';
import adminApi from '../../api/adminApi';
import { Card, Loader, ErrorMessage, Button, Input } from '../../components/common/Common';
import AdminModal from '../../components/admin/AdminModal';

const emptyForm = { title: '', author: '', year: '', link: '', description: '' };

const AdminReferencesPage = () => {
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
      .getReferences({ search: search.trim(), page_size: 200 })
      .then((res) => setItems(res.data.results || res.data || []))
      .catch(() => setError('Adabiyotlarni yuklab bo‘lmadi'))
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
      title: item.title || '',
      author: item.author || '',
      year: item.year || '',
      link: item.link || '',
      description: item.description || '',
    });
    setModalOpen(true);
  };
  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await adminApi.updateReference(editing.id, form);
      } else {
        await adminApi.createReference(form);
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
    if (!window.confirm(`"${item.title}" adabiyotini o‘chirmoqchimisiz?`)) return;
    await adminApi.deleteReference(item.id);
    load();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Adabiyotlar</h1>
          <p className="text-sm font-medium text-slate-500 mt-1">Adabiyotlar ro‘yxatini boshqarish (CRUD)</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Yangi adabiyot
        </Button>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nomi yoki muallif bo‘yicha qidirish..."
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
                  <p className="text-base font-extrabold text-slate-900">{item.title}</p>
                  <p className="text-xs font-semibold text-indigo-600 mt-0.5">
                    {item.author}{item.year ? ` • ${item.year}` : ''}
                  </p>
                  {item.description && <p className="text-sm text-slate-600 mt-1">{item.description}</p>}
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:underline mt-1.5"
                    >
                      Havola <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button onClick={() => openEdit(item)} className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-indigo-600"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(item)} className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            ))}
            {items.length === 0 && <p className="py-12 text-center text-sm text-slate-400">Adabiyot topilmadi</p>}
          </div>
        )}
      </Card>

      <AdminModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Adabiyotni tahrirlash' : 'Yangi adabiyot'}>
        <form onSubmit={save} className="space-y-4">
          <Input label="Adabiyot nomi" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Muallif" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            <Input label="Yil" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} />
          </div>
          <Input label="Havola (URL)" type="url" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://..." />
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">Izoh</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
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

export default AdminReferencesPage;
