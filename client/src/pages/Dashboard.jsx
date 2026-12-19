import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Trophy,
  Target,
  Radio,
  PlusCircle,
  Users,
  BarChart3,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { attemptService, quizService, adminService } from '../services/quizService';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Input from '../components/Input';
import Loader from '../components/Loader';
import Table from '../components/Table';

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'bg-brand-50 text-brand-600 border-brand-100'
}) => (
  <div className="surface rounded-2xl p-5 hover:shadow-lift transition-all duration-200">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-sand-500">
          {title}
        </p>
        <p className="text-3xl font-extrabold text-sand-900 font-display mt-2">
          {value}
        </p>
        {subtitle && <p className="text-xs text-sand-500 mt-1">{subtitle}</p>}
      </div>
      <div className={`p-3 rounded-xl border shrink-0 ${accent}`}>
        <Icon size={20} />
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [studentData, setStudentData] = useState(null);
  const [hostAnalytics, setHostAnalytics] = useState(null);
  const [adminStats, setAdminStats] = useState(null);
  const [pinInput, setPinInput] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      try {
        if (user?.role === 'host') {
          const res = await quizService.getHostAnalytics();
          setHostAnalytics(res.data.data);
        } else if (user?.role === 'admin') {
          const res = await adminService.getStats();
          setAdminStats(res.data.data);
        } else {
          const res = await attemptService.getMyAttempts();
          setStudentData(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    if (user) loadDashboard();
  }, [user]);

  const handleJoinLive = (e) => {
    e.preventDefault();
    const cleaned = pinInput.trim();
    if (cleaned) {
      navigate(`/live/join/${cleaned}`);
    } else {
      navigate('/live/join');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Hero Welcome Banner */}
        <div className="brand-panel rounded-3xl p-6 sm:p-8 text-white shadow-lift flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2.5">
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[11px] font-semibold uppercase tracking-wider text-teal-100">
                {user?.role} workspace
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight">
              Hello, {user?.name}
            </h1>
            <p className="text-sm text-teal-100/85 max-w-xl">
              {user?.role === 'host'
                ? 'Author crisp quiz decks, launch live game rooms, and monitor learner accuracy.'
                : user?.role === 'admin'
                ? 'Oversee hosts, learners, database activity, and global assessment logs.'
                : 'Pick a quiz deck, review your explanations, or compete live using a 6-digit PIN.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            {user?.role === 'host' && (
              <>
                <Link to="/host/quizzes/new">
                  <Button
                    variant="outline"
                    className="space-x-2 border-white/30 bg-white text-brand-800 hover:bg-teal-50"
                  >
                    <PlusCircle size={16} />
                    <span>New Quiz</span>
                  </Button>
                </Link>
                <Link to="/host/live">
                  <Button variant="success" className="space-x-2">
                    <Radio size={16} />
                    <span>Launch Live</span>
                  </Button>
                </Link>
              </>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin">
                <Button variant="success" className="space-x-2">
                  <ShieldCheck size={16} />
                  <span>Open Admin Console</span>
                </Button>
              </Link>
            )}
            {user?.role === 'student' && (
              <Link to="/quizzes">
                <Button variant="success" className="space-x-2">
                  <BookOpen size={16} />
                  <span>Explore Quizzes</span>
                </Button>
              </Link>
            )}
          </div>
        </div>

        {loading ? (
          <div className="py-16">
            <Loader />
          </div>
        ) : user?.role === 'host' && hostAnalytics ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard
                title="My Quiz Decks"
                value={hostAnalytics.totalQuizzes}
                subtitle={`${hostAnalytics.publishedQuizzes} published • ${hostAnalytics.totalQuestions} questions`}
                icon={BookOpen}
              />
              <StatCard
                title="Total Attempts"
                value={hostAnalytics.totalAttempts}
                subtitle={`${hostAnalytics.passRate}% pass rate (≥50%)`}
                icon={Users}
                accent="bg-emerald-50 text-emerald-600 border-emerald-100"
              />
              <StatCard
                title="Average Score"
                value={`${hostAnalytics.avgPercentage}%`}
                subtitle="Self-paced assessments"
                icon={BarChart3}
                accent="bg-amber-50 text-amber-600 border-amber-100"
              />
              <StatCard
                title="Live Rooms"
                value={hostAnalytics.totalLiveSessions}
                subtitle={`${hostAnalytics.totalLiveAttempts} live records`}
                icon={Radio}
                accent="bg-terracotta-50 text-terracotta-600 border-orange-100"
              />
            </div>

            <Card
              title="Top Performing Quizzes"
              subtitle="Aggregated self-paced attempt performance across your decks"
            >
              <Table
                headers={['Quiz Title', 'Subject', 'Difficulty', 'Attempts', 'Avg Score', 'Best']}
                data={hostAnalytics.topQuizzes || []}
                emptyMessage="No student attempts recorded yet. Share or publish your quizzes!"
                renderRow={(q) => (
                  <tr key={q._id} className="hover:bg-sand-50/70 transition-colors">
                    <td className="px-5 py-4 text-sm font-semibold text-sand-900">{q.title}</td>
                    <td className="px-5 py-4 text-sm text-sand-600">{q.subject}</td>
                    <td className="px-5 py-4">
                      <Badge
                        variant={
                          q.difficulty === 'Easy'
                            ? 'success'
                            : q.difficulty === 'Hard'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {q.difficulty}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-sm text-sand-700 font-mono">{q.attempts}</td>
                    <td className="px-5 py-4 text-sm font-bold text-brand-700">
                      {q.avgPercentage}%
                    </td>
                    <td className="px-5 py-4 text-sm font-semibold text-emerald-700">
                      {q.highestPercentage}%
                    </td>
                  </tr>
                )}
              />
            </Card>
          </>
        ) : user?.role === 'admin' && adminStats ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard
                title="Total Accounts"
                value={adminStats.totalUsers}
                subtitle={`${adminStats.totalStudents} students • ${adminStats.totalHosts} hosts`}
                icon={Users}
              />
              <StatCard
                title="Active Hosts"
                value={`${adminStats.activeHosts} / ${adminStats.totalHosts}`}
                subtitle={`${adminStats.inactiveHosts} inactive`}
                icon={ShieldCheck}
                accent="bg-emerald-50 text-emerald-600 border-emerald-100"
              />
              <StatCard
                title="Quiz Decks"
                value={adminStats.totalQuizzes}
                subtitle={`${adminStats.publishedQuizzes} published`}
                icon={BookOpen}
                accent="bg-sky-50 text-sky-600 border-sky-100"
              />
              <StatCard
                title="Attempts"
                value={adminStats.totalAttempts}
                subtitle={`Avg ${adminStats.avgPlatformPercentage}% • ${adminStats.totalLiveSessions} live`}
                icon={Trophy}
                accent="bg-terracotta-50 text-terracotta-600 border-orange-100"
              />
            </div>

            <Card
              title="Administrator Controls"
              subtitle="Manage hosts, moderate student accounts, audit submissions, or update your admin credentials."
            >
              <div className="flex flex-wrap gap-3">
                <Link to="/admin">
                  <Button className="space-x-2">
                    <span>Open Admin Console</span>
                    <ArrowRight size={16} />
                  </Button>
                </Link>
                <Link to="/profile">
                  <Button variant="outline">Update Admin Credentials</Button>
                </Link>
                <Link to="/quizzes">
                  <Button variant="outline">Browse Public Library</Button>
                </Link>
              </div>
            </Card>
          </div>
        ) : (
          <>
            {/* Student Quick Join Bar */}
            <Card
              title="Join a Live Quiz Arena"
              subtitle="Got a 6-digit Game PIN from your host? Jump straight into the lobby."
            >
              <form onSubmit={handleJoinLive} className="flex flex-col sm:flex-row gap-3 max-w-xl">
                <Input
                  placeholder="Enter 6-digit PIN (e.g. 482910)"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  maxLength={6}
                  className="font-mono"
                />
                <Button type="submit" variant="success" className="sm:w-44 shrink-0 space-x-2">
                  <Radio size={16} />
                  <span>Join Lobby</span>
                </Button>
              </form>
            </Card>

            {/* Student KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard
                title="Completed Quizzes"
                value={studentData?.summary?.totalAttempts || 0}
                subtitle={`${studentData?.summary?.liveGamesPlayed || 0} live games played`}
                icon={BookOpen}
              />
              <StatCard
                title="Average Score"
                value={`${studentData?.summary?.avgPercentage || 0}%`}
                subtitle="Across all attempts"
                icon={BarChart3}
                accent="bg-sky-50 text-sky-600 border-sky-100"
              />
              <StatCard
                title="Personal Best"
                value={`${studentData?.summary?.bestPercentage || 0}%`}
                subtitle="Highest self-paced score"
                icon={Trophy}
                accent="bg-terracotta-50 text-terracotta-600 border-orange-100"
              />
              <StatCard
                title="Accuracy"
                value={`${studentData?.summary?.accuracyRate || 0}%`}
                subtitle={`${studentData?.summary?.totalCorrect || 0} / ${
                  studentData?.summary?.totalQuestionsAnswered || 0
                } correct`}
                icon={Target}
                accent="bg-emerald-50 text-emerald-600 border-emerald-100"
              />
            </div>

            {/* Recent Attempts */}
            <Card
              title="Recent Attempts"
              subtitle="Jump back into any completed quiz to inspect answers"
              footer={
                <div className="flex justify-end">
                  <Link
                    to="/attempts"
                    className="text-xs font-bold text-brand-700 hover:text-brand-800 inline-flex items-center space-x-1"
                  >
                    <span>View full history</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              }
            >
              <Table
                headers={['Quiz', 'Subject', 'Score', 'Percentage', 'Date', 'Review']}
                data={(studentData?.attempts || []).slice(0, 5)}
                emptyMessage="You haven't taken any quizzes yet. Explore the catalog to begin!"
                renderRow={(a) => (
                  <tr key={a._id} className="hover:bg-sand-50/70 transition-colors">
                    <td className="px-5 py-4 text-sm font-semibold text-sand-900">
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
                      {new Date(a.completedAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        to={`/attempts/${a._id}`}
                        className="text-xs font-bold text-brand-700 hover:underline"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                )}
              />
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
