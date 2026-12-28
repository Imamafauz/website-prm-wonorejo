import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { FileText, LayoutDashboard, LogOut, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/useAuth';

const items = [
  { label: 'Ringkasan portal', to: '/kelola', icon: LayoutDashboard, end: true },
  { label: 'Daftar berita', to: '/kelola/berita', icon: FileText },
  { label: 'Pesan masuk', to: '/kelola/pesan', icon: Mail },
];

export default function DashboardLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/masuk', { replace: true }); };

  return (
    <div className="min-h-screen bg-light-surface-container-low lg:flex">
      <aside className="border-b border-light-outline-variant bg-light-primary-dark text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r lg:border-white/10">
        <div className="flex items-center gap-3 px-5 py-5"><span className="flex h-10 w-10 items-center justify-center rounded bg-white p-1.5"><img src="/muhammadiyah.svg" alt="Logo Muhammadiyah" className="h-full w-full object-contain" /></span><span><span className="block text-sm font-bold">PRM Wonorejo</span><span className="text-[10px] uppercase tracking-[.12em] text-white/60">Panel pengurus</span></span></div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:px-3 lg:pt-5" aria-label="Navigasi dashboard">{items.map(({ label, to, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded px-3 py-3 text-xs font-semibold transition lg:text-sm ${isActive ? 'bg-white/12 text-white' : 'text-white/65 hover:bg-white/8 hover:text-white'}`}><Icon size={17} />{label}</NavLink>)}</nav>
        <div className="hidden border-t border-white/15 p-4 lg:block"><div className="mb-4 flex items-center gap-2 text-xs text-white/60"><ShieldCheck size={15} />Akses staf terverifikasi</div><button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded px-3 py-3 text-sm font-semibold text-white/75 hover:bg-white/10 hover:text-white"><LogOut size={17} />Keluar</button></div>
        <div className="flex justify-end px-4 pb-3 lg:hidden"><button type="button" onClick={handleLogout} className="flex items-center gap-2 text-xs font-bold text-white/75"><LogOut size={15} />Keluar</button></div>
      </aside>
      <div className="min-w-0 flex-1"><header className="border-b border-light-outline-variant bg-white"><div className="page-wrap flex min-h-[66px] items-center justify-between"><div><p className="text-xs text-light-on-surface-variant">Ruang kerja pengurus</p><p className="text-sm font-bold">Pengelolaan konten</p></div><a href="/" target="_blank" rel="noreferrer" className="text-xs font-bold text-light-primary hover:underline">Lihat situs ↗</a></div></header><main className="page-wrap py-7 sm:py-10"><Outlet /></main></div>
    </div>
  );
}
