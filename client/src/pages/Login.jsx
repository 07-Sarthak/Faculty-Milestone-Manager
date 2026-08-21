import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, ShieldCheck, User, Lock, ArrowRight, CheckCircle2, AlertCircle, Eye, EyeOff, UserPlus } from 'lucide-react';
import { API_BASE } from '../api/config';

const EMAIL_REGEX = /^[a-z0-9._%+\-]+@somaiya\.edu$/;

export default function Login() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'register'

  // If arriving after logout, purge all leftover credentials immediately
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('logout') === 'true' || params.has('logout')) {
      localStorage.removeItem('fmm_token');
      localStorage.removeItem('fmm_user');
      sessionStorage.clear();
      return;
    }

    const token = localStorage.getItem('fmm_token');
    const savedUser = localStorage.getItem('fmm_user');
    if (token && savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        if (parsed && parsed.role === 'ADMIN') {
          window.location.replace(`${API_BASE}/admin/dashboard`);
          return;
        } else if (parsed && parsed.role) {
          navigate('/dashboard', { replace: true });
          return;
        }
      } catch (e) {}
    }
  }, [navigate]);

  // --- Login State ---
  const [role, setRole] = useState('FACULTY');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginTouched, setLoginTouched] = useState({ email: false, password: false });
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState('');

  // --- Register State ---
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [regTouched, setRegTouched] = useState({ name: false, email: false, password: false, confirm: false });
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState('');

  // --- Login Validation Helpers ---
  const isLoginEmailValid = EMAIL_REGEX.test(email.trim().toLowerCase());
  const isLoginPasswordValid = password.length >= 6;

  // --- Register Validation Helpers ---
  const isRegNameValid = regName.trim().length >= 2;
  const isRegEmailValid = EMAIL_REGEX.test(regEmail.trim().toLowerCase());
  const isRegPasswordValid = regPassword.length >= 6;
  const isRegConfirmValid = regConfirmPassword.length >= 6 && regConfirmPassword === regPassword;

  // --- Login Submit Handler ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginTouched({ email: true, password: true });
    setLoginError('');
    setLoginSuccess('');

    if (!isLoginEmailValid || !isLoginPasswordValid || !role) {
      setLoginError('Please fix validation errors before logging in.');
      return;
    }

    setLoginLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password, role })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setLoginError(data.error || 'Login failed. Please check your credentials and role.');
        setLoginLoading(false);
        return;
      }

      const userData = { email: data.user.email, role: data.user.role, token: data.user.token, loggedInAt: new Date().toISOString() };
      localStorage.setItem('fmm_user', JSON.stringify(userData));
      if (data.user.token) {
        localStorage.setItem('fmm_token', data.user.token);
      }

      if (data.user.role === 'ADMIN') {
        const tokenQuery = data.user.token ? `?token=${encodeURIComponent(data.user.token)}` : '';
        const adminUrl = `${API_BASE}/admin/dashboard${tokenQuery}`;
        // Use replace so login page is removed from history stack
        window.location.replace(adminUrl);
      } else {
        // Use React Router replace navigation so login is replaced in SPA history
        navigate('/dashboard', { replace: true });
      }

    } catch (err) {
      setLoginError('Login failed. Connection error or server unavailable.');
    } finally {
      setLoginLoading(false);
    }
  };

  // --- Register Submit Handler ---
  const handleRegister = async (e) => {
    e.preventDefault();
    setRegTouched({ name: true, email: true, password: true, confirm: true });
    setRegError('');

    if (!isRegNameValid || !isRegEmailValid || !isRegPasswordValid || !isRegConfirmValid) {
      setRegError('Please fix all field validation errors before submitting.');
      return;
    }

    setRegLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName.trim(),
          email: regEmail.trim().toLowerCase(),
          password: regPassword
        })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setRegError(data.error || 'Registration failed. Please check your details.');
        setRegLoading(false);
        return;
      }

      // Success: pre-fill email into login form, switch to login tab with success message
      setEmail(regEmail.trim().toLowerCase());
      setPassword('');
      setLoginSuccess(data.message || 'Account created successfully! Please sign in below.');
      setActiveTab('login');
      // Reset register state
      setRegName('');
      setRegEmail('');
      setRegPassword('');
      setRegConfirmPassword('');
      setRegTouched({ name: false, email: false, password: false, confirm: false });
    } catch (err) {
      setRegError('Registration failed. Connection error or server unavailable.');
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#2b0004] via-[#5c0612] to-[#800f1d] py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-md w-full space-y-6 bg-white/95 backdrop-blur-md dark:bg-slate-900 p-8 rounded-3xl shadow-2xl shadow-red-950/60 border border-white/80">
        
        {/* Header Branding */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#e63946] to-[#d90429] text-white border border-red-400/30 mb-3 shadow-lg shadow-red-600/40">
            <GraduationCap size={36} />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Faculty Milestone Manager
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 font-medium">
            {activeTab === 'login' ? 'Sign in to access your appraisal dashboard' : 'Create a new Faculty account'}
          </p>
        </div>

        {/* Tab Selector Buttons */}
        <div className="flex bg-rose-50/80 dark:bg-slate-800 p-1.5 rounded-2xl border border-rose-100 dark:border-slate-700">
          <button
            type="button"
            onClick={() => { setActiveTab('login'); setLoginError(''); }}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'login'
                ? 'bg-white dark:bg-slate-900 text-[#e63946] dark:text-white shadow-sm border border-slate-200/80'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            <User size={16} /> Sign In
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('register'); setRegError(''); setLoginSuccess(''); }}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'register'
                ? 'bg-white dark:bg-slate-900 text-[#e63946] dark:text-white shadow-sm border border-slate-200/80'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
            }`}
          >
            <UserPlus size={16} /> Register
          </button>
        </div>

        {/* Success Alert Banner */}
        {loginSuccess && activeTab === 'login' && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
            <span>{loginSuccess}</span>
          </div>
        )}

        {/* =================================================== */}
        {/* SIGN IN FORM                                       */}
        {/* =================================================== */}
        {activeTab === 'login' && (
          <form className="space-y-4" onSubmit={handleLogin} noValidate>
            {loginError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium text-center flex items-center justify-center gap-2">
                <AlertCircle size={16} /> {loginError}
              </div>
            )}

            {/* Portal Role Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Portal Role</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('FACULTY')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                    role === 'FACULTY'
                      ? 'border-[#e63946] bg-red-50 text-[#e63946] shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-rose-50/50'
                  }`}
                >
                  <User size={16} /> Faculty
                </button>
                <button
                  type="button"
                  onClick={() => setRole('ADMIN')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                    role === 'ADMIN'
                      ? 'border-[#e63946] bg-red-50 text-[#e63946] shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-rose-50/50'
                  }`}
                >
                  <ShieldCheck size={16} /> Admin / HOD
                </button>
              </div>
            </div>

            {/* Login Email Field with Immediate Validation */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                {loginTouched.email && (
                  isLoginEmailValid ? (
                    <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle2 size={12} /> Valid Email
                    </span>
                  ) : email.length > 0 && (
                    <span className="text-xs text-red-500 font-bold flex items-center gap-1">
                      <AlertCircle size={12} /> Must be @somaiya.edu
                    </span>
                  )
                )}
              </div>
              <div className="relative">
                <User className="absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="email"
                  required
                  className={`w-full pl-10 pr-10 py-2.5 border rounded-xl outline-none transition-all dark:bg-slate-800 dark:text-white text-sm font-medium ${
                    loginTouched.email
                      ? isLoginEmailValid
                        ? 'border-emerald-500 focus:ring-2 focus:ring-emerald-500'
                        : 'border-red-500 focus:ring-2 focus:ring-red-500'
                      : 'border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-[#e63946]'
                  }`}
                  placeholder="name@somaiya.edu"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value.toLowerCase());
                    setLoginTouched(prev => ({ ...prev, email: true }));
                  }}
                  onBlur={() => setLoginTouched(prev => ({ ...prev, email: true }))}
                />
                {loginTouched.email && isLoginEmailValid && (
                  <CheckCircle2 className="absolute right-3.5 top-3 h-5 w-5 text-emerald-500" />
                )}
              </div>
            </div>

            {/* Login Password Field with Immediate Validation & Visibility Toggle */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Password</label>
                {loginTouched.password && (
                  isLoginPasswordValid ? (
                    <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle2 size={12} /> Valid Password
                    </span>
                  ) : password.length > 0 && (
                    <span className="text-xs text-red-500 font-bold flex items-center gap-1">
                      <AlertCircle size={12} /> Min 6 characters
                    </span>
                  )
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  className={`w-full pl-10 pr-12 py-2.5 border rounded-xl outline-none transition-all dark:bg-slate-800 dark:text-white text-sm font-medium ${
                    loginTouched.password
                      ? isLoginPasswordValid
                        ? 'border-emerald-500 focus:ring-2 focus:ring-emerald-500'
                        : 'border-red-500 focus:ring-2 focus:ring-red-500'
                      : 'border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-[#e63946]'
                  }`}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setLoginTouched(prev => ({ ...prev, password: true }));
                  }}
                  onBlur={() => setLoginTouched(prev => ({ ...prev, password: true }))}
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  tabIndex={-1}
                >
                  {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-extrabold bg-gradient-to-r from-[#9e1224] via-[#e63946] to-[#d90429] hover:opacity-95 shadow-lg shadow-red-600/35 transition-all cursor-pointer mt-2"
            >
              {loginLoading ? 'Signing in...' : 'Sign In to Dashboard'}
              <ArrowRight size={18} />
            </button>
          </form>
        )}

        {/* =================================================== */}
        {/* REGISTER FORM                                      */}
        {/* =================================================== */}
        {activeTab === 'register' && (
          <form className="space-y-4" onSubmit={handleRegister} noValidate>
            {regError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium text-center flex items-center justify-center gap-2">
                <AlertCircle size={16} /> {regError}
              </div>
            )}

            {/* Register Name Field */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                {regTouched.name && (
                  isRegNameValid ? (
                    <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle2 size={12} /> Valid Name
                    </span>
                  ) : regName.length > 0 && (
                    <span className="text-xs text-red-500 font-bold flex items-center gap-1">
                      <AlertCircle size={12} /> Min 2 characters
                    </span>
                  )
                )}
              </div>
              <div className="relative">
                <User className="absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  required
                  className={`w-full pl-10 pr-10 py-2.5 border rounded-xl outline-none transition-all dark:bg-slate-800 dark:text-white text-sm font-medium ${
                    regTouched.name
                      ? isRegNameValid
                        ? 'border-emerald-500 focus:ring-2 focus:ring-emerald-500'
                        : 'border-red-500 focus:ring-2 focus:ring-red-500'
                      : 'border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-[#e63946]'
                  }`}
                  placeholder="Dr. Rohan Shah"
                  value={regName}
                  onChange={(e) => {
                    setRegName(e.target.value);
                    setRegTouched(prev => ({ ...prev, name: true }));
                  }}
                  onBlur={() => setRegTouched(prev => ({ ...prev, name: true }))}
                />
                {regTouched.name && isRegNameValid && (
                  <CheckCircle2 className="absolute right-3.5 top-3 h-5 w-5 text-emerald-500" />
                )}
              </div>
            </div>

            {/* Register Email Field */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                {regTouched.email && (
                  isRegEmailValid ? (
                    <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle2 size={12} /> Valid Email
                    </span>
                  ) : regEmail.length > 0 && (
                    <span className="text-xs text-red-500 font-bold flex items-center gap-1">
                      <AlertCircle size={12} /> Must be @somaiya.edu
                    </span>
                  )
                )}
              </div>
              <div className="relative">
                <User className="absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="email"
                  required
                  className={`w-full pl-10 pr-10 py-2.5 border rounded-xl outline-none transition-all dark:bg-slate-800 dark:text-white text-sm font-medium ${
                    regTouched.email
                      ? isRegEmailValid
                        ? 'border-emerald-500 focus:ring-2 focus:ring-emerald-500'
                        : 'border-red-500 focus:ring-2 focus:ring-red-500'
                      : 'border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-[#e63946]'
                  }`}
                  placeholder="name@somaiya.edu"
                  value={regEmail}
                  onChange={(e) => {
                    setRegEmail(e.target.value.toLowerCase());
                    setRegTouched(prev => ({ ...prev, email: true }));
                  }}
                  onBlur={() => setRegTouched(prev => ({ ...prev, email: true }))}
                />
                {regTouched.email && isRegEmailValid && (
                  <CheckCircle2 className="absolute right-3.5 top-3 h-5 w-5 text-emerald-500" />
                )}
              </div>
            </div>

            {/* Register Password Field */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Password</label>
                {regTouched.password && (
                  isRegPasswordValid ? (
                    <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle2 size={12} /> Valid Password
                    </span>
                  ) : regPassword.length > 0 && (
                    <span className="text-xs text-red-500 font-bold flex items-center gap-1">
                      <AlertCircle size={12} /> Min 6 characters
                    </span>
                  )
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
                <input
                  type={showRegPassword ? 'text' : 'password'}
                  required
                  className={`w-full pl-10 pr-12 py-2.5 border rounded-xl outline-none transition-all dark:bg-slate-800 dark:text-white text-sm font-medium ${
                    regTouched.password
                      ? isRegPasswordValid
                        ? 'border-emerald-500 focus:ring-2 focus:ring-emerald-500'
                        : 'border-red-500 focus:ring-2 focus:ring-red-500'
                      : 'border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-[#e63946]'
                  }`}
                  placeholder="At least 6 characters"
                  value={regPassword}
                  onChange={(e) => {
                    setRegPassword(e.target.value);
                    setRegTouched(prev => ({ ...prev, password: true }));
                  }}
                  onBlur={() => setRegTouched(prev => ({ ...prev, password: true }))}
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword(!showRegPassword)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  tabIndex={-1}
                >
                  {showRegPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Register Confirm Password Field */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Confirm Password</label>
                {regTouched.confirm && (
                  isRegConfirmValid ? (
                    <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                      <CheckCircle2 size={12} /> Passwords Match
                    </span>
                  ) : regConfirmPassword.length > 0 && (
                    <span className="text-xs text-red-500 font-bold flex items-center gap-1">
                      <AlertCircle size={12} /> Passwords do not match
                    </span>
                  )
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
                <input
                  type={showRegConfirmPassword ? 'text' : 'password'}
                  required
                  className={`w-full pl-10 pr-12 py-2.5 border rounded-xl outline-none transition-all dark:bg-slate-800 dark:text-white text-sm font-medium ${
                    regTouched.confirm
                      ? isRegConfirmValid
                        ? 'border-emerald-500 focus:ring-2 focus:ring-emerald-500'
                        : 'border-red-500 focus:ring-2 focus:ring-red-500'
                      : 'border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-[#e63946]'
                  }`}
                  placeholder="Re-enter password"
                  value={regConfirmPassword}
                  onChange={(e) => {
                    setRegConfirmPassword(e.target.value);
                    setRegTouched(prev => ({ ...prev, confirm: true }));
                  }}
                  onBlur={() => setRegTouched(prev => ({ ...prev, confirm: true }))}
                />
                <button
                  type="button"
                  onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  tabIndex={-1}
                >
                  {showRegConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={regLoading}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-extrabold bg-gradient-to-r from-[#9e1224] via-[#e63946] to-[#d90429] hover:opacity-95 shadow-lg shadow-red-600/35 transition-all cursor-pointer mt-2"
            >
              {regLoading ? 'Registering Faculty...' : 'Register as Faculty'}
              <UserPlus size={18} />
            </button>
          </form>
        )}

      </div>
    </div>
  );
}


