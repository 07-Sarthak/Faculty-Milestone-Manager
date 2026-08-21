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
import { FormProvider, useForm } from './context/FormContext';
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



function ProtectedRoute({ children }) {
  const [checking, setChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { fetchData } = useForm();

  useEffect(() => {
    let isMounted = true;
    const token = localStorage.getItem('fmm_token');
    const savedUser = localStorage.getItem('fmm_user');

    // If no credentials at all, go straight to login
    if (!token && !savedUser) {
      if (isMounted) {
        setIsAuthenticated(false);
        setChecking(false);
      }
      return;
    }

    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

    // Add a 10-second timeout so we never hang on "Authenticating session..."
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    fetch(`${API_BASE}/api/appraisal/summary`, {
      credentials: 'include',
      headers,
      signal: controller.signal
    })
      .then(res => {
        clearTimeout(timeoutId);
        if (res.ok) return res.json().then(data => ({ ok: true, data }));
        // 401 / 403 means server explicitly rejected — NOT authenticated
        return { ok: false, status: res.status };
      })
      .then(result => {
        if (!isMounted) return;
        if (result.ok && result.data) {
          const { data } = result;
          if (data && data.user) {
            localStorage.setItem('fmm_user', JSON.stringify({ email: data.user.email, role: data.user.role }));
          }
          setIsAuthenticated(true);
          // Trigger FormContext to re-fetch with the authenticated data
          // This ensures the dashboard always has fresh data after login
          fetchData();
        } else {
          // Server said not authenticated — clear stale credentials and redirect
          localStorage.removeItem('fmm_token');
          localStorage.removeItem('fmm_user');
          setIsAuthenticated(false);
        }
      })
      .catch(() => {
        clearTimeout(timeoutId);
        if (!isMounted) return;
        localStorage.removeItem('fmm_token');
        localStorage.removeItem('fmm_user');
        setIsAuthenticated(false);
      })
      .finally(() => {
        if (isMounted) setChecking(false);
      });

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
      controller.abort();
    };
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
              <Route index element={<Navigate to="/login" replace />} />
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
