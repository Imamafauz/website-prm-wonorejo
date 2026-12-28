import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { apiGet, getResults } from '../services/api';

const navigation = [
  ['Beranda', '/'], ['Profil', '/profil'], ['Layanan', '/layanan'], ['Berita', '/berita'], ['Agenda', '/agenda'], ['Kontak', '/kontak'],
];

export default function PublicLayout() {
  const [profile, setProfile] = useState(null);
  const [links, setLinks] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.allSettled([apiGet('/api/profil/'), apiGet('/api/tautan/')]).then(([profileResult, linksResult]) => {
      if (!active) return;
      if (profileResult.status === 'fulfilled') setProfile(profileResult.value);
      if (linksResult.status === 'fulfilled') setLinks(getResults(linksResult.value));
    });
    return () => { active = false; };
  }, []);

  const brand = profile?.nama_singkat || profile?.nama || 'PRM Wonorejo';
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface/95 backdrop-blur">
        <div className="page-wrap flex h-[72px] items-center justify-between gap-4">
          <Link to="/" onClick={closeMenu} className="flex min-w-0 items-center gap-3" aria-label="PRM Wonorejo, beranda">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-light-primary p-1.5"><img src="/muhammadiyah.svg" className="h-full w-full object-contain" alt="Logo Muhammadiyah" /></span>
            <span className="min-w-0"><span className="block truncate text-sm font-bold leading-tight text-light-on-surface sm:text-base">{brand}</span><span className="mt-1 block text-[10px] font-semibold uppercase tracking-[.12em] text-light-on-surface-variant">Portal informasi ranting</span></span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
            {navigation.map(([label, path]) => <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => `rounded px-3 py-2 text-xs font-semibold transition ${isActive ? 'bg-light-primary-container text-light-primary' : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary'}`}>{label}</NavLink>)}
          </nav>
          <Link to="/masuk" className="hidden rounded border border-light-outline-variant bg-white px-4 py-2.5 text-xs font-bold text-light-on-surface transition hover:border-light-primary hover:text-light-primary sm:inline-flex">Masuk pengurus</Link>
          <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded border border-light-outline-variant bg-white text-light-on-surface lg:hidden" aria-label={menuOpen ? 'Tutup navigasi' : 'Buka navigasi'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
        {menuOpen && <nav className="border-t border-light-outline-variant bg-light-surface-container px-5 py-3 lg:hidden" aria-label="Navigasi seluler"><div className="mx-auto flex max-w-page flex-col">{navigation.map(([label, path]) => <NavLink key={path} to={path} end={path === '/'} onClick={closeMenu} className={({ isActive }) => `border-l-2 px-3 py-3 text-sm font-semibold ${isActive ? 'border-light-secondary text-light-primary' : 'border-transparent text-light-on-surface-variant'}`}>{label}</NavLink>)}<Link to="/masuk" onClick={closeMenu} className="mt-2 flex items-center justify-between border-t border-light-outline-variant px-3 py-4 text-sm font-bold text-light-primary">Masuk pengurus <ArrowUpRight size={16} /></Link></div></nav>}
      </header>

      <main className="flex-1"><Outlet /></main>

      <footer className="border-t-2 border-light-secondary bg-light-primary-dark text-light-on-primary-dark">
        <div className="page-wrap grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.2fr_.8fr_1fr]">
          <div>
            <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded bg-white p-1.5"><img src="/muhammadiyah.svg" alt="Logo Muhammadiyah" className="h-full w-full object-contain" /></span><span className="font-bold">{brand}</span></div>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/70">{profile?.alamat || 'Alamat resmi belum tersedia.'}</p>
            <p className="mt-2 text-sm text-white/70">{profile?.email || profile?.telepon || 'Kontak resmi belum tersedia.'}</p>
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[.14em] text-light-secondary">Navigasi situs</h2>
            <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2">{navigation.slice(1).map(([label, path]) => <Link key={path} to={path} className="text-sm text-white/75 hover:text-white">{label}</Link>)}</div>
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[.14em] text-light-secondary">Tautan terkait</h2>
            {links.length ? <ul className="mt-4 space-y-2">{links.map((item) => <li key={item.id}><a href={item.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-white/75 hover:text-white">{item.nama}<ArrowUpRight size={13} /></a></li>)}</ul> : <p className="mt-4 text-sm text-white/60">Tautan resmi belum tersedia.</p>}
          </div>
        </div>
        <div className="border-t border-white/15"><div className="page-wrap py-5 text-xs leading-5 text-white/65"><p>Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi PRM Wonorejo.</p><p className="mt-1">Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0.</p><p className="mt-2">© {brand}</p></div></div>
      </footer>
    </div>
  );
}
