import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Radio, PlusCircle, ExternalLink, Users } from 'lucide-react';
import { liveService, quizService } from '../services/quizService';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Table from '../components/Table';
import Modal from '../components/Modal';
import Select from '../components/Select';
import Input from '../components/Input';
import Loader from '../components/Loader';

const policyLabels = {
  unlimited: 'Unlimited Guest',
  one: '1 Attempt',
  two: '2 Attempts'
};

const HostLiveSessions = () => {
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [selectedQuizId, setSelectedQuizId] = useState('');
  const [attemptPolicy, setAttemptPolicy] = useState('unlimited');
  const [questionTimeLimit, setQuestionTimeLimit] = useState(30);
  const [creating, setCreating] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sessRes, quizRes] = await Promise.all([
        liveService.getHostSessions(),
        quizService.getQuizzes({ mine: 'true', limit: 50 })
      ]);
      setSessions(sessRes.data.data || []);
      const qList = quizRes.data.data || [];
      setQuizzes(qList);
      if (qList.length > 0 && !selectedQuizId) {
        setSelectedQuizId(qList[0]._id);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load live sessions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateSession = async (e) => {
    e.preventDefault();
    if (!selectedQuizId) return;
    setCreating(true);
    setError('');
    try {
      const res = await liveService.createSession({
        quizId: selectedQuizId,
        attemptPolicy,
        questionTimeLimit: Number(questionTimeLimit) || 30
      });
      setShowCreate(false);
      navigate(`/host/live/${res.data.data.pin}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to launch live session');
    } finally {
      setCreating(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-terracotta-600">
              Real-Time Arenas
            </span>
            <h1 className="text-3xl font-extrabold text-sand-900 font-display tracking-tight mt-0.5">
              Live Rooms
            </h1>
            <p className="text-sm text-sand-500 mt-1">
              Launch multiplayer quiz sessions with 6-digit PINs and custom countdowns.
            </p>
          </div>
          <Button
            variant="success"
            onClick={() => setShowCreate(true)}
            disabled={quizzes.length === 0}
            className="space-x-2"
          >
            <PlusCircle size={16} />
            <span>Open New Live Room</span>
          </Button>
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
          <Card>
            <Table
              headers={['Game PIN', 'Quiz', 'Policy', 'Timer', 'Players', 'Status', 'Action']}
              data={sessions}
              emptyMessage="No live rooms launched yet. Click 'Open New Live Room' to begin!"
              renderRow={(s) => (
                <tr key={s._id} className="hover:bg-sand-50/70 transition-colors">
                  <td className="px-5 py-4 font-mono text-base font-extrabold text-brand-700 tracking-wider">
                    {s.pin}
                  </td>
                  <td className="px-5 py-4">
                    <div className="text-sm font-semibold text-sand-900">
                      {s.quiz?.title || 'Quiz'}
                    </div>
                    <div className="text-xs text-sand-500">
                      {s.quiz?.subject} • {s.quiz?.questionCount || 0} Qs
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant="info">{policyLabels[s.attemptPolicy] || s.attemptPolicy}</Badge>
                  </td>
                  <td className="px-5 py-4 text-sm font-mono text-sand-700">
                    {s.questionTimeLimit}s
                  </td>
                  <td className="px-5 py-4 text-sm font-mono text-sand-800">
                    <span className="inline-flex items-center space-x-1">
                      <Users size={14} className="text-sand-400" />
                      <span>{s.participantCount}</span>
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <Badge
                      variant={
                        s.status === 'active'
                          ? 'success'
                          : s.status === 'waiting'
                          ? 'warning'
                          : 'secondary'
                      }
                      className="capitalize"
                    >
                      {s.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <Button
                      size="sm"
                      variant={s.status === 'finished' ? 'outline' : 'primary'}
                      onClick={() => navigate(`/host/live/${s.pin}`)}
                      className="space-x-1.5"
                    >
                      <ExternalLink size={13} />
                      <span>{s.status === 'finished' ? 'Results' : 'Open Room'}</span>
                    </Button>
                  </td>
                </tr>
              )}
            />
          </Card>
        )}

        <Modal
          isOpen={showCreate}
          onClose={() => setShowCreate(false)}
          title="Host New Live Room"
        >
          <form onSubmit={handleCreateSession} className="space-y-4">
            <Select
              label="Select Quiz Deck"
              value={selectedQuizId}
              onChange={(e) => setSelectedQuizId(e.target.value)}
              options={quizzes.map((q) => ({
                value: q._id,
                label: `${q.title} (${q.questionCount} Qs)`
              }))}
              required
            />

            <Select
              label="Attempt Policy"
              value={attemptPolicy}
              onChange={(e) => setAttemptPolicy(e.target.value)}
              options={[
                { value: 'unlimited', label: 'Unlimited Guest & Rejoin' },
                { value: 'one', label: '1 Attempt Per Participant' },
                { value: 'two', label: '2 Attempts Per Participant' }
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
              <Button variant="outline" onClick={() => setShowCreate(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="success" disabled={creating} className="space-x-1.5">
                <Radio size={15} />
                <span>{creating ? 'Creating...' : 'Create Room'}</span>
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default HostLiveSessions;
