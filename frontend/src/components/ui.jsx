import { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, ImageOff, LoaderCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../utils/date';

export function PageMeta({ title, description }) {
  useEffect(() => {
    document.title = `${title} | PRM Wonorejo`;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.append(meta);
    }
    meta.content = description;
  }, [title, description]);
  return null;
}

export function PageIntro({ eyebrow, title, description, compact = false }) {
  return (
    <section className={`border-b border-light-outline-variant bg-light-surface-container-low ${compact ? 'py-9 sm:py-12' : 'py-12 sm:py-16 lg:py-20'}`}>
      <div className="page-wrap">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.14em] text-light-primary">
          <span className="h-px w-6 bg-light-secondary" aria-hidden="true" />{eyebrow}
        </div>
        <h1 className="mt-4 max-w-4xl text-3xl font-bold leading-tight tracking-[-.045em] text-light-on-surface sm:text-4xl lg:text-5xl">{title}</h1>
        {description && <p className="body-copy mt-4 max-w-2xl">{description}</p>}
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="section-title">{title}</h2>
        {description && <p className="body-copy mt-2 max-w-2xl text-sm">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function LoadingState({ label = 'Memuat informasi…' }) {
  return <div className="flex min-h-40 items-center justify-center gap-3 rounded-lg border border-light-outline-variant bg-white px-5 text-sm text-light-on-surface-variant" role="status"><LoaderCircle className="h-5 w-5 animate-spin text-light-primary" />{label}</div>;
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-900" role="alert">
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="flex-1"><p className="font-bold">Informasi belum dapat dimuat</p><p className="mt-1">{message || 'Periksa koneksi, lalu coba lagi.'}</p></div>
      {onRetry && <button className="font-bold underline underline-offset-4" onClick={onRetry} type="button">Coba lagi</button>}
    </div>
  );
}

export function EmptyState({ title = 'Belum ada informasi', message = 'Informasi akan ditampilkan setelah tersedia dan terverifikasi.' }) {
  return <div className="rounded-lg border border-dashed border-light-outline-variant bg-light-surface-container p-8 text-center"><p className="font-bold text-light-on-surface">{title}</p><p className="body-copy mx-auto mt-2 max-w-lg text-sm">{message}</p></div>;
}

export function MediaImage({ src, alt, className = '', fallbackClassName = '' }) {
  const [failure, setFailure] = useState({ src: '', failed: false });
  const failed = failure.src === src && failure.failed;
  if (!src || failed) {
    return <div className={`flex items-center justify-center bg-light-primary-container text-light-primary ${fallbackClassName || className}`} role="img" aria-label={alt || 'Gambar tidak tersedia'}><ImageOff className="h-7 w-7 opacity-70" aria-hidden="true" /></div>;
  }
  return <img className={className} src={src} alt={alt || ''} loading="lazy" onError={() => setFailure({ src, failed: true })} />;
}

export function ServiceCard({ item }) {
  return (
    <article className="surface-card group overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-soft">
      <Link to={`/layanan/${item.slug}`} className="block">
        <MediaImage src={item.gambar} alt={item.nama} className="h-48 w-full object-cover" fallbackClassName="h-48 w-full" />
        <div className="p-5">
          <h3 className="text-lg font-bold text-light-on-surface group-hover:text-light-primary">{item.nama}</h3>
          <p className="body-copy mt-2 line-clamp-3 text-sm">{item.ringkasan || item.deskripsi || 'Rincian program belum tersedia.'}</p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-light-primary">Lihat layanan <ArrowRight size={16} /></span>
        </div>
      </Link>
    </article>
  );
}

export function NewsCard({ item }) {
  return (
    <article className="surface-card group overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-soft">
      <Link to={`/berita/${item.slug}`} className="block">
        <MediaImage src={item.gambar_sampul} alt={item.judul} className="h-48 w-full object-cover" fallbackClassName="h-48 w-full" />
        <div className="p-5">
          <p className="text-xs font-semibold text-light-primary">{formatDate(item.tanggal_terbit)}</p>
          <h3 className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-light-on-surface group-hover:text-light-primary">{item.judul}</h3>
          <p className="body-copy mt-2 line-clamp-3 text-sm">{item.ringkasan || 'Ringkasan berita belum tersedia.'}</p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-light-primary">Baca berita <ArrowRight size={16} /></span>
        </div>
      </Link>
    </article>
  );
}

export function FieldError({ children }) {
  return children ? <p className="mt-1 text-xs font-semibold text-light-error" role="alert">{children}</p> : null;
}
