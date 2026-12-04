import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, ShieldAlert, CheckCircle2, UserCheck, Store, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AuthPage: React.FC = () => {
  const { loginDemoUser, registerDemoUser, loginQuickRole, demoUsers, showToast } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [showPassword, setShowPassword] = useState(false);

  // Login form
  const [loginEmail, setLoginEmail] = useState('aditi.demo@madebymany.example');
  const [loginPassword, setLoginPassword] = useState('demo1234');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Register form
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);

  // Forgot/Reset password demo
  const [resetEmail, setResetEmail] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginDemoUser(loginEmail, loginPassword);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok && res.user) {
      if (res.user.role === 'admin') navigate('/admin');
      else if (res.user.role === 'creator') navigate('/creator-dashboard');
      else navigate('/account');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (regName.trim().length < 2) {
      setFeedback({ ok: false, text: 'Please enter your full name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail)) {
      setFeedback({ ok: false, text: 'Please enter a valid email address.' });
      return;
    }
    if (regPassword.length < 6) {
      setFeedback({ ok: false, text: 'Demo password must be at least 6 characters.' });
      return;
    }
    if (regPassword !== regConfirm) {
      setFeedback({ ok: false, text: 'Passwords do not match.' });
      return;
    }
    if (!agreedTerms) {
      setFeedback({ ok: false, text: 'Please accept the prototype terms to register.' });
      return;
    }

    const res = registerDemoUser({
      fullName: regName,
      email: regEmail,
      password: regPassword,
    });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) navigate('/account');
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) {
      setFeedback({ ok: false, text: 'Enter a valid email to preview password reset.' });
      return;
    }
    if (!resetSent) {
      setResetSent(true);
      setFeedback({
        ok: true,
        text: 'Demo reset link simulated! Complete the demonstration reset below.',
      });
      return;
    }
    if (resetNewPass.length < 6) {
      setFeedback({ ok: false, text: 'Enter at least 6 characters for the demo password.' });
      return;
    }
    showToast({
      type: 'success',
      title: 'Demo password reset complete',
      description: 'You can now sign in with your demo account.',
    });
    setMode('login');
    setResetSent(false);
    setResetNewPass('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Demo Auth Disclosure */}
      <div className="mb-8 p-4 rounded-2xl bg-[#EEE5F5] border border-[#54264F]/15 flex items-start gap-3 text-xs sm:text-sm text-[#54264F]">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
        <p>
          <strong>Demo Authentication Mode:</strong> This prototype uses local mock accounts stored
          in browser localStorage for interactive exploration—not production security. Passwords are
          never persisted in plain text.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Form Card */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#FFF9F3] border border-[#54264F]/15 shadow-sm space-y-6">
          {/* Tabs */}
          <div className="flex gap-2 p-1 rounded-full bg-[#FAF1E6] border border-[#54264F]/10">
            {[
              { id: 'login' as const, label: 'Sign In' },
              { id: 'register' as const, label: 'Create Demo Account' },
              { id: 'forgot' as const, label: 'Reset Password' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setMode(t.id);
                  setFeedback(null);
                }}
                className={`flex-1 py-2.5 px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  mode === t.id
                    ? 'bg-[#54264F] text-[#FFF9F3]'
                    : 'text-[#5C535F] hover:text-[#54264F]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {feedback && (
            <div
              role="status"
              className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2 ${
                feedback.ok
                  ? 'bg-[#A9B9A1]/25 text-[#28232A]'
                  : 'bg-[#F5DDE6] text-[#9E2A45]'
              }`}
            >
              {feedback.ok && <CheckCircle2 className="w-4 h-4 text-[#586B51]" />}
              <span>{feedback.text}</span>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} noValidate className="space-y-4">
              <h1 className="font-serif text-3xl text-[#28232A]">Welcome Back</h1>
              <div>
                <label htmlFor="login-email" className="block text-xs font-medium text-[#5C535F] mb-1">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="login-pass" className="block text-xs font-medium text-[#5C535F] mb-1">
                  Demo Password
                </label>
                <div className="relative">
                  <input
                    id="login-pass"
                    type={showPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-4 py-3 pr-11 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#5C535F] hover:text-[#54264F] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-semibold hover:bg-[#783D72] transition-colors cursor-pointer"
              >
                Sign In to Demo Account
              </button>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} noValidate className="space-y-4">
              <h1 className="font-serif text-3xl text-[#28232A]">Create Demo Account</h1>
              <div>
                <label htmlFor="reg-name" className="block text-xs font-medium text-[#5C535F] mb-1">
                  Full Name *
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="reg-email" className="block text-xs font-medium text-[#5C535F] mb-1">
                  Email Address *
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-pass" className="block text-xs font-medium text-[#5C535F] mb-1">
                    Password *
                  </label>
                  <input
                    id="reg-pass"
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="6+ characters"
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="reg-confirm" className="block text-xs font-medium text-[#5C535F] mb-1">
                    Confirm Password *
                  </label>
                  <input
                    id="reg-confirm"
                    type="password"
                    value={regConfirm}
                    onChange={(e) => setRegConfirm(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                  />
                </div>
              </div>
              <label className="flex items-start gap-2.5 text-xs text-[#5C535F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 accent-[#54264F]"
                />
                <span>
                  I accept the{' '}
                  <Link to="/terms" className="text-[#54264F] underline">
                    Terms &amp; Conditions
                  </Link>{' '}
                  for this interactive demo.
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-semibold hover:bg-[#783D72] transition-colors cursor-pointer"
              >
                Register Demo Account
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
              <h1 className="font-serif text-3xl text-[#28232A]">Reset Password (Demo)</h1>
              <p className="text-sm text-[#5C535F]">
                Preview the password recovery and reset flow using any sample email.
              </p>
              <div>
                <label htmlFor="rst-email" className="block text-xs font-medium text-[#5C535F] mb-1">
                  Account Email
                </label>
                <input
                  id="rst-email"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="aditi.demo@madebymany.example"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                />
              </div>

              {resetSent && (
                <div>
                  <label htmlFor="rst-pass" className="block text-xs font-medium text-[#5C535F] mb-1">
                    New Demo Password
                  </label>
                  <input
                    id="rst-pass"
                    type="password"
                    value={resetNewPass}
                    onChange={(e) => setResetNewPass(e.target.value)}
                    placeholder="Enter new 6+ character password"
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF1E6] border border-[#54264F]/20 text-sm focus:border-[#54264F] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-semibold hover:bg-[#783D72] transition-colors cursor-pointer"
              >
                {resetSent ? 'Save Demo Password' : 'Send Demo Reset Link'}
              </button>
            </form>
          )}
        </div>

        {/* Instant Sample Role Logins */}
        <aside className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-[#FAF1E6] border border-[#54264F]/15 space-y-5">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#783D72] font-semibold">
              1-Click Demo Access
            </p>
            <h2 className="font-serif text-2xl text-[#28232A] mt-1">
              Explore Role Perspectives
            </h2>
            <p className="text-xs text-[#5C535F] mt-1 leading-relaxed">
              Jump directly into the Customer, Creator Studio, or Admin experience using these
              clearly labelled sample accounts.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                role: 'customer' as const,
                icon: UserCheck,
                title: 'Customer Demo Account',
                desc: 'Aditi Sharma — Browse orders, saved addresses, and wishlist.',
                to: '/account',
              },
              {
                role: 'creator' as const,
                icon: Store,
                title: 'Creator Studio Demo Account',
                desc: 'Kavya Menon — Manage products, fulfill orders, view demo earnings.',
                to: '/creator-dashboard',
              },
              {
                role: 'admin' as const,
                icon: Shield,
                title: 'Admin Console Demo Account',
                desc: 'Marketplace Curator — Approve creators, manage listings & coupons.',
                to: '/admin',
              },
            ].map((item) => {
              const Icon = item.icon;
              const match = demoUsers.find((u) => u.role === item.role);
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => {
                    loginQuickRole(item.role);
                    navigate(item.to);
                  }}
                  className="w-full p-4 rounded-2xl bg-[#FFF9F3] border border-[#54264F]/15 hover:border-[#54264F] text-left transition-all flex items-start gap-3.5 cursor-pointer"
                >
                  <div className="p-2.5 rounded-xl bg-[#EEE5F5] text-[#54264F] shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#28232A]">{item.title}</p>
                    <p className="text-xs text-[#5C535F] mt-0.5">{item.desc}</p>
                    {match && (
                      <p className="text-[11px] text-[#783D72] mt-1 font-mono truncate">
                        {match.email}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
