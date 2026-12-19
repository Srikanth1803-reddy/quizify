import React, { useState, useEffect } from 'react';
import { Save, Shield, KeyRound, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Input from '../components/Input';
import Button from '../components/Button';

const Profile = () => {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim() || !email.trim()) {
      setError('Name and email are required.');
      return;
    }

    if (newPassword || confirmPassword || currentPassword) {
      if (!currentPassword) {
        setError('Please enter your current password to change it.');
        return;
      }
      if (newPassword.length < 6) {
        setError('New password must be at least 6 characters.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('New password and confirmation do not match.');
        return;
      }
    }

    const payload = {
      name: name.trim(),
      email: email.trim()
    };
    if (newPassword) {
      payload.currentPassword = currentPassword;
      payload.newPassword = newPassword;
    }

    setSaving(true);
    const result = await updateProfile(payload);
    setSaving(false);

    if (result.success) {
      setSuccess(result.message || 'Account updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setError(result.message);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl mx-auto">
        <div>
          <h1 className="text-3xl font-extrabold text-sand-900 font-display tracking-tight">
            {user?.role === 'admin' ? 'Admin Account Settings' : 'Account Settings'}
          </h1>
          <p className="text-sm text-sand-500 mt-1">
            Update your display name, login email, and password directly in MongoDB.
          </p>
        </div>

        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="h-14 w-14 rounded-2xl bg-brand-600 text-white flex items-center justify-center text-xl font-extrabold font-display shadow-sm">
                {user?.name ? user.name[0].toUpperCase() : 'U'}
              </div>
              <div>
                <h3 className="text-lg font-bold text-sand-900">{user?.name}</h3>
                <p className="text-xs text-sand-500">{user?.email}</p>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge
                    variant={
                      user?.role === 'admin'
                        ? 'terracotta'
                        : user?.role === 'host'
                        ? 'primary'
                        : 'success'
                    }
                    className="capitalize"
                  >
                    {user?.role}
                  </Badge>
                  <Badge variant={user?.isActive !== false ? 'success' : 'danger'}>
                    {user?.isActive !== false ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[10px] font-bold uppercase tracking-widest text-sand-400 block">
                Account ID
              </span>
              <span className="text-xs font-mono text-sand-600 select-all">
                {user?._id}
              </span>
              {user?.createdAt && (
                <p className="text-[11px] text-sand-400 mt-1">
                  Joined{' '}
                  {new Date(user.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </p>
              )}
            </div>
          </div>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm px-4 py-3 rounded-xl flex items-center space-x-2">
              <CheckCircle2 size={16} />
              <span>{success}</span>
            </div>
          )}

          <Card
            title={
              <span className="inline-flex items-center space-x-2">
                <Shield size={16} className="text-brand-600" />
                <span>Profile Details</span>
              </span>
            }
            subtitle="Changes take effect immediately on your next sign-in and sidebar profile."
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Display Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </Card>

          <Card
            title={
              <span className="inline-flex items-center space-x-2">
                <KeyRound size={16} className="text-terracotta-600" />
                <span>Change Password (Optional)</span>
              </span>
            }
            subtitle="Leave blank if you only want to update your name or email."
          >
            <div className="space-y-4">
              <Input
                label="Current Password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Required only when changing password"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="New Password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                />
              </div>
            </div>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={saving} className="space-x-2">
              <Save size={16} />
              <span>{saving ? 'Saving Changes...' : 'Save Account Details'}</span>
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
