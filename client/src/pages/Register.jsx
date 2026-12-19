import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layers, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student'
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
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
    const { name, email, password, confirmPassword, role } = formData;

    if (!name || !email || !password || !confirmPassword || !role) {
      setError('Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    const result = await register(name, email, password, role);
    setIsSubmitting(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message || 'Registration failed.');
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 brand-panel text-white p-12 flex-col justify-between">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center">
            <Layers size={20} />
          </div>
          <span className="text-xl font-extrabold font-display tracking-tight">
            Quizify
          </span>
        </div>

        <div className="space-y-6">
          <h1 className="text-4xl font-extrabold font-display leading-tight tracking-tight">
            Build your learning space in seconds.
          </h1>
          <ul className="space-y-3.5 text-sm text-teal-50/90">
            {[
              'Take self-paced assessments with instant review',
              'Launch live multiplayer rooms with custom timers',
              'Track accuracy trends, streaks, and leaderboard rankings',
              'Full MongoDB persistence and JWT role security'
            ].map((item) => (
              <li key={item} className="flex items-start space-x-2.5">
                <CheckCircle2 size={18} className="text-orange-300 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-teal-200/75">
          Admin accounts are provisioned securely by the platform environment.
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6 animate-fade-up">
          <div className="flex lg:hidden items-center justify-center space-x-2.5">
            <span className="h-9 w-9 rounded-xl bg-brand-600 text-white flex items-center justify-center">
              <Layers size={18} />
            </span>
            <span className="text-2xl font-extrabold font-display text-sand-900">
              Quiz<span className="text-brand-600">loom</span>
            </span>
          </div>

          <div className="space-y-1 text-center lg:text-left">
            <h2 className="text-3xl font-extrabold text-sand-900 font-display tracking-tight">
              Create your account
            </h2>
            <p className="text-sm text-sand-500">
              Join as a Student or Quiz Host on Quizify
            </p>
          </div>

          <div className="surface rounded-2xl p-7">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              <Input
                label="Full Name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Aarav Nair"
                required
              />

              <Input
                label="Email Address"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="aarav@example.com"
                required
              />

              <Select
                label="Account Role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                placeholder="Choose role"
                options={[
                  { value: 'student', label: 'Student — Take Quizzes & Join Live Games' },
                  { value: 'host', label: 'Host — Build Quizzes & Run Live Rooms' }
                ]}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min 6 chars"
                  required
                />

                <Input
                  label="Confirm"
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Repeat password"
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full py-3 mt-2 space-x-2"
                disabled={isSubmitting}
              >
                <span>{isSubmitting ? 'Creating account...' : 'Create Account'}</span>
                {!isSubmitting && <ArrowRight size={16} />}
              </Button>
            </form>
          </div>

          <p className="text-center text-sm text-sand-500">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-brand-700 hover:text-brand-800 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
