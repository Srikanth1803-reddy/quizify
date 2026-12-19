import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History, Trophy, Target, BarChart3, Radio } from 'lucide-react';
import { attemptService } from '../services/quizService';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Table from '../components/Table';
import Badge from '../components/Badge';
import Loader from '../components/Loader';

const AttemptHistory = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadAttempts = async () => {
      setLoading(true);
      try {
        const res = await attemptService.getMyAttempts();
        setData(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load attempt history');
      } finally {
        setLoading(false);
      }
    };
    loadAttempts();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">
            Performance Log
          </span>
          <h1 className="text-3xl font-extrabold text-sand-900 font-display tracking-tight mt-0.5">
            My Attempt History
          </h1>
          <p className="text-sm text-sand-500 mt-1">
            Track self-paced scores, accuracy, and live quiz rankings over time.
          </p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-16">
            <Loader />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="surface rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sand-500">Attempts</p>
                  <p className="text-2xl font-extrabold font-display text-sand-900 mt-1">
                    {data?.summary?.totalAttempts || 0}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 border border-brand-100">
                  <History size={20} />
                </div>
              </div>

              <div className="surface rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sand-500">Avg Score</p>
                  <p className="text-2xl font-extrabold font-display text-brand-700 mt-1">
                    {data?.summary?.avgPercentage || 0}%
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600 border border-sky-100">
                  <BarChart3 size={20} />
                </div>
              </div>

              <div className="surface rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sand-500">Best Score</p>
                  <p className="text-2xl font-extrabold font-display text-terracotta-600 mt-1">
                    {data?.summary?.bestPercentage || 0}%
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-terracotta-50 text-terracotta-600 border border-orange-100">
                  <Trophy size={20} />
                </div>
              </div>

              <div className="surface rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sand-500">Accuracy</p>
                  <p className="text-2xl font-extrabold font-display text-emerald-700 mt-1">
                    {data?.summary?.accuracyRate || 0}%
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                  <Target size={20} />
                </div>
              </div>
            </div>

            <Card title="Self-Paced Quiz Attempts">
              <Table
                headers={['Quiz', 'Subject', 'Correct', 'Score', 'Percentage', 'Completed', 'Action']}
                data={data?.attempts || []}
                emptyMessage="No self-paced quiz attempts recorded yet."
                renderRow={(a) => (
                  <tr key={a._id} className="hover:bg-sand-50/70 transition-colors">
                    <td className="px-5 py-4 text-sm font-semibold text-sand-900">
                      {a.quiz?.title || 'Deleted Quiz'}
                    </td>
                    <td className="px-5 py-4 text-sm text-sand-600">
                      {a.quiz?.subject || '-'}
                    </td>
                    <td className="px-5 py-4 text-sm font-mono text-sand-700">
                      {a.correctCount} / {a.totalQuestions}
                    </td>
                    <td className="px-5 py-4 text-sm font-mono text-sand-900">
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

            <Card
              title="Live Game History"
              subtitle="Completed real-time multiplayer competitions"
            >
              <Table
                headers={['Quiz', 'PIN', 'Rank', 'Points', 'Correct', 'Played On']}
                data={data?.liveAttempts || []}
                emptyMessage="You haven't completed any live quiz games yet."
                renderRow={(la) => (
                  <tr key={la._id} className="hover:bg-sand-50/70 transition-colors">
                    <td className="px-5 py-4 text-sm font-semibold text-sand-900">
                      {la.quiz?.title || 'Live Quiz'}
                    </td>
                    <td className="px-5 py-4 text-xs font-mono font-bold text-brand-700">
                      {la.liveSession?.pin || '-'}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={la.rank === 1 ? 'terracotta' : 'info'}>
                        #{la.rank}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-sm font-bold font-mono text-emerald-700">
                      {la.score} pts
                    </td>
                    <td className="px-5 py-4 text-sm font-mono text-sand-700">
                      {la.correctCount} / {la.totalQuestions}
                    </td>
                    <td className="px-5 py-4 text-xs text-sand-500">
                      <span className="inline-flex items-center space-x-1">
                        <Radio size={12} className="text-terracotta-500" />
                        <span>{new Date(la.completedAt).toLocaleString()}</span>
                      </span>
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

export default AttemptHistory;
