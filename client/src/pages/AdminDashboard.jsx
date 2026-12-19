import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  ShieldCheck,
  BookOpen,
  Trophy,
  UserPlus,
  Trash2,
  Power,
  Settings,
  GraduationCap,
  Activity
} from 'lucide-react';
import { adminService } from '../services/quizService';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Table from '../components/Table';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import Input from '../components/Input';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('hosts'); // 'hosts' | 'students' | 'attempts'

  const [stats, setStats] = useState(null);

  const [hosts, setHosts] = useState([]);
  const [hostSearch, setHostSearch] = useState('');
  const [hostStatus, setHostStatus] = useState('');

  const [students, setStudents] = useState([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [studentStatus, setStudentStatus] = useState('');

  const [attempts, setAttempts] = useState([]);
  const [attemptsMeta, setAttemptsMeta] = useState({ page: 1, totalPages: 1 });
  const [attemptSearch, setAttemptSearch] = useState('');
  const [attemptPage, setAttemptPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create Host Modal
  const [showCreateHost, setShowCreateHost] = useState(false);
  const [newHost, setNewHost] = useState({ name: '', email: '', password: '' });
  const [creatingHost, setCreatingHost] = useState(false);

  // Delete Confirm (host or student)
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'host' | 'student', user }

  const loadStatsAndHosts = useCallback(async () => {
    try {
      const [statsRes, hostsRes] = await Promise.all([
        adminService.getStats(),
        adminService.getHosts({ search: hostSearch, status: hostStatus })
      ]);
      setStats(statsRes.data.data);
      setHosts(hostsRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin overview');
    }
  }, [hostSearch, hostStatus]);

  const loadStudents = useCallback(async () => {
    try {
      const res = await adminService.getStudents({
        search: studentSearch,
        status: studentStatus
      });
      setStudents(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load students');
    }
  }, [studentSearch, studentStatus]);

  const loadAttempts = useCallback(async () => {
    try {
      const res = await adminService.getGlobalAttempts({
        page: attemptPage,
        limit: 8,
        search: attemptSearch
      });
      setAttempts(res.data.data || []);
      setAttemptsMeta(res.data.meta || { page: 1, totalPages: 1 });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load global attempts');
    }
  }, [attemptPage, attemptSearch]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([loadStatsAndHosts(), loadStudents(), loadAttempts()]);
      setLoading(false);
    };
    init();
  }, [loadStatsAndHosts, loadStudents, loadAttempts]);

  const handleCreateHost = async (e) => {
    e.preventDefault();
    setCreatingHost(true);
    setError('');
    try {
      await adminService.createHost(newHost);
      setNewHost({ name: '', email: '', password: '' });
      setShowCreateHost(false);
      await loadStatsAndHosts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create host account');
    } finally {
      setCreatingHost(false);
    }
  };

  const handleToggleHost = async (hostId) => {
    try {
      await adminService.toggleHostStatus(hostId);
      await loadStatsAndHosts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to toggle host status');
    }
  };

  const handleToggleStudent = async (studentId) => {
    try {
      await adminService.toggleStudentStatus(studentId);
      await Promise.all([loadStudents(), loadStatsAndHosts()]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to toggle student status');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'host') {
        await adminService.deleteHost(deleteTarget.user._id);
      } else {
        await adminService.deleteStudent(deleteTarget.user._id);
      }
      setDeleteTarget(null);
      await Promise.all([loadStatsAndHosts(), loadStudents()]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete account');
      setDeleteTarget(null);
    }
  };

  const tabs = [
    { id: 'hosts', label: `Hosts (${hosts.length})`, icon: ShieldCheck },
    { id: 'students', label: `Students (${students.length})`, icon: GraduationCap },
    { id: 'attempts', label: 'Attempt Logs', icon: Activity }
  ];

  return (
    <DashboardLayout>
      <div className="space-y-7">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta-600">
              Platform Governance
            </span>
            <h1 className="text-3xl font-extrabold text-sand-900 font-display tracking-tight mt-0.5">
              Admin Console
            </h1>
            <p className="text-sm text-sand-500 mt-1">
              Manage hosts, moderate students, review global submissions, and control admin access.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link to="/profile">
              <Button variant="outline" className="space-x-2">
                <Settings size={15} />
                <span>Admin Credentials</span>
              </Button>
            </Link>
            <Button onClick={() => setShowCreateHost(true)} className="space-x-2">
              <UserPlus size={16} />
              <span>Add Host</span>
            </Button>
          </div>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {loading && !stats ? (
          <div className="py-16">
            <Loader />
          </div>
        ) : (
          <>
            {/* KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="surface rounded-2xl p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-sand-500">
                      Total Users
                    </p>
                    <p className="text-3xl font-extrabold text-sand-900 font-display mt-2">
                      {stats?.totalUsers || 0}
                    </p>
                    <p className="text-xs text-sand-500 mt-1">
                      {stats?.totalStudents || 0} students • {stats?.activeStudents ?? 0} active
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 border border-brand-100">
                    <Users size={20} />
                  </div>
                </div>
              </div>

              <div className="surface rounded-2xl p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-sand-500">
                      Host Accounts
                    </p>
                    <p className="text-3xl font-extrabold text-brand-700 font-display mt-2">
                      {stats?.totalHosts || 0}
                    </p>
                    <p className="text-xs text-sand-500 mt-1">
                      {stats?.activeHosts || 0} active • {stats?.inactiveHosts || 0} inactive
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                    <ShieldCheck size={20} />
                  </div>
                </div>
              </div>

              <div className="surface rounded-2xl p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-sand-500">
                      Quiz Decks
                    </p>
                    <p className="text-3xl font-extrabold text-sand-900 font-display mt-2">
                      {stats?.totalQuizzes || 0}
                    </p>
                    <p className="text-xs text-sand-500 mt-1">
                      {stats?.publishedQuizzes || 0} published
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600 border border-sky-100">
                    <BookOpen size={20} />
                  </div>
                </div>
              </div>

              <div className="surface rounded-2xl p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-sand-500">
                      Submissions
                    </p>
                    <p className="text-3xl font-extrabold text-terracotta-600 font-display mt-2">
                      {stats?.totalAttempts || 0}
                    </p>
                    <p className="text-xs text-sand-500 mt-1">
                      Avg {stats?.avgPlatformPercentage || 0}% • {stats?.totalLiveSessions || 0}{' '}
                      live
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-terracotta-50 text-terracotta-600 border border-orange-100">
                    <Trophy size={20} />
                  </div>
                </div>
              </div>
            </div>

            {/* Tab Switcher */}
            <div className="inline-flex p-1 rounded-2xl bg-sand-100 border border-sand-200 gap-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      active
                        ? 'bg-white text-brand-700 shadow-sm border border-sand-200'
                        : 'text-sand-600 hover:text-sand-900'
                    }`}
                  >
                    <Icon size={14} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Hosts Tab */}
            {activeTab === 'hosts' && (
              <Card
                title="Host Directory"
                subtitle="Create, suspend, reactivate, or remove quiz creator accounts."
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                  <div className="sm:col-span-2">
                    <SearchBar
                      value={hostSearch}
                      onChange={(e) => setHostSearch(e.target.value)}
                      placeholder="Search hosts by name or email..."
                    />
                  </div>
                  <Select
                    value={hostStatus}
                    onChange={(e) => setHostStatus(e.target.value)}
                    placeholder="All Statuses"
                    options={[
                      { value: 'active', label: 'Active Only' },
                      { value: 'inactive', label: 'Inactive Only' }
                    ]}
                  />
                </div>

                <Table
                  headers={['Name', 'Email', 'Quizzes', 'Live Rooms', 'Status', 'Actions']}
                  data={hosts}
                  emptyMessage="No host accounts found."
                  renderRow={(h) => (
                    <tr key={h._id} className="hover:bg-sand-50/70 transition-colors">
                      <td className="px-5 py-4 text-sm font-semibold text-sand-900">
                        {h.name}
                      </td>
                      <td className="px-5 py-4 text-sm text-sand-600">{h.email}</td>
                      <td className="px-5 py-4 text-sm font-mono text-sand-800">
                        {h.quizCount || 0}
                      </td>
                      <td className="px-5 py-4 text-sm font-mono text-sand-800">
                        {h.liveSessionCount || 0}
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={h.isActive ? 'success' : 'danger'}>
                          {h.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant={h.isActive ? 'outline' : 'emerald'}
                            onClick={() => handleToggleHost(h._id)}
                            className="space-x-1"
                          >
                            <Power size={13} />
                            <span>{h.isActive ? 'Suspend' : 'Activate'}</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setDeleteTarget({ type: 'host', user: h })}
                            title="Delete Host"
                          >
                            <Trash2 size={13} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )}
                />
              </Card>
            )}

            {/* Students Tab */}
            {activeTab === 'students' && (
              <Card
                title="Student Directory"
                subtitle="Inspect learner accounts, quiz volume, average accuracy, and status."
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                  <div className="sm:col-span-2">
                    <SearchBar
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Search students by name or email..."
                    />
                  </div>
                  <Select
                    value={studentStatus}
                    onChange={(e) => setStudentStatus(e.target.value)}
                    placeholder="All Statuses"
                    options={[
                      { value: 'active', label: 'Active Only' },
                      { value: 'inactive', label: 'Inactive Only' }
                    ]}
                  />
                </div>

                <Table
                  headers={['Name', 'Email', 'Attempts', 'Avg Score', 'Status', 'Actions']}
                  data={students}
                  emptyMessage="No student accounts found."
                  renderRow={(s) => (
                    <tr key={s._id} className="hover:bg-sand-50/70 transition-colors">
                      <td className="px-5 py-4 text-sm font-semibold text-sand-900">
                        {s.name}
                      </td>
                      <td className="px-5 py-4 text-sm text-sand-600">{s.email}</td>
                      <td className="px-5 py-4 text-sm font-mono text-sand-800">
                        {s.attemptCount || 0}
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={(s.avgPercentage || 0) >= 50 ? 'success' : 'secondary'}>
                          {s.avgPercentage || 0}%
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={s.isActive ? 'success' : 'danger'}>
                          {s.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant={s.isActive ? 'outline' : 'emerald'}
                            onClick={() => handleToggleStudent(s._id)}
                            className="space-x-1"
                          >
                            <Power size={13} />
                            <span>{s.isActive ? 'Suspend' : 'Activate'}</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setDeleteTarget({ type: 'student', user: s })}
                            title="Delete Student"
                          >
                            <Trash2 size={13} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )}
                />
              </Card>
            )}

            {/* Attempts Tab */}
            {activeTab === 'attempts' && (
              <Card
                title="Global Attempt Audit Log"
                subtitle="Search completed self-paced quiz submissions across the entire platform."
              >
                <div className="max-w-md mb-5">
                  <SearchBar
                    value={attemptSearch}
                    onChange={(e) => {
                      setAttemptSearch(e.target.value);
                      setAttemptPage(1);
                    }}
                    placeholder="Filter by student or quiz title..."
                  />
                </div>

                <Table
                  headers={['Student', 'Quiz', 'Subject', 'Score', 'Accuracy', 'Completed']}
                  data={attempts}
                  emptyMessage="No completed quiz attempts recorded yet."
                  renderRow={(a) => (
                    <tr key={a._id} className="hover:bg-sand-50/70 transition-colors">
                      <td className="px-5 py-4">
                        <div className="text-sm font-semibold text-sand-900">
                          {a.student?.name || 'Student'}
                        </div>
                        <div className="text-xs text-sand-500">
                          {a.student?.email || '-'}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-sand-800">
                        {a.quiz?.title || 'Deleted Quiz'}
                      </td>
                      <td className="px-5 py-4 text-sm text-sand-600">
                        {a.quiz?.subject || '-'}
                      </td>
                      <td className="px-5 py-4 text-sm font-mono text-sand-800">
                        {a.score} / {a.totalMarks}
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={a.percentage >= 50 ? 'success' : 'warning'}>
                          {a.percentage}%
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-xs text-sand-500">
                        {new Date(a.completedAt).toLocaleString()}
                      </td>
                    </tr>
                  )}
                />

                <Pagination
                  currentPage={attemptsMeta.page}
                  totalPages={attemptsMeta.totalPages}
                  onPageChange={(p) => setAttemptPage(p)}
                />
              </Card>
            )}
          </>
        )}

        {/* Create Host Modal */}
        <Modal
          isOpen={showCreateHost}
          onClose={() => setShowCreateHost(false)}
          title="Add New Host Account"
        >
          <form onSubmit={handleCreateHost} className="space-y-4">
            <Input
              label="Full Name"
              value={newHost.name}
              onChange={(e) => setNewHost({ ...newHost, name: e.target.value })}
              placeholder="Dr. Maya Lin"
              required
            />
            <Input
              label="Email Address"
              type="email"
              value={newHost.email}
              onChange={(e) => setNewHost({ ...newHost, email: e.target.value })}
              placeholder="maya@quizify.app"
              required
            />
            <Input
              label="Initial Password"
              type="password"
              value={newHost.password}
              onChange={(e) => setNewHost({ ...newHost, password: e.target.value })}
              placeholder="Minimum 6 characters"
              required
            />
            <div className="flex justify-end space-x-2.5 pt-2">
              <Button variant="outline" onClick={() => setShowCreateHost(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={creatingHost}>
                {creatingHost ? 'Creating...' : 'Create Host'}
              </Button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          isOpen={Boolean(deleteTarget)}
          title={`Delete ${deleteTarget?.type === 'host' ? 'Host' : 'Student'} Account?`}
          message={`Permanently remove "${deleteTarget?.user?.name}" (${deleteTarget?.user?.email}) from MongoDB?`}
          confirmText="Delete Account"
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
