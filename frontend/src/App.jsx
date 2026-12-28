import { useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import { DashboardHome, LoginPage, MessageManager, NewsEditor, NewsManager } from './pages/DashboardPages';
import { AgendaPage, ContactPage, HomePage, NewsDetailPage, NewsPage, NotFoundPage, ProfilePage, ServiceDetailPage, ServicesPage } from './pages/PublicPages';
import { LoadingState } from './components/ui';

function ProtectedRoute() {
  const { isAuthenticated, checking, verifySession } = useAuth();
  const location = useLocation();
  useEffect(() => {
    if (isAuthenticated) verifySession();
  }, [isAuthenticated, verifySession]);
  if (!isAuthenticated) return <Navigate to="/masuk" replace state={{ from: location.pathname }} />;
  if (checking) return <div className="page-wrap py-16"><LoadingState label="Memeriksa sesi pengurus…" /></div>;
  return <Outlet />;
}

function LoginRoute() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/kelola" replace /> : <LoginPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="profil" element={<ProfilePage />} />
            <Route path="layanan" element={<ServicesPage />} />
            <Route path="layanan/:slug" element={<ServiceDetailPage />} />
            <Route path="berita" element={<NewsPage />} />
            <Route path="berita/:slug" element={<NewsDetailPage />} />
            <Route path="agenda" element={<AgendaPage />} />
            <Route path="kontak" element={<ContactPage />} />
            <Route path="masuk" element={<LoginRoute />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="kelola" element={<DashboardLayout />}>
              <Route index element={<DashboardHome />} />
              <Route path="berita" element={<NewsManager />} />
              <Route path="berita/baru" element={<NewsEditor />} />
              <Route path="berita/:slug/edit" element={<NewsEditor />} />
              <Route path="pesan" element={<MessageManager />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
