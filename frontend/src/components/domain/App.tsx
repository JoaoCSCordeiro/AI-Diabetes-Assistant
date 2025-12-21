import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation,
  Navigate,
} from 'react-router-dom';
import { Menu } from 'lucide-react';
import Definitions from './Definitions';
import Chat from './Chat';
import Auth from './Auth';
import PasswordResetConfirm from './PasswordResetConfirm';
import BloodSugar from './BloodSugar';
import Insulin from './Insulin';
import ProfileSettings from './ProfileSettings';
import ProfileView from './ProfileView';
import ProtectedRoute from './ProtectedRoute';
import { useAuth } from '../../context/AuthContext';
import Achievements from './Achievements';
import Intro from './Intro';
import { RemindersView } from './RemindersView';
import { GlobalNotificationManager } from './GlobalNotificationManager';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import ReportsPage from './ReportsPage';
import { Toaster } from '@/components/ui/sonner';
import FriendsPage from '../friends/FriendsPage';
import TrophyComparePage from '../friends/TrophyComparePage';

function AuthNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  if (user) {
    return (
      <Button variant="ghost" onClick={handleLogout}>
        Terminar sessão
      </Button>
    );
  }

  if (location.pathname === '/login') {
    return null;
  }

  return (
    <Button asChild>
      <Link to="/login">Iniciar sessão</Link>
    </Button>
  );
}

function NavLinks({ className, onClick }: { className?: string; onClick?: () => void }) {
  const { user } = useAuth();

  if (!user) return null;

  const links = [
    { to: '/definitions', label: 'Definições' },
    { to: '/blood-sugar', label: 'Glicemia' },
    { to: '/insulin', label: 'Insulina' },
    { to: '/chat', label: 'Chat' },
    { to: '/profile', label: 'Perfil' },
    { to: '/achievements', label: 'Troféus' },
    { to: '/reminders', label: 'Lembretes' },
    { to: '/friends', label: 'Amigos' },
  ];

  return (
    <>
      {links.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          onClick={onClick}
          className={`text-sm font-medium transition-colors hover:text-primary ${className}`}
        >
          {link.label}
        </Link>
      ))}
    </>
  );
}

export default function App() {
  const { user } = useAuth();

  return (
    <Router>
      <div className="min-h-screen bg-background font-sans antialiased">
        {/* Gestor Global de Notificações - Ativo em toda a aplicação */}
        <GlobalNotificationManager />

        <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-14 items-center justify-between px-4 mx-auto">
            <div className="flex items-center gap-6">
              <Link to="/home" className="flex items-center space-x-2">
                <span className="font-bold inline-block">ALS</span>
              </Link>
              <nav className="hidden min-[1206px]:flex items-center gap-6 text-sm">
                <NavLinks />
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden min-[1206px]:flex">
                <AuthNav />
              </div>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="min-[1206px]:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="right">
                  <div className="flex flex-col gap-4 mt-4">
                    <NavLinks className="text-lg" onClick={() => {}} />
                    <div className="mt-4">
                      <AuthNav />
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6 max-w-4xl">
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route
              path="/home"
              element={<ProtectedRoute>{user ? <Intro user={user} /> : null}</ProtectedRoute>}
            />
            <Route
              path="/definitions"
              element={
                <ProtectedRoute>
                  <Definitions />
                </ProtectedRoute>
              }
            />
            <Route
              path="/blood-sugar"
              element={
                <ProtectedRoute>
                  <BloodSugar />
                </ProtectedRoute>
              }
            />
            <Route
              path="/insulin"
              element={
                <ProtectedRoute>
                  <Insulin />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chat"
              element={
                <ProtectedRoute>
                  <Chat />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfileView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile/edit"
              element={
                <ProtectedRoute>
                  <ProfileSettings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile/reports"
              element={
                <ProtectedRoute>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/achievements"
              element={
                <ProtectedRoute>
                  <Achievements />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reminders"
              element={
                <ProtectedRoute>
                  <RemindersView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/friends"
              element={
                <ProtectedRoute>
                  <FriendsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/friends/compare/:username"
              element={
                <ProtectedRoute>
                  <TrophyComparePage />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={user ? <Navigate to="/home" replace /> : <Auth />} />
            <Route path="/reset-password/:uidb64/:token" element={<PasswordResetConfirm />} />
          </Routes>
        </main>
        <Toaster />
      </div>
    </Router>
  );
}
