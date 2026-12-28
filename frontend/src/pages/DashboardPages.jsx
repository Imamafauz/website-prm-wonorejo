import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Eye, FileText, LoaderCircle, Mail, PenLine, Plus, Save, Trash2 } from 'lucide-react';
import { EmptyState, ErrorState, FieldError, LoadingState, MediaImage, PageIntro, PageMeta } from '../components/ui';
import { formatDate, formatDateTime } from '../utils/date';
import { useResource } from '../hooks/useResource';
import { useAuth } from '../context/useAuth';
import { apiGet, apiRequest, fieldError, getResults } from '../services/api';

function statusClass(status) {
  return status === 'TERBIT' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800';
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setError(''); setSubmitting(true);
    try {
      await login(form.username, form.password);
      navigate(location.state?.from || '/kelola', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Nama pengguna atau kata sandi tidak sesuai.');
    } finally { setSubmitting(false); }
  };
  return <><PageMeta title="Masuk pengurus" description="Masuk ke ruang pengelolaan konten PRM Wonorejo." /><PageIntro eyebrow="Ruang pengurus" title="Masuk pengurus" description="Gunakan akun staf yang telah disiapkan di Django Admin." compact /><section className="page-wrap py-12 sm:py-16"><div className="surface-card mx-auto max-w-md p-6 sm:p-8"><div className="mb-6 flex h-12 w-12 items-center justify-center rounded bg-light-primary-container text-light-primary"><FileText size={22} /></div><h2 className="text-xl font-bold">Akses pengelolaan</h2><p className="body-copy mt-2 text-sm">Autentikasi menggunakan token JWT dari server.</p>{error && <div className="mt-5 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-900" role="alert">{error}</div>}<form onSubmit={submit} className="mt-6 space-y-4"><div><label className="field-label" htmlFor="username">Nama pengguna</label><input id="username" name="username" autoComplete="username" required value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} className="field-control" /></div><div><label className="field-label" htmlFor="password">Kata sandi</label><input id="password" name="password" type="password" autoComplete="current-password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="field-control" /></div><button disabled={submitting} type="submit" className="btn-primary mt-2 w-full">{submitting ? <><LoaderCircle size={16} className="animate-spin" />Memeriksa akun…</> : 'Masuk ke dashboard'}</button></form><p className="mt-5 text-center text-xs text-light-on-surface-variant">Akses dashboard hanya diberikan kepada akun staf.</p></div></section></>;
}

export function DashboardHome() {
  const resource = useResource(async () => {
    const [articles, messages] = await Promise.all([apiGet('/api/kelola/berita/'), apiGet('/api/kelola/pesan/')]);
    const articleList = getResults(articles);
    const messageList = getResults(messages);
    return { articles: articleList, messages: messageList };
  }, []);
  const articles = resource.data?.articles || [];
  const messages = resource.data?.messages || [];
  const stats = [
    { label: 'Total berita', value: articles.length, icon: FileText },
    { label: 'Berita terbit', value: articles.filter((item) => item.status === 'TERBIT').length, icon: Eye },
    { label: 'Pesan belum dibaca', value: messages.filter((item) => !item.sudah_dibaca).length, icon: Mail },
  ];
  return <><PageMeta title="Dashboard pengurus" description="Ringkasan pengelolaan konten dan pesan masuk." /><PageIntro eyebrow="Ringkasan portal" title="Selamat datang di ruang pengurus" description="Kelola berita dan tanggapi pesan yang masuk melalui portal." compact />{resource.loading ? <div className="mt-6"><LoadingState /></div> : resource.error ? <div className="mt-6"><ErrorState message={resource.error} onRetry={resource.reload} /></div> : <><div className="mt-6 grid gap-4 sm:grid-cols-3">{stats.map(({ label, value, icon: Icon }) => <article className="surface-card flex items-center gap-4 p-5" key={label}><span className="flex h-11 w-11 items-center justify-center rounded bg-light-primary-container text-light-primary"><Icon size={20} /></span><div><p className="text-2xl font-bold text-light-primary">{value}</p><p className="mt-1 text-xs text-light-on-surface-variant">{label}</p></div></article>)}</div><section className="mt-9"><div className="mb-4 flex items-end justify-between gap-4"><div><p className="eyebrow">Aktivitas terbaru</p><h2 className="section-title">Daftar berita</h2></div><Link to="/kelola/berita" className="inline-flex items-center gap-1 text-xs font-bold text-light-primary">Lihat semua <ArrowRight size={15} /></Link></div>{articles.length ? <div className="space-y-3">{articles.slice(0, 5).map((item) => <article key={item.id} className="surface-card flex flex-wrap items-center justify-between gap-3 p-4"><div className="min-w-0"><h3 className="truncate text-sm font-bold">{item.judul}</h3><p className="mt-1 text-xs text-light-on-surface-variant">Diperbarui {formatDate(item.diperbarui_pada || item.tanggal_terbit)}</p></div><span className={`rounded px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${statusClass(item.status)}`}>{item.status === 'TERBIT' ? 'Terbit' : 'Draf'}</span></article>)}</div> : <EmptyState title="Belum ada berita" message="Buat berita pertama untuk memulai pengelolaan publikasi." />}</section><section className="mt-9 rounded-lg bg-light-primary-dark p-6 text-white sm:p-8"><p className="text-xs font-bold uppercase tracking-[.14em] text-light-secondary">Pesan masuk</p><h2 className="mt-2 text-xl font-bold">{stats[2].value ? `${stats[2].value} pesan belum dibaca` : 'Tidak ada pesan baru'}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-white/70">Buka daftar pesan untuk membaca isi dan memperbarui status pesan.</p><Link to="/kelola/pesan" className="mt-5 inline-flex items-center gap-2 rounded bg-white px-4 py-2.5 text-xs font-bold text-light-primary">Buka pesan masuk <ArrowRight size={15} /></Link></section></>}</>;
}

export function NewsManager() {
  const navigate = useNavigate();
  const resource = useResource(() => apiGet('/api/kelola/berita/'), []);
  const articles = getResults(resource.data);
  const remove = async (article) => {
    if (!window.confirm(`Hapus berita “${article.judul}”? Tindakan ini tidak dapat dibatalkan.`)) return;
    try {
      await apiRequest(`/api/kelola/berita/${encodeURIComponent(article.slug)}/`, { method: 'DELETE' });
      resource.reload();
    } catch (error) {
      window.alert(error.message || 'Berita gagal dihapus.');
    }
  };
  return <><PageMeta title="Daftar berita" description="Kelola berita dan status publikasi." /><div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Konten publikasi</p><h1 className="section-title">Daftar berita</h1><p className="body-copy mt-2 text-sm">Berita draf dan terbit dapat dikelola dari halaman ini.</p></div><button onClick={() => navigate('/kelola/berita/baru')} type="button" className="btn-primary"><Plus size={16} />Tambah berita</button></div>{resource.loading ? <LoadingState /> : resource.error ? <ErrorState message={resource.error} onRetry={resource.reload} /> : articles.length ? <div className="space-y-3">{articles.map((article) => <article key={article.id} className="surface-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center"><MediaImage src={article.gambar_sampul} alt={article.judul} className="h-20 w-full rounded object-cover sm:w-28" fallbackClassName="h-20 w-full rounded sm:w-28" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-bold">{article.judul}</h2><span className={`rounded px-2 py-1 text-[9px] font-bold uppercase tracking-wider ${statusClass(article.status)}`}>{article.status === 'TERBIT' ? 'Terbit' : 'Draf'}</span></div><p className="mt-1 line-clamp-2 text-xs text-light-on-surface-variant">{article.ringkasan || article.isi}</p><p className="mt-2 text-[10px] text-light-outline">Tanggal publikasi: {formatDateTime(article.tanggal_terbit)}</p></div><div className="flex shrink-0 gap-2"><Link to={`/kelola/berita/${article.slug}/edit`} className="btn-secondary min-h-9 px-3 py-2 text-xs"><PenLine size={14} />Ubah</Link><button type="button" onClick={() => remove(article)} className="inline-flex min-h-9 items-center gap-1.5 rounded border border-red-200 px-3 py-2 text-xs font-bold text-red-800 hover:bg-red-50"><Trash2 size={14} />Hapus</button></div></article>)}</div> : <EmptyState title="Belum ada berita" message="Klik “Tambah berita” untuk membuat draf atau publikasi baru." />}</>;
}

function toLocalInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return adjusted.toISOString().slice(0, 16);
}

function currentLocalInput() {
  const adjusted = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000);
  return adjusted.toISOString().slice(0, 16);
}

const initialArticle = () => ({ judul: '', ringkasan: '', isi: '', status: 'DRAF', tanggal_terbit: currentLocalInput() });

export function NewsEditor() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(slug);
  const resource = useResource(() => editing ? apiGet(`/api/kelola/berita/${encodeURIComponent(slug)}/`) : Promise.resolve(null), [slug]);
  const [form, setForm] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [localImagePreview, setLocalImagePreview] = useState('');
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  const formValue = form || (editing && resource.data ? {
    judul: resource.data.judul || '',
    ringkasan: resource.data.ringkasan || '',
    isi: resource.data.isi || '',
    status: resource.data.status || 'DRAF',
    tanggal_terbit: toLocalInput(resource.data.tanggal_terbit),
  } : initialArticle());

  const submit = async (event) => {
    event.preventDefault(); setSaving(true); setErrors({}); setNotice('');
    const body = new FormData();
    Object.entries(formValue).forEach(([key, value]) => body.append(key, key === 'tanggal_terbit' ? new Date(value).toISOString() : value));
    if (imageFile) body.append('gambar_sampul', imageFile);
    try {
      await apiRequest(editing ? `/api/kelola/berita/${encodeURIComponent(slug)}/` : '/api/kelola/berita/', { method: editing ? 'PATCH' : 'POST', body });
      navigate('/kelola/berita', { replace: true });
    } catch (error) {
      if (error.status === 400 && error.data) setErrors(Object.fromEntries(['judul', 'ringkasan', 'isi', 'tanggal_terbit', 'status', 'gambar_sampul'].map((key) => [key, fieldError(error.data, key)]).filter(([, value]) => value)));
      else setNotice(error.message || 'Berita belum berhasil disimpan.');
    } finally { setSaving(false); }
  };

  if (editing && resource.loading) return <><PageMeta title="Editor berita" description="Memuat berita untuk diedit." /><LoadingState /></>;
  if (editing && resource.error) return <><PageMeta title="Editor berita" description="Formulir pengelolaan berita." /><ErrorState message={resource.error} onRetry={resource.reload} /></>;
  const selectImage = (event) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
    if (!file) { setLocalImagePreview(''); return; }
    const reader = new FileReader();
    reader.onload = () => setLocalImagePreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };
  const displayedImage = localImagePreview || resource.data?.gambar_sampul || '';
  return <><PageMeta title={editing ? 'Editor berita' : 'Tambah berita'} description="Formulir pengelolaan berita dan gambar sampul." /><div className="mb-6"><Link to="/kelola/berita" className="inline-flex items-center gap-2 text-xs font-bold text-light-primary"><ArrowLeft size={15} />Kembali ke daftar berita</Link><p className="eyebrow mt-5">Pengaturan publikasi</p><h1 className="section-title">{editing ? 'Editor berita' : 'Tulis berita'}</h1><p className="body-copy mt-2 text-sm">Isi judul dan konten. Draf tidak muncul pada halaman publik.</p></div>{notice && <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-900" role="alert">{notice}</div>}<form onSubmit={submit} className="grid gap-5 xl:grid-cols-[1fr_320px]"><section className="surface-card space-y-5 p-5 sm:p-7"><div><label htmlFor="article-title" className="field-label">Judul berita</label><input id="article-title" required maxLength={220} className="field-control" value={formValue.judul} onChange={(event) => setForm({ ...formValue, judul: event.target.value })} /><FieldError>{errors.judul}</FieldError></div><div><label htmlFor="article-summary" className="field-label">Ringkasan</label><textarea id="article-summary" rows={3} maxLength={400} className="field-control resize-y" value={formValue.ringkasan} onChange={(event) => setForm({ ...formValue, ringkasan: event.target.value })} /><FieldError>{errors.ringkasan}</FieldError></div><div><label htmlFor="article-content" className="field-label">Isi berita</label><textarea id="article-content" required rows={14} className="field-control resize-y leading-7" value={formValue.isi} onChange={(event) => setForm({ ...formValue, isi: event.target.value })} /><FieldError>{errors.isi}</FieldError></div></section><aside className="space-y-5"><section className="surface-card p-5"><h2 className="text-sm font-bold">Pengaturan publikasi</h2><div className="mt-4"><label htmlFor="article-status" className="field-label">Status</label><select id="article-status" className="field-control" value={formValue.status} onChange={(event) => setForm({ ...formValue, status: event.target.value })}><option value="DRAF">Draf</option><option value="TERBIT">Terbit</option></select><FieldError>{errors.status}</FieldError></div><div className="mt-4"><label htmlFor="article-date" className="field-label">Tanggal terbit</label><input id="article-date" type="datetime-local" required className="field-control" value={formValue.tanggal_terbit} onChange={(event) => setForm({ ...formValue, tanggal_terbit: event.target.value })} /><FieldError>{errors.tanggal_terbit}</FieldError></div></section><section className="surface-card p-5"><h2 className="text-sm font-bold">Gambar sampul</h2><div className="mt-4 overflow-hidden rounded border border-light-outline-variant"><MediaImage src={displayedImage} alt="Pratinjau gambar sampul" className="aspect-[4/3] w-full object-cover" fallbackClassName="aspect-[4/3] w-full" /></div><label htmlFor="article-image" className="field-label mt-4">Pilih gambar</label><input id="article-image" type="file" accept="image/*" onChange={selectImage} className="block w-full text-xs text-light-on-surface-variant file:mr-3 file:rounded file:border-0 file:bg-light-primary-container file:px-3 file:py-2 file:text-xs file:font-bold file:text-light-primary" />{imageFile && <p className="mt-2 break-all text-[10px] text-light-on-surface-variant">{imageFile.name}</p>}<p className="mt-2 text-[10px] leading-4 text-light-on-surface-variant">Gunakan gambar yang berizin. Berkas dikirim ke API dengan multipart/form-data.</p><FieldError>{errors.gambar_sampul}</FieldError></section><button disabled={saving} type="submit" className="btn-primary w-full">{saving ? <><LoaderCircle size={16} className="animate-spin" />Menyimpan…</> : <><Save size={16} />{editing ? 'Simpan perubahan' : 'Simpan berita'}</>}</button></aside></form></>;
}

export function MessageManager() {
  const resource = useResource(() => apiGet('/api/kelola/pesan/'), []);
  const [selectedId, setSelectedId] = useState(null);
  const [notice, setNotice] = useState('');
  const messages = getResults(resource.data);
  const selected = messages.find((item) => item.id === selectedId) || null;

  const markRead = async (message) => {
    setNotice('');
    try {
      await apiRequest(`/api/kelola/pesan/${message.id}/tandai-dibaca/`, { method: 'PATCH', body: JSON.stringify({}) });
      setNotice('Pesan ditandai sudah dibaca.');
      resource.reload();
    } catch (error) { setNotice(error.message || 'Status pesan gagal diperbarui.'); }
  };

  return <><PageMeta title="Pesan masuk" description="Baca dan tandai pesan dari masyarakat." /><p className="eyebrow">Komunikasi warga</p><h1 className="section-title">Pesan masuk</h1><p className="body-copy mt-2 text-sm">Pesan hanya dapat dibaca dan ditandai sudah dibaca.</p>{notice && <p className="mt-4 rounded border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900" role="status">{notice}</p>}{resource.loading ? <div className="mt-6"><LoadingState /></div> : resource.error ? <div className="mt-6"><ErrorState message={resource.error} onRetry={resource.reload} /></div> : messages.length ? <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(260px,.75fr)_1.25fr]"><div className="surface-card max-h-[680px] overflow-y-auto p-2">{messages.map((message) => <button type="button" key={message.id} onClick={() => setSelectedId(message.id)} className={`mb-1 w-full rounded p-4 text-left transition ${selectedId === message.id ? 'bg-light-primary-container' : 'hover:bg-light-surface-container-low'}`}><span className="flex items-start justify-between gap-2"><span className="min-w-0"><span className="block truncate text-sm font-bold text-light-on-surface">{message.subjek}</span><span className="mt-1 block text-xs text-light-on-surface-variant">{message.nama}</span></span>{!message.sudah_dibaca && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-light-primary" aria-label="Belum dibaca" />}</span><span className="mt-2 block text-[10px] text-light-outline">{formatDateTime(message.waktu_kirim)}</span></button>)}</div><section className="surface-card min-h-64 p-5 sm:p-7">{selected ? <><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="eyebrow">Detail pesan</p><h2 className="mt-2 text-xl font-bold">{selected.subjek}</h2></div>{selected.sudah_dibaca ? <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2.5 py-1.5 text-[10px] font-bold text-emerald-800"><Check size={13} />Sudah dibaca</span> : <span className="rounded bg-light-secondary-container px-2.5 py-1.5 text-[10px] font-bold text-light-on-surface">Belum dibaca</span>}</div><dl className="mt-6 grid gap-4 border-y border-light-outline-variant py-5 text-sm sm:grid-cols-2"><div><dt className="text-xs font-semibold text-light-outline">Nama</dt><dd className="mt-1 font-semibold">{selected.nama}</dd></div><div><dt className="text-xs font-semibold text-light-outline">Email</dt><dd className="mt-1 break-all"><a className="text-light-primary underline" href={`mailto:${selected.email}`}>{selected.email}</a></dd></div><div><dt className="text-xs font-semibold text-light-outline">Dikirim</dt><dd className="mt-1">{formatDateTime(selected.waktu_kirim)}</dd></div></dl><p className="mt-6 whitespace-pre-line text-sm leading-7 text-light-on-surface-variant">{selected.pesan}</p>{!selected.sudah_dibaca && <button onClick={() => markRead(selected)} type="button" className="btn-primary mt-7"><Check size={16} />Tandai sudah dibaca</button>}</> : <div className="flex min-h-56 flex-col items-center justify-center text-center"><Mail className="text-light-outline" size={28} /><p className="mt-3 text-sm font-bold">Pilih pesan untuk membaca detail</p><p className="body-copy mt-1 text-xs">Pesan terbaru tampil di sebelah kiri.</p></div>}</section></div> : <div className="mt-6"><EmptyState title="Belum ada pesan masuk" message="Pesan yang dikirim melalui formulir kontak akan tampil di sini." /></div>}</>;
}
