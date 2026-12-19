import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layers, Radio, ShieldCheck, BarChart3, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(formData.email, formData.password);
    setIsSubmitting(false);

    if (result.success) {
      if (result.user?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } else {
      setError(result.message || 'Invalid email or password.');
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand Showcase Panel */}
      <div className="hidden lg:flex lg:col-span-6 brand-panel text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="flex items-center space-x-3 relative z-10">
          <div className="h-10 w-10 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center">
            <Layers size={20} />
          </div>
          <div>
            <span className="text-xl font-extrabold font-display tracking-tight block leading-none">
              Quizify
            </span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-teal-200 font-semibold">
              Assessment Studio
            </span>
          </div>
        </div>

        <div className="space-y-8 max-w-lg relative z-10">
          <div className="space-y-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-teal-100">
              Interactive Learning & Live Rooms
            </span>
            <h1 className="text-4xl xl:text-5xl font-extrabold font-display leading-[1.1] tracking-tight">
              Run sharper quizzes, measure real mastery.
            </h1>
            <p className="text-teal-100/85 text-base leading-relaxed">
              Craft structured assessments, host low-latency multiplayer rooms with 6-digit PINs,
              and track every learner from one unified workspace.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm">
              <Radio size={18} className="text-orange-300 mb-2" />
              <p className="text-sm font-bold">Real-Time Arenas</p>
              <p className="text-xs text-teal-100/75 mt-0.5">
                Instant leaderboards powered by Socket.IO
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm">
              <BarChart3 size={18} className="text-teal-200 mb-2" />
              <p className="text-sm font-bold">Rich Analytics</p>
              <p className="text-xs text-teal-100/75 mt-0.5">
                Question accuracy & platform audit logs
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-xs text-teal-200/80 relative z-10">
          <ShieldCheck size={15} />
          <span>Role-based access for Students, Hosts, and Platform Directors</span>
        </div>
      </div>

      {/* Right Sign In Form Panel */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-7 animate-fade-up">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center justify-center space-x-2.5">
            <span className="h-9 w-9 rounded-xl bg-brand-600 text-white flex items-center justify-center">
              <Layers size={18} />
            </span>
            <span className="text-2xl font-extrabold font-display text-sand-900">
              Quiz<span className="text-brand-600">loom</span>
            </span>
          </div>

          <div className="space-y-1.5 text-center lg:text-left">
            <h2 className="text-3xl font-extrabold text-sand-900 font-display tracking-tight">
              Welcome back
            </h2>
            <p className="text-sm text-sand-500">
              Sign in with your Quizify credentials to continue
            </p>
          </div>

          <div className="surface rounded-2xl p-7">
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              <Input
                label="Email Address"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@organization.com"
                required
              />

              <Input
                label="Password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
              />

              <Button
                type="submit"
                className="w-full py-3 space-x-2"
                disabled={isSubmitting}
              >
                <span>{isSubmitting ? 'Signing in...' : 'Sign In to Workspace'}</span>
                {!isSubmitting && <ArrowRight size={16} />}
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-sand-200 text-center">
              <Link
                to="/live/join"
                className="inline-flex items-center space-x-2 text-xs font-semibold text-terracotta-600 hover:text-terracotta-700 transition-colors"
              >
                <Radio size={14} />
                <span>Have a 6-digit Game PIN? Join live as guest</span>
              </Link>
            </div>
          </div>

          <p className="text-center text-sm text-sand-500">
            New to Quizify?{' '}
            <Link
              to="/register"
              className="font-bold text-brand-700 hover:text-brand-800 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
