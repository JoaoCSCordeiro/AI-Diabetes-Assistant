import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Definitions from './Definitions';
import Chat from './Chat';
import Auth from './Auth';
import PasswordResetConfirm from './PasswordResetConfirm';
import BloodSugar from './BloodSugar';
import ProfileSettings from './ProfileSettings';
import ProtectedRoute from './ProtectedRoute';
import { useAuth } from '../../context/AuthContext';
import Achievements from './Achievements';

function Home() {
  return (
    <div className="rounded-md border bg-white p-6 shadow-sm">
      <h1 className="mb-2 text-2xl font-semibold">Bem-vindo 👋</h1>
      <p className="text-slate-700">
        Esta é a aplicação <strong>Health Literacy Assistant</strong>. Use o
        menu acima para navegar para
        <code className="mx-1 rounded bg-slate-100 px-1 py-0.5 text-xs">
          Definitions
        </code>,{" "}
        <code className="mx-1 rounded bg-slate-100 px-1 py-0.5 text-xs">
          Blood Sugar
        </code>{" "}
        ou para o módulo de Chat.
      </p>
    </div>
  );
}

function AuthNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (user) {
    return (
      <button
        onClick={handleLogout}
        className="inline-flex h-9 items-center justify-center rounded-md bg-slate-600 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
      >
        Logout ({user.username})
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
      Login
    </Link>
  );
}

export default function App() {
  const { user } = useAuth();
  return (
    <Router>
      <header className="sticky top-0 z-40 w-full border-b bg-white">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <span className="text-lg font-semibold">
            Health Literacy Assistant
          </span>
          <nav className="flex items-center gap-4">
            {user && (
              <>
                <Link
                  to="/definitions"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
                >
                  Definitions
                </Link>
                <Link
                  to="/blood-sugar"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
                >
                  Blood Sugar
                </Link>
                <Link
                  to="/chat"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
                >
                  Chat
                </Link>
                 <Link
                  to="/achievements"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
                >
                  Achievements
                </Link>
                <Link
                  to="/profile"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
                >
                  Profile
                </Link>
                <Link
                  to="/achievements"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100"
                >
                  Achievements
                </Link>
              </>
            )}
            <AuthNav />
          </nav>
        </div>
      </header>
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <Routes>
          <Route path="/" element={<Home />} />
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
          <Route path="/login" element={<Auth />} />
          <Route path="/reset-password/:uidb64/:token" element={<PasswordResetConfirm />} />
        </Routes>
      </main>
    </Router>
  );
}
