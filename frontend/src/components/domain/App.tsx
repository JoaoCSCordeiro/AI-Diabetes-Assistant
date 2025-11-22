import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import Definitions from './Definitions';
import Chat from './Chat';
import Auth from './Auth';
import PasswordResetConfirm from './PasswordResetConfirm';
import BloodSugar from './BloodSugar';
import ProfileSettings from './ProfileSettings';
import ProtectedRoute from './ProtectedRoute';
import { useAuth } from '../../context/AuthContext';
import Achievements from './Achievements';
import Intro from './Intro';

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
      <button
        onClick={handleLogout}
        className="inline-flex h-9 items-center justify-center rounded-md bg-slate-600 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
      >
        Terminar sessão
      </button>
    );
  }

  if (location.pathname === '/login') {
    return null;
  }

  return (
    <Link
      to="/login"
      className="inline-flex h-9 items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
    >
      Iniciar sessão
    </Link>
  );
}

export default function App() {
  const { user } = useAuth();

  return (
    <Router>
      <header className="sticky top-0 z-40 w-full border-b bg-white">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <Link to="/login" className="text-lg font-semibold text-slate-900 hover:text-slate-700">
            Assistente de Literacia em Saúde
          </Link>
          <nav className="flex items-center gap-4">
            {user && (
              <>
                <Link
                  to="/definitions"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
                >
                  Definições
                </Link>
                <Link
                  to="/blood-sugar"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
                >
                  Glicemia
                </Link>
                <Link
                  to="/chat"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
                >
                  Chat
                </Link>
                <Link
                  to="/profile"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
                >
                  Perfil
                </Link>
                <Link
                  to="/achievements"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
                >
                  Troféus
                </Link>
              </>
            )}
            <AuthNav />
          </nav>
        </div>
      </header>
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                {user ? <Intro user={user} /> : null}
              </ProtectedRoute>
            }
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
                <ProfileSettings />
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
          <Route path="/login" element={user ? <Navigate to="/home" replace /> : <Auth />} />
          <Route path="/reset-password/:uidb64/:token" element={<PasswordResetConfirm />} />
        </Routes>
      </main>
    </Router>
  );
}
