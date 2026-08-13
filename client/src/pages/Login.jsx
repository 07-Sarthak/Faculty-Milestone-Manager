import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, ShieldCheck, User, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { API_BASE } from '../api/config';

export default function Login() {
  const navigate = useNavigate();
  const [role, setRole] = useState('FACULTY');
  const [email, setEmail] = useState('sarthak.h@somaiya.edu');
  const [password, setPassword] = useState('sarthak123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_BASE}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password, role })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Login failed. Please check your credentials and role.');
        setLoading(false);
        return;
      }

      const userData = { email: data.user.email, role: data.user.role, token: data.user.token, loggedInAt: new Date().toISOString() };
      localStorage.setItem('fmm_user', JSON.stringify(userData));
      if (data.user.token) {
        localStorage.setItem('fmm_token', data.user.token);
      }

      if (data.user.role === 'ADMIN') {
        window.location.href = '/admin/dashboard';
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Login failed. Connection error or server unavailable.');
    } finally {
      setLoading(false);
    }
  };


  const selectQuickUser = (selectedEmail, selectedPass, selectedRole) => {
    setEmail(selectedEmail);
    setPassword(selectedPass);
    setRole(selectedRole);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-red-950 to-slate-900 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-2xl border border-white/20">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#e63946] to-[#ef233c] text-white mb-4 shadow-lg shadow-red-500/30">
            <GraduationCap size={36} />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Faculty Milestone Manager
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Sign in to access your appraisal dashboard
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium text-center">
            {error}
          </div>
        )}

        <form className="mt-6 space-y-5" onSubmit={handleLogin}>
          {/* Role Selection */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Select Portal Role</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => selectQuickUser('sarthak.h@somaiya.edu', 'sarthak123', 'FACULTY')}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-sm font-bold transition-all ${
                  role === 'FACULTY'
                    ? 'border-[#e63946] bg-red-50 text-[#e63946]'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <User size={16} /> Faculty
              </button>
              <button
                type="button"
                onClick={() => selectQuickUser('admin@somaiya.edu', 'admin123', 'ADMIN')}
                className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-sm font-bold transition-all ${
                  role === 'ADMIN'
                    ? 'border-[#e63946] bg-red-50 text-[#e63946]'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <ShieldCheck size={16} /> Admin / HOD
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Email Address</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-[#e63946] focus:border-transparent outline-none transition-all dark:bg-gray-700 dark:text-white"
                  placeholder="sarthak.h@somaiya.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="password"
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-[#e63946] focus:border-transparent outline-none transition-all dark:bg-gray-700 dark:text-white"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-bold bg-gradient-to-r from-[#e63946] to-[#ef233c] hover:opacity-95 shadow-lg shadow-red-500/25 transition-all"
          >
            {loading ? 'Signing in...' : 'Sign In to Dashboard'}
            <ArrowRight size={18} />
          </button>
        </form>

        {/* Preset quick test accounts notice */}
        <div className="pt-4 border-t border-gray-100 dark:border-gray-700 text-center">
          <p className="text-xs text-gray-400 font-medium mb-2">Quick Test Credentials Available:</p>
          <div className="flex justify-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-md bg-gray-100 text-gray-600 font-mono">Faculty: sarthak123</span>
            <span className="px-2.5 py-1 rounded-md bg-gray-100 text-gray-600 font-mono">Admin: admin123</span>
          </div>
        </div>
      </div>
    </div>
  );
}
