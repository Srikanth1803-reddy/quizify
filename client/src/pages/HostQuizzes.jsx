import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  Edit3,
  Trash2,
  Radio,
  Users,
  FolderKanban
} from 'lucide-react';
import { quizService, liveService } from '../services/quizService';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Table from '../components/Table';
import SearchBar from '../components/SearchBar';
import Modal from '../components/Modal';
import Select from '../components/Select';
import Input from '../components/Input';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const HostQuizzes = () => {
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);

  const [liveQuiz, setLiveQuiz] = useState(null);
  const [attemptPolicy, setAttemptPolicy] = useState('unlimited');
  const [questionTimeLimit, setQuestionTimeLimit] = useState(30);
  const [launching, setLaunching] = useState(false);

  const [attemptsModalQuiz, setAttemptsModalQuiz] = useState(null);
  const [quizAttempts, setQuizAttempts] = useState([]);
  const [loadingAttempts, setLoadingAttempts] = useState(false);

  const loadQuizzes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await quizService.getQuizzes({
        mine: 'true',
        search,
        limit: 50
      });
      setQuizzes(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your quizzes');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadQuizzes();
  }, [loadQuizzes]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await quizService.deleteQuiz(deleteTarget._id);
      setDeleteTarget(null);
      loadQuizzes();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete quiz');
      setDeleteTarget(null);
    }
  };

  const handleLaunchLive = async (e) => {
    e.preventDefault();
    if (!liveQuiz) return;
    setLaunching(true);
    try {
      const res = await liveService.createSession({
        quizId: liveQuiz._id,
        attemptPolicy,
        questionTimeLimit: Number(questionTimeLimit) || 30
      });
      const pin = res.data.data.pin;
      setLiveQuiz(null);
      navigate(`/host/live/${pin}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create live session');
    } finally {
      setLaunching(false);
    }
  };

  const handleViewAttempts = async (quiz) => {
    setAttemptsModalQuiz(quiz);
    setLoadingAttempts(true);
    try {
      const res = await quizService.getQuizAttempts(quiz._id);
      setQuizAttempts(res.data.data.attempts || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load attempts');
    } finally {
      setLoadingAttempts(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">
              Authoring Studio
            </span>
            <h1 className="text-3xl font-extrabold text-sand-900 font-display tracking-tight mt-0.5">
              Quiz Studio
            </h1>
            <p className="text-sm text-sand-500 mt-1">
              Create, edit, inspect learner results, or open real-time live rooms.
            </p>
          </div>
          <Link to="/host/quizzes/new">
            <Button className="space-x-2">
              <PlusCircle size={16} />
              <span>Create Quiz Deck</span>
            </Button>
          </Link>
        </div>

        <div className="max-w-md">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your quiz decks..."
          />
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
        ) : quizzes.length === 0 ? (
          <EmptyState
            title="No quiz decks yet"
            description="Author your first multiple-choice deck to assign self-paced quizzes or host live games."
            actionText="Create Quiz"
            onAction={() => navigate('/host/quizzes/new')}
            icon={FolderKanban}
          />
        ) : (
          <Card>
            <Table
              headers={['Title', 'Subject', 'Difficulty', 'Questions', 'Marks', 'Status', 'Actions']}
              data={quizzes}
              renderRow={(q) => (
                <tr key={q._id} className="hover:bg-sand-50/70 transition-colors">
                  <td className="px-5 py-4">
                    <div className="text-sm font-semibold text-sand-900">{q.title}</div>
                    <div className="text-xs text-sand-500">{q.category}</div>
                  </td>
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
                  <td className="px-5 py-4 text-sm font-mono text-sand-800">{q.questionCount}</td>
                  <td className="px-5 py-4 text-sm font-mono text-sand-800">{q.totalMarks}</td>
                  <td className="px-5 py-4">
                    <Badge variant={q.isPublished ? 'success' : 'secondary'}>
                      {q.isPublished ? 'Published' : 'Draft'}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => setLiveQuiz(q)}
                        title="Launch Live Session"
                        className="space-x-1"
                      >
                        <Radio size={13} />
                        <span>Live</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewAttempts(q)}
                        title="View Student Attempts"
                      >
                        <Users size={13} />
                      </Button>
                      <Link to={`/host/quizzes/${q._id}/edit`}>
                        <Button size="sm" variant="outline" title="Edit Quiz">
                          <Edit3 size={13} />
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => setDeleteTarget(q)}
                        title="Delete Quiz"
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

        <Modal
          isOpen={Boolean(liveQuiz)}
          onClose={() => setLiveQuiz(null)}
          title={`Launch Live Quiz: ${liveQuiz?.title || ''}`}
        >
          <form onSubmit={handleLaunchLive} className="space-y-5">
            <Select
              label="Attempt Policy"
              value={attemptPolicy}
              onChange={(e) => setAttemptPolicy(e.target.value)}
              options={[
                { value: 'unlimited', label: 'Unlimited Guest & Rejoin Allowed' },
                { value: 'one', label: 'Strict 1 Attempt Per Participant' },
                { value: 'two', label: 'Maximum 2 Attempts Per Participant' }
              ]}
              required
            />

            <Input
              label="Seconds Per Question"
              type="number"
              min={5}
              max={300}
              value={questionTimeLimit}
              onChange={(e) => setQuestionTimeLimit(e.target.value)}
              required
            />

            <div className="flex justify-end space-x-2.5 pt-2">
              <Button variant="outline" onClick={() => setLiveQuiz(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="success" disabled={launching}>
                {launching ? 'Generating PIN...' : 'Open Live Lobby'}
              </Button>
            </div>
          </form>
        </Modal>

        <Modal
          isOpen={Boolean(attemptsModalQuiz)}
          onClose={() => setAttemptsModalQuiz(null)}
          title={`Attempts: ${attemptsModalQuiz?.title || ''}`}
          size="xl"
        >
          {loadingAttempts ? (
            <div className="py-10">
              <Loader />
            </div>
          ) : (
            <Table
              headers={['Student', 'Email', 'Score', 'Percentage', 'Completed At']}
              data={quizAttempts}
              emptyMessage="No students have completed this quiz yet."
              renderRow={(a) => (
                <tr key={a._id} className="hover:bg-sand-50/70">
                  <td className="px-5 py-3 text-sm font-semibold text-sand-900">
                    {a.student?.name || 'Student'}
                  </td>
                  <td className="px-5 py-3 text-xs text-sand-500">
                    {a.student?.email || '-'}
                  </td>
                  <td className="px-5 py-3 text-sm font-mono text-sand-800">
                    {a.score} / {a.totalMarks}
                  </td>
                  <td className="px-5 py-3">
                    <Badge variant={a.percentage >= 50 ? 'success' : 'warning'}>
                      {a.percentage}%
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-xs text-sand-500">
                    {new Date(a.completedAt).toLocaleString()}
                  </td>
                </tr>
              )}
            />
          )}
        </Modal>

        <ConfirmDialog
          isOpen={Boolean(deleteTarget)}
          title="Delete Quiz Deck?"
          message={`Are you sure you want to delete "${deleteTarget?.title}"? This cannot be undone.`}
          confirmText="Delete Quiz"
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      </div>
    </DashboardLayout>
  );
};

export default HostQuizzes;
