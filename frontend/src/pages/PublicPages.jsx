import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, MapPin, Search, Send } from 'lucide-react';
import { ErrorState, EmptyState, FieldError, LoadingState, MediaImage, NewsCard, PageIntro, PageMeta, SectionHeading, ServiceCard } from '../components/ui';
import { useResource } from '../hooks/useResource';
import { apiGet, apiRequest, fieldError, getResults } from '../services/api';
import { formatDate, formatDateTime } from '../utils/date';

function AgendaCard({ item, past = false }) {
  return <article className="surface-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center"><div className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded ${past ? 'bg-light-surface-container-low text-light-on-surface-variant' : 'bg-light-primary-container text-light-primary'}`}><CalendarDays size={19} /><span className="mt-1 text-[9px] font-bold uppercase tracking-widest">{past ? 'Lewat' : 'Agenda'}</span></div><div className="min-w-0 flex-1"><h3 className="font-bold text-light-on-surface">{item.nama_kegiatan}</h3><p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-light-on-surface-variant"><span className="inline-flex items-center gap-1.5"><Clock3 size={14} />{formatDateTime(item.waktu_mulai)}</span>{item.tempat && <span className="inline-flex items-center gap-1.5"><MapPin size={14} />{item.tempat}</span>}</p>{item.keterangan && <p className="body-copy mt-3 text-sm">{item.keterangan}</p>}</div></article>;
}

export function HomePage() {
  const resource = useResource(async () => {
    const keys = ['profil', 'layanan', 'berita', 'agenda'];
    const paths = ['/api/profil/', '/api/layanan/', '/api/berita/', '/api/agenda/?waktu=akan-datang'];
    const results = await Promise.allSettled(paths.map(apiGet));
    return Object.fromEntries(results.map((result, index) => [keys[index], result.status === 'fulfilled' ? result.value : null]).concat([
      ['errors', results.flatMap((result, index) => result.status === 'rejected' ? [{ key: keys[index], message: result.reason.message }] : [])],
    ]));
  }, []);
  const profile = resource.data?.profil;
  const services = getResults(resource.data?.layanan).slice(0, 3);
  const news = getResults(resource.data?.berita).slice(0, 3);
  const agenda = getResults(resource.data?.agenda).slice(0, 3);
  const statFields = [1, 2, 3].map((index) => ({ label: profile?.[`angka_${index}_label`], value: profile?.[`angka_${index}_nilai`] }));

  return <>
    <PageMeta title="Beranda" description="Informasi, program, berita, dan agenda Pimpinan Ranting Muhammadiyah Wonorejo." />
    <section className="relative isolate min-h-[480px] overflow-hidden bg-light-primary-dark sm:min-h-[540px]">
      {profile?.gambar_utama && <MediaImage src={profile.gambar_utama} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" fallbackClassName="absolute inset-0 -z-20 h-full w-full" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-light-primary-dark via-light-primary-dark/90 to-light-primary-dark/30" />
      <div className="page-wrap flex min-h-[480px] items-center py-16 sm:min-h-[540px] sm:py-20">
        <div className="max-w-3xl text-white">
          <div className="inline-flex items-center gap-2 rounded border border-light-secondary/50 bg-light-primary-dark/35 px-3 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-light-secondary"><span className="h-1.5 w-1.5 rounded-full bg-light-secondary" />Pimpinan Ranting Muhammadiyah</div>
          <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-[-.05em] sm:text-5xl lg:text-6xl">{profile?.tagline || profile?.nama || 'Informasi PRM Wonorejo'}</h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">{profile?.tentang || 'Informasi organisasi akan ditampilkan setelah data dan sumbernya terverifikasi.'}</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link to="/profil" className="btn-primary border border-light-secondary bg-light-secondary text-light-on-surface hover:border-[#d8b978] hover:bg-[#d8b978]">Mengenal organisasi <ArrowRight size={17} /></Link><Link to="/layanan" className="inline-flex min-h-11 items-center gap-2 rounded border border-white/40 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10">Lihat layanan</Link></div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-light-secondary" />
    </section>

    <section className="relative z-10 -mt-8"><div className="page-wrap"><div className="grid overflow-hidden rounded-lg border border-light-outline-variant bg-white shadow-soft sm:grid-cols-3">{statFields.map((stat, index) => <div key={index} className={`px-5 py-6 sm:px-7 ${index ? 'border-t border-light-outline-variant sm:border-l sm:border-t-0' : ''}`}><p className="text-2xl font-bold tracking-tight text-light-primary sm:text-3xl">{stat.value || <span className="text-base font-semibold text-light-outline">Belum tersedia</span>}</p><p className="mt-2 text-xs font-semibold text-light-on-surface-variant">{stat.label || 'Angka penting organisasi'}</p></div>)}</div></div></section>

    <section className="section-space"><div className="page-wrap"><SectionHeading eyebrow="Program dan layanan" title="Ruang pengabdian untuk warga" description="Program akan ditampilkan dari informasi yang dikelola pengurus." action={<Link to="/layanan" className="inline-flex items-center gap-2 text-sm font-bold text-light-primary">Semua layanan <ArrowRight size={16} /></Link>} />{resource.loading ? <LoadingState /> : resource.data?.errors?.some((item) => item.key === 'layanan') ? <ErrorState message={resource.data.errors.find((item) => item.key === 'layanan')?.message} /> : services.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{services.map((item) => <ServiceCard key={item.id} item={item} />)}</div> : <EmptyState title="Program belum tersedia" message="Belum ada program atau layanan yang dipublikasikan." />}</div></section>

    <section className="section-space bg-light-surface-container-low"><div className="page-wrap"><SectionHeading eyebrow="Kabar organisasi" title="Berita dan publikasi terbaru" description="Berita yang telah diterbitkan pengurus." action={<Link to="/berita" className="inline-flex items-center gap-2 text-sm font-bold text-light-primary">Semua berita <ArrowRight size={16} /></Link>} />{resource.loading ? <LoadingState /> : resource.data?.errors?.some((item) => item.key === 'berita') ? <ErrorState message={resource.data.errors.find((item) => item.key === 'berita')?.message} /> : news.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{news.map((item) => <NewsCard key={item.id} item={item} />)}</div> : <EmptyState title="Belum ada berita" message="Berita terbit akan muncul di bagian ini." />}</div></section>

    <section className="section-space"><div className="page-wrap"><SectionHeading eyebrow="Catat waktunya" title="Agenda mendatang" action={<Link to="/agenda" className="inline-flex items-center gap-2 text-sm font-bold text-light-primary">Lihat agenda <ArrowRight size={16} /></Link>} />{resource.loading ? <LoadingState /> : resource.data?.errors?.some((item) => item.key === 'agenda') ? <ErrorState message={resource.data.errors.find((item) => item.key === 'agenda')?.message} /> : agenda.length ? <div className="grid gap-3">{agenda.map((item) => <AgendaCard key={item.id} item={item} />)}</div> : <EmptyState title="Belum ada agenda mendatang" message="Agenda yang telah diumumkan akan ditampilkan di sini." />}</div></section>
  </>;
}

export function ProfilePage() {
  const resource = useResource(() => apiGet('/api/profil/'), []);
  const team = useResource(() => apiGet('/api/pengurus/'), []);
  const profile = resource.data;
  const missions = useMemo(() => (profile?.misi || '').split('\n').map((line) => line.trim()).filter(Boolean), [profile?.misi]);
  return <>
    <PageMeta title="Profil organisasi" description="Profil, sejarah, visi, misi, dan pengurus PRM Wonorejo." />
    <PageIntro eyebrow="Profil organisasi" title={profile?.nama || 'Mengenal PRM Wonorejo'} description={profile?.tagline || 'Informasi profil organisasi yang tersedia dan telah diverifikasi.'} />
    <section className="section-space border-b border-light-outline-variant"><div className="page-wrap grid items-center gap-8 lg:grid-cols-[1fr_1fr] lg:gap-14">{resource.loading ? <LoadingState /> : resource.error ? <ErrorState message={resource.error} onRetry={resource.reload} /> : <><div className="overflow-hidden rounded-lg border border-light-outline-variant"><MediaImage src={profile?.gambar_utama} alt={`Dokumentasi ${profile?.nama || 'organisasi'}`} className="aspect-[4/3] w-full object-cover" fallbackClassName="aspect-[4/3] w-full" /></div><div><p className="eyebrow">Tentang kami</p><h2 className="section-title">{profile?.nama_singkat || profile?.nama || 'Profil organisasi'}</h2><p className="body-copy mt-4 whitespace-pre-line">{profile?.tentang || 'Informasi tentang organisasi belum tersedia.'}</p><div className="mt-6 border-l-2 border-light-secondary pl-4"><p className="text-xs font-bold uppercase tracking-widest text-light-primary">Organisasi induk</p><p className="mt-1 text-sm text-light-on-surface-variant">{profile?.organisasi_induk || 'Belum tersedia'}</p></div></div></>}</div></section>
    <section className="bg-light-surface-container-low py-14 sm:py-16"><div className="page-wrap"><SectionHeading eyebrow="Jejak langkah" title="Sejarah dan perkembangan" />{resource.loading ? <LoadingState /> : <div className="surface-card p-6 sm:p-8"><p className="body-copy whitespace-pre-line">{profile?.sejarah || 'Informasi sejarah belum tersedia.'}</p></div>}</div></section>
    <section className="section-space"><div className="page-wrap grid gap-6 lg:grid-cols-2"><article className="rounded-lg border-t-4 border-light-secondary bg-light-primary-dark p-7 text-white sm:p-9"><p className="eyebrow text-light-secondary">Visi organisasi</p><h2 className="mt-4 text-2xl font-bold leading-snug tracking-tight">{profile?.visi || 'Visi organisasi belum tersedia.'}</h2></article><article className="surface-card p-7 sm:p-9"><p className="eyebrow">Misi organisasi</p>{missions.length ? <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-6 text-light-on-surface-variant">{missions.map((mission, index) => <li key={`${index}-${mission}`}>{mission}</li>)}</ol> : <p className="body-copy mt-4 text-sm">Misi organisasi belum tersedia.</p>}</article></div></section>
    <section className="bg-light-surface-container-low py-14 sm:py-16"><div className="page-wrap"><SectionHeading eyebrow="Kepengurusan" title="Jajaran pimpinan dan pengelola" />{team.loading ? <LoadingState /> : team.error ? <ErrorState message={team.error} onRetry={team.reload} /> : getResults(team.data).length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{getResults(team.data).map((person) => <article className="surface-card overflow-hidden" key={person.id}><MediaImage src={person.foto} alt={person.nama} className="aspect-square w-full object-cover" fallbackClassName="aspect-square w-full" /><div className="p-4"><p className="text-[10px] font-bold uppercase tracking-[.12em] text-light-primary">{person.jabatan}</p><h3 className="mt-2 font-bold text-light-on-surface">{person.nama}</h3><p className="mt-1 text-xs text-light-on-surface-variant">Periode {person.periode || 'belum tersedia'}</p></div></article>)}</div> : <EmptyState title="Data pengurus belum tersedia" message="Kartu pengurus akan muncul setelah data yang diizinkan dimasukkan." />}</div></section>
  </>;
}

export function ServicesPage() {
  const resource = useResource(() => apiGet('/api/layanan/'), []);
  const services = getResults(resource.data);
  return <><PageMeta title="Layanan" description="Layanan dan program PRM Wonorejo." /><PageIntro eyebrow="Program organisasi" title="Amal usaha dan pelayanan masyarakat" description="Jelajahi layanan dan program yang tersedia melalui informasi dari pengurus." /><section className="section-space"><div className="page-wrap">{resource.loading ? <LoadingState /> : resource.error ? <ErrorState message={resource.error} onRetry={resource.reload} /> : services.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{services.map((item) => <ServiceCard key={item.id} item={item} />)}</div> : <EmptyState title="Layanan belum tersedia" message="Daftar program akan muncul setelah pengurus mempublikasikan informasinya." />}</div></section></>;
}

export function ServiceDetailPage() {
  const { slug } = useParams();
  const resource = useResource(() => apiGet(`/api/layanan/${encodeURIComponent(slug)}/`), [slug]);
  const item = resource.data;
  return <><PageMeta title={item?.nama || (resource.errorStatus === 404 ? 'Halaman tidak ditemukan' : 'Detail layanan')} description={item?.ringkasan || 'Rincian layanan PRM Wonorejo.'} />{resource.loading ? <section className="page-wrap py-16"><LoadingState /></section> : resource.errorStatus === 404 ? <NotFoundPage /> : resource.error ? <section className="page-wrap py-16"><ErrorState message={resource.error} onRetry={resource.reload} /><Link to="/layanan" className="btn-secondary mt-5"><ArrowLeft size={16} />Kembali ke layanan</Link></section> : <><PageIntro eyebrow="Program dan layanan" title={item.nama} description={item.ringkasan} /><section className="section-space"><div className="page-wrap grid gap-8 lg:grid-cols-[1.1fr_.9fr]"><div className="overflow-hidden rounded-lg border border-light-outline-variant"><MediaImage src={item.gambar} alt={item.nama} className="aspect-[16/10] w-full object-cover" fallbackClassName="aspect-[16/10] w-full" /></div><div><p className="eyebrow">Rincian program</p><p className="body-copy mt-4 whitespace-pre-line">{item.deskripsi || 'Rincian program belum tersedia.'}</p><Link to="/layanan" className="btn-secondary mt-7"><ArrowLeft size={16} />Semua layanan</Link></div></div></section></>}</>;
}

export function NewsPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const page = Math.max(1, Number(params.get('page') || 1));
  const [draft, setDraft] = useState(query);
  const resource = useResource(() => {
    const search = new URLSearchParams({ page: String(page) });
    if (query.trim()) search.set('search', query.trim());
    return apiGet(`/api/berita/?${search}`);
  }, [page, query]);
  const payload = resource.data;
  const results = getResults(payload);
  const totalPages = payload?.count ? Math.ceil(payload.count / 6) : 1;
  const applySearch = (event) => {
    event.preventDefault();
    const next = new URLSearchParams();
    if (draft.trim()) next.set('q', draft.trim());
    next.set('page', '1');
    setParams(next);
  };
  const setPage = (nextPage) => {
    const next = new URLSearchParams(params);
    next.set('page', String(nextPage));
    setParams(next);
  };

  return <><PageMeta title="Berita" description="Berita dan informasi terkini PRM Wonorejo." /><PageIntro eyebrow="Berita dan informasi" title="Kabar dan publikasi organisasi" description="Ikuti berita yang diterbitkan dan dikelola melalui API pengurus." /><section className="section-space"><div className="page-wrap"><form onSubmit={applySearch} className="mb-8 flex flex-col gap-3 sm:flex-row"><label className="sr-only" htmlFor="news-search">Cari berita</label><div className="relative flex-1"><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-light-outline" size={18} /><input id="news-search" value={draft} onChange={(event) => setDraft(event.target.value)} className="field-control pl-10" placeholder="Cari judul atau isi berita" /></div><button className="btn-primary" type="submit">Cari berita</button></form>
    {resource.loading ? <LoadingState /> : resource.error ? <ErrorState message={resource.error} onRetry={resource.reload} /> : results.length ? <><div className="mb-5 flex items-center justify-between text-xs text-light-on-surface-variant"><span>{payload.count} berita ditemukan</span><span>Halaman {page} dari {totalPages}</span></div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{results.map((item) => <NewsCard key={item.id} item={item} />)}</div><div className="mt-9 flex items-center justify-between border-t border-light-outline-variant pt-5"><button type="button" onClick={() => setPage(page - 1)} disabled={!payload.previous} className="btn-secondary"><ArrowLeft size={16} />Sebelumnya</button><span className="text-xs font-semibold text-light-on-surface-variant">{page} / {totalPages}</span><button type="button" onClick={() => setPage(page + 1)} disabled={!payload.next} className="btn-secondary">Berikutnya<ArrowRight size={16} /></button></div></> : <EmptyState title={query ? 'Berita tidak ditemukan' : 'Belum ada berita'} message={query ? `Tidak ada berita yang cocok dengan “${query}”.` : 'Berita terbit akan tampil setelah dipublikasikan pengurus.'} />}</div></section></>;
}

export function NewsDetailPage() {
  const { slug } = useParams();
  const resource = useResource(() => apiGet(`/api/berita/${encodeURIComponent(slug)}/`), [slug]);
  const article = resource.data;
  return <><PageMeta title={article?.judul || (resource.errorStatus === 404 ? 'Halaman tidak ditemukan' : 'Berita')} description={article?.ringkasan || 'Berita PRM Wonorejo.'} />{resource.loading ? <section className="page-wrap py-16"><LoadingState /></section> : resource.errorStatus === 404 ? <NotFoundPage /> : resource.error ? <section className="page-wrap py-16"><ErrorState message={resource.error} onRetry={resource.reload} /><Link to="/berita" className="btn-secondary mt-5"><ArrowLeft size={16} />Kembali ke berita</Link></section> : <article><div className="page-wrap py-8"><Link to="/berita" className="inline-flex items-center gap-2 text-sm font-bold text-light-primary"><ArrowLeft size={16} />Semua berita</Link></div><header className="page-wrap pb-8"><p className="eyebrow">{formatDate(article.tanggal_terbit)}</p><h1 className="mt-3 max-w-4xl text-3xl font-bold leading-tight tracking-tight text-light-on-surface sm:text-5xl">{article.judul}</h1>{article.ringkasan && <p className="body-copy mt-4 max-w-3xl">{article.ringkasan}</p>}</header><div className="page-wrap"><div className="overflow-hidden rounded-lg border border-light-outline-variant"><MediaImage src={article.gambar_sampul} alt={article.judul} className="max-h-[560px] w-full object-cover" fallbackClassName="h-56 w-full sm:h-80" /></div></div><div className="page-wrap py-10 sm:py-14"><div className="mx-auto max-w-3xl whitespace-pre-line text-base leading-8 text-light-on-surface-variant">{article.isi}</div></div></article>}</>;
}

export function AgendaPage() {
  const resource = useResource(async () => {
    const [upcoming, past] = await Promise.all([apiGet('/api/agenda/?waktu=akan-datang'), apiGet('/api/agenda/?waktu=selesai')]);
    return { upcoming: getResults(upcoming), past: getResults(past) };
  }, []);
  return <><PageMeta title="Agenda" description="Agenda mendatang dan kegiatan yang telah terlaksana di PRM Wonorejo." /><PageIntro eyebrow="Agenda organisasi" title="Kegiatan dan jadwal" description="Agenda mendatang serta kegiatan yang telah terlaksana sesuai informasi yang dipublikasikan." /><section className="section-space"><div className="page-wrap">{resource.loading ? <LoadingState /> : resource.error ? <ErrorState message={resource.error} onRetry={resource.reload} /> : <div className="grid gap-14"><div><SectionHeading eyebrow="Jadwal berikutnya" title="Agenda mendatang" />{resource.data.upcoming.length ? <div className="grid gap-3">{resource.data.upcoming.map((item) => <AgendaCard key={item.id} item={item} />)}</div> : <EmptyState title="Belum ada agenda mendatang" />}</div><div><SectionHeading eyebrow="Arsip kegiatan" title="Agenda yang telah terlaksana" />{resource.data.past.length ? <div className="grid gap-3">{resource.data.past.map((item) => <AgendaCard key={item.id} item={item} past />)}</div> : <EmptyState title="Belum ada agenda selesai" message="Agenda yang sudah berlangsung akan tercatat di sini." />}</div></div>}</div></section></>;
}

export function ContactPage() {
  const profileResource = useResource(() => apiGet('/api/profil/'), []);
  const profile = profileResource.data;
  const [form, setForm] = useState({ nama: '', email: '', subjek: '', pesan: '' });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [sending, setSending] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setSending(true); setErrors({}); setNotice('');
    try {
      await apiRequest('/api/pesan/', { method: 'POST', auth: false, body: JSON.stringify(form) });
      setForm({ nama: '', email: '', subjek: '', pesan: '' });
      setNotice('Pesan berhasil dikirim. Terima kasih telah menghubungi kami.');
    } catch (error) {
      if (error.status === 400 && error.data) {
        setErrors(Object.fromEntries(Object.keys(form).map((key) => [key, fieldError(error.data, key)]).filter(([, value]) => value)));
      } else setNotice(error.message || 'Pesan belum berhasil dikirim. Silakan coba lagi.');
    } finally { setSending(false); }
  };
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  return <><PageMeta title="Kontak" description="Informasi sekretariat dan formulir pesan untuk PRM Wonorejo." /><PageIntro eyebrow="Kontak dan informasi" title="Sekretariat dan layanan informasi" description="Kirim pertanyaan atau aspirasi melalui formulir berikut. Pesan diteruskan ke pengurus melalui API." /><section className="section-space"><div className="page-wrap grid gap-8 lg:grid-cols-[.8fr_1.2fr]"><section className="rounded-lg bg-light-primary-dark p-6 text-white sm:p-8"><p className="text-xs font-bold uppercase tracking-[.14em] text-light-secondary">Informasi sekretariat</p><h2 className="mt-3 text-xl font-bold">Kontak resmi</h2>{profileResource.loading ? <p className="mt-5 text-sm text-white/70">Memuat informasi…</p> : profileResource.error ? <p className="mt-5 text-sm text-white/70">{profileResource.error}</p> : <dl className="mt-6 space-y-5 text-sm"><div><dt className="text-xs font-semibold uppercase tracking-widest text-white/55">Alamat</dt><dd className="mt-1 leading-6">{profile?.alamat || 'Belum tersedia'}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-widest text-white/55">Telepon resmi</dt><dd className="mt-1">{profile?.telepon || 'Belum tersedia'}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-widest text-white/55">Email</dt><dd className="mt-1 break-all">{profile?.email ? <a href={`mailto:${profile.email}`} className="underline underline-offset-4">{profile.email}</a> : 'Belum tersedia'}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-widest text-white/55">Jam layanan</dt><dd className="mt-1">{profile?.jam_layanan || 'Belum tersedia'}</dd></div></dl>}</section>
    <section className="surface-card p-6 sm:p-8"><p className="eyebrow">Kirim pertanyaan atau aspirasi</p><h2 className="section-title">Kirim pesan</h2><p className="body-copy mt-2 text-sm">Semua kolom wajib diisi. Pesan harus memiliki sedikitnya 20 karakter.</p>{notice && <div className={`mt-5 rounded border p-3 text-sm ${Object.keys(errors).length ? 'border-red-200 bg-red-50 text-red-900' : notice.startsWith('Pesan berhasil') ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-red-200 bg-red-50 text-red-900'}`} role="status">{notice}</div>}<form onSubmit={submit} className="mt-6 space-y-4" noValidate><div><label className="field-label" htmlFor="contact-name">Nama</label><input id="contact-name" name="nama" required autoComplete="name" value={form.nama} onChange={update} className="field-control" aria-invalid={Boolean(errors.nama)} /><FieldError>{errors.nama}</FieldError></div><div><label className="field-label" htmlFor="contact-email">Email</label><input id="contact-email" name="email" required type="email" autoComplete="email" value={form.email} onChange={update} className="field-control" aria-invalid={Boolean(errors.email)} /><FieldError>{errors.email}</FieldError></div><div><label className="field-label" htmlFor="contact-subject">Subjek</label><input id="contact-subject" name="subjek" required value={form.subjek} onChange={update} className="field-control" aria-invalid={Boolean(errors.subjek)} /><FieldError>{errors.subjek}</FieldError></div><div><label className="field-label" htmlFor="contact-message">Pesan</label><textarea id="contact-message" name="pesan" required minLength={20} rows={5} value={form.pesan} onChange={update} className="field-control resize-y" aria-invalid={Boolean(errors.pesan)} /><FieldError>{errors.pesan}</FieldError></div><button className="btn-primary w-full sm:w-auto" type="submit" disabled={sending}>{sending ? 'Mengirim pesan…' : 'Kirim pesan'} <Send size={16} /></button></form></section></div></section></>;
}

export function NotFoundPage() {
  return <><PageMeta title="Halaman tidak ditemukan" description="Halaman yang Anda cari tidak tersedia." /><section className="page-wrap flex min-h-[65vh] flex-col items-center justify-center py-16 text-center"><p className="eyebrow">Kesalahan 404</p><h1 className="mt-3 text-5xl font-bold tracking-tight text-light-primary">Halaman tidak ditemukan</h1><p className="body-copy mt-4 max-w-lg">Tautan mungkin sudah berubah atau halaman belum tersedia.</p><Link to="/" className="btn-primary mt-7">Kembali ke beranda <ArrowRight size={16} /></Link></section></>;
}
