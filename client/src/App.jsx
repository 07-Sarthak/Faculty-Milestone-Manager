import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import PartAForm from './pages/forms/PartAForm';
import PartBForm from './pages/forms/PartBForm';
import PartCForm from './pages/forms/PartCForm';
import PartDForm from './pages/forms/PartDForm';
import PartEForm from './pages/forms/PartEForm';
import { FormProvider } from './context/FormContext';
import { ToastProvider } from './context/ToastContext';
import { API_BASE } from './api/config';

// Support both /faculty/appraisal prefix (EJS/Express integration) and root path
const getBasename = () => {
  if (import.meta.env.VITE_ROUTER_BASENAME !== undefined) {
    return import.meta.env.VITE_ROUTER_BASENAME;
  }
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/faculty/appraisal')) {
    return '/faculty/appraisal';
  }
  return '';
};
const routerBasename = getBasename();

// Instant sync check for Admin role to eliminate any UI flash or double reload
if (typeof window !== 'undefined') {
  try {
    const savedUser = localStorage.getItem('fmm_user');
    const token = localStorage.getItem('fmm_token');
    const pathname = window.location.pathname;
    if (savedUser && token && (pathname === '/' || pathname === '/login' || pathname === '/dashboard' || pathname.startsWith('/faculty/appraisal'))) {
      const parsed = JSON.parse(savedUser);
      if (parsed && parsed.role === 'ADMIN') {
        const tokenQuery = `?token=${encodeURIComponent(token)}`;
        const adminTarget = API_BASE ? `${API_BASE}/admin/dashboard${tokenQuery}` : `/admin/dashboard${tokenQuery}`;
        if (!window.location.pathname.startsWith('/admin')) {
          window.location.replace(adminTarget);
        }
      }
    }
  } catch (e) {}
}

function ProtectedRoute({ children }) {
  const [checking, setChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const token = localStorage.getItem('fmm_token');
    const savedUser = localStorage.getItem('fmm_user');

    if (!token && !savedUser) {
      if (isMounted) {
        setIsAuthenticated(false);
        setChecking(false);
      }
      return;
    }

    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

    fetch(`${API_BASE}/api/appraisal/summary`, { credentials: 'include', headers })
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Not authenticated');
      })
      .then(data => {
        if (isMounted) {
          if (data && data.user) {
            localStorage.setItem('fmm_user', JSON.stringify({ email: data.user.email, role: data.user.role }));
            setIsAuthenticated(true);
          } else if (token || savedUser) {
            setIsAuthenticated(true);
          } else {
            setIsAuthenticated(false);
          }
        }
      })
      .catch(() => {
        if (isMounted) {
          if (token || savedUser) {
            setIsAuthenticated(true);
          } else {
            setIsAuthenticated(false);
          }
        }
      })
      .finally(() => {
        if (isMounted) setChecking(false);
      });

    return () => { isMounted = false; };
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white font-sans">
        <div className="flex items-center gap-3 bg-slate-800 px-6 py-4 rounded-2xl border border-slate-700 shadow-xl">
          <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm font-semibold tracking-wide font-sans">Authenticating session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}



function IndexRedirect() {
  const savedUser = localStorage.getItem('fmm_user');
  const token = localStorage.getItem('fmm_token');
  if (savedUser && token) {
    try {
      const parsed = JSON.parse(savedUser);
      if (parsed.role === 'ADMIN') {
        const tokenQuery = `?token=${encodeURIComponent(token)}`;
        const adminUrl = API_BASE ? `${API_BASE}/admin/dashboard${tokenQuery}` : `/admin/dashboard${tokenQuery}`;
        window.location.href = adminUrl;
        return null;
      }
    } catch (e) {}
  }
  return <Navigate to="/dashboard" replace />;
}

function App() {
  return (
    <ToastProvider>
      <FormProvider>
        <Router basename={routerBasename}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<IndexRedirect />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="part-a" element={<PartAForm />} />
              <Route path="part-b" element={<PartBForm />} />
              <Route path="part-c" element={<PartCForm />} />
              <Route path="part-d" element={<PartDForm />} />
              <Route path="part-e" element={<PartEForm />} />
            </Route>
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </FormProvider>
    </ToastProvider>
  );
}

export default App;
