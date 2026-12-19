import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Copy,
  Check,
  Play,
  SkipForward,
  StopCircle,
  Users,
  Trophy,
  Clock,
  Wifi
} from 'lucide-react';
import { useSocket } from '../hooks/useSocket';
import { liveService } from '../services/quizService';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Loader from '../components/Loader';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

const HostLiveRoom = () => {
  const { pin } = useParams();
  const navigate = useNavigate();
  const { socket, connected } = useSocket();

  const [roomState, setRoomState] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [remaining, setRemaining] = useState(0);
  const [answerProgress, setAnswerProgress] = useState({ answeredCount: 0, totalConnected: 0 });
  const [questionResult, setQuestionResult] = useState(null);
  const [finalResults, setFinalResults] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const joinUrl = `${window.location.origin}/live/join/${pin}`;

  useEffect(() => {
    if (!socket || !connected) return;

    socket.emit('live:host-join', { pin });

    const onHostState = (data) => {
      setRoomState(data);
      setParticipants(data.participants || []);
      if (data.status === 'finished') {
        liveService
          .getSessionResults(pin)
          .then((res) => {
            setFinalResults({
              quizTitle: res.data.data.quiz?.title,
              leaderboard: (res.data.data.results || []).map((r) => ({
                rank: r.rank,
                guestName: r.participantName,
                score: r.score,
                correctCount: r.correctCount
              }))
            });
          })
          .catch((err) => {
            setError(err.response?.data?.message || 'Failed to load final results');
          });
      }
    };

    const onParticipantsUpdated = ({ participants: list }) => {
      setParticipants(list || []);
    };

    const onQuestion = (q) => {
      setRoomState((prev) => (prev ? { ...prev, status: 'active', currentQuestionIndex: q.questionIndex } : prev));
      setCurrentQuestion(q);
      setRemaining(q.remaining);
      setQuestionResult(null);
      setAnswerProgress({ answeredCount: 0, totalConnected: 0 });
    };

    const onTimer = ({ remaining: rem }) => {
      setRemaining(rem);
    };

    const onAnswerProgress = (progress) => {
      setAnswerProgress(progress);
    };

    const onQuestionResult = (result) => {
      setRoomState((prev) => (prev ? { ...prev, status: 'intermission' } : prev));
      setQuestionResult(result);
    };

    const onFinished = (data) => {
      setRoomState((prev) => (prev ? { ...prev, status: 'finished' } : prev));
      setFinalResults(data);
    };

    const onError = ({ message }) => {
      setError(message);
    };

    socket.on('live:host-state', onHostState);
    socket.on('live:participants-updated', onParticipantsUpdated);
    socket.on('live:question', onQuestion);
    socket.on('live:timer', onTimer);
    socket.on('live:answer-progress', onAnswerProgress);
    socket.on('live:question-result', onQuestionResult);
    socket.on('live:finished', onFinished);
    socket.on('live:error', onError);

    return () => {
      socket.off('live:host-state', onHostState);
      socket.off('live:participants-updated', onParticipantsUpdated);
      socket.off('live:question', onQuestion);
      socket.off('live:timer', onTimer);
      socket.off('live:answer-progress', onAnswerProgress);
      socket.off('live:question-result', onQuestionResult);
      socket.off('live:finished', onFinished);
      socket.off('live:error', onError);
    };
  }, [socket, connected, pin]);

  const copyJoinLink = () => {
    navigator.clipboard.writeText(joinUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStart = () => socket.emit('live:start', { pin });
  const handleNext = () => socket.emit('live:next-question', { pin });
  const handleEnd = () => socket.emit('live:end', { pin });

  const status = roomState?.status || 'waiting';

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Control Bar Banner */}
        <div className="brand-panel rounded-3xl p-6 text-white shadow-lift flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  connected
                    ? 'bg-emerald-400/20 text-emerald-100 border border-emerald-300/30'
                    : 'bg-rose-400/20 text-rose-100 border border-rose-300/30'
                }`}
              >
                <Wifi size={12} className="mr-1" />
                {connected ? 'Connected' : 'Reconnecting...'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 border border-white/20 capitalize">
                Policy: {roomState?.attemptPolicy || 'unlimited'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 border border-white/20">
                {roomState?.questionTimeLimit || 30}s / question
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display">
              {roomState?.quiz?.title || 'Live Quiz Room'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-5 py-2.5 rounded-2xl bg-white text-sand-900 shadow-sm text-center">
              <span className="text-[10px] uppercase tracking-[0.18em] text-brand-700 font-bold block">
                Game PIN
              </span>
              <span className="text-2xl font-mono font-extrabold tracking-[0.16em]">
                {pin}
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={copyJoinLink}
              className="space-x-1.5 border-white/30 bg-white/10 text-white hover:bg-white/20"
            >
              {copied ? <Check size={15} className="text-emerald-200" /> : <Copy size={15} />}
              <span>{copied ? 'Copied!' : 'Copy Link'}</span>
            </Button>
          </div>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {!roomState && !error ? (
          <div className="py-16">
            <Loader size="lg" />
          </div>
        ) : status === 'waiting' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2" title={`Lobby Participants (${participants.length})`}>
              {participants.length === 0 ? (
                <div className="py-12 text-center text-sand-500 text-sm">
                  Waiting for players to join using PIN{' '}
                  <span className="font-mono font-bold text-brand-700">{pin}</span> or the invite link...
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {participants.map((p) => (
                    <div
                      key={p.identityKey}
                      className="px-4 py-3 rounded-xl bg-sand-50 border border-sand-200 flex items-center justify-between"
                    >
                      <span className="text-sm font-semibold text-sand-900 truncate">
                        {p.guestName}
                      </span>
                      <span
                        className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                          p.isConnected ? 'bg-emerald-500' : 'bg-sand-300'
                        }`}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card title="Game Controls" subtitle="Start whenever your lobby is ready.">
              <div className="space-y-4">
                <div className="text-sm text-sand-600 space-y-1.5">
                  <p className="flex justify-between">
                    <span>Questions</span>
                    <span className="font-bold font-mono text-sand-900">
                      {roomState?.quiz?.totalQuestions || 0}
                    </span>
                  </p>
                  <p className="flex justify-between">
                    <span>Connected Players</span>
                    <span className="font-bold font-mono text-emerald-700">
                      {participants.filter((p) => p.isConnected).length}
                    </span>
                  </p>
                </div>

                <Button
                  variant="success"
                  className="w-full py-3 space-x-2"
                  onClick={handleStart}
                  disabled={participants.length === 0}
                >
                  <Play size={18} />
                  <span>Start Live Quiz</span>
                </Button>

                <p className="text-[11px] text-sand-500">
                  Invite URL: <span className="font-mono text-brand-700 break-all">{joinUrl}</span>
                </p>
              </div>
            </Card>
          </div>
        ) : status === 'active' && currentQuestion ? (
          <Card>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary">
                  Question {currentQuestion.questionIndex + 1} / {currentQuestion.totalQuestions}
                </Badge>
                <Badge variant="info">
                  <Users size={12} className="mr-1" />
                  {answerProgress.answeredCount} /{' '}
                  {answerProgress.totalConnected || participants.filter((p) => p.isConnected).length}{' '}
                  Answered
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl border ${
                    remaining <= 5
                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                      : 'bg-sand-50 border-sand-200 text-sand-900'
                  }`}
                >
                  <Clock size={16} />
                  <span className="text-xl font-mono font-extrabold">{remaining}s</span>
                </div>
                <Button size="sm" variant="outline" onClick={handleNext} className="space-x-1">
                  <SkipForward size={14} />
                  <span>Reveal Answer</span>
                </Button>
                <Button size="sm" variant="danger" onClick={handleEnd} className="space-x-1">
                  <StopCircle size={14} />
                  <span>End</span>
                </Button>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-sand-900 font-display mb-6">
              {currentQuestion.questionText}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {currentQuestion.options.map((opt, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-sand-50 border border-sand-200 flex items-center space-x-3"
                >
                  <span className="h-8 w-8 rounded-lg bg-brand-600 text-white font-bold font-mono flex items-center justify-center text-sm shrink-0">
                    {OPTION_LABELS[idx]}
                  </span>
                  <span className="text-sm font-medium text-sand-800">{opt}</span>
                </div>
              ))}
            </div>
          </Card>
        ) : status === 'intermission' && questionResult ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card
              title={`Question ${questionResult.questionIndex + 1} Results`}
              subtitle={`Next ${questionResult.isLastQuestion ? 'final podium' : 'question'} auto-advances in ${questionResult.autoAdvanceSeconds}s`}
              footer={
                <div className="flex justify-between">
                  <Button variant="danger" size="sm" onClick={handleEnd}>
                    End Session
                  </Button>
                  <Button variant="primary" size="sm" onClick={handleNext} className="space-x-1.5">
                    <SkipForward size={14} />
                    <span>
                      {questionResult.isLastQuestion ? 'Show Final Podium' : 'Next Question'}
                    </span>
                  </Button>
                </div>
              }
            >
              <div className="space-y-3">
                {(currentQuestion?.options || ['', '', '', '']).map((opt, idx) => {
                  const isCorrect = idx === questionResult.correctOptionIndex;
                  const count = questionResult.optionCounts?.[idx] || 0;
                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl border-2 flex items-center justify-between ${
                        isCorrect
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                          : 'bg-sand-50 border-sand-200 text-sand-700'
                      }`}
                    >
                      <span className="text-sm font-semibold">
                        {OPTION_LABELS[idx]}. {opt}
                      </span>
                      <Badge variant={isCorrect ? 'success' : 'secondary'}>
                        {count} vote{count !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card title="Live Leaderboard">
              <div className="space-y-2.5">
                {(questionResult.leaderboard || []).slice(0, 8).map((entry) => (
                  <div
                    key={entry.identityKey}
                    className="flex items-center justify-between px-4 py-3 rounded-xl bg-sand-50 border border-sand-200"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="font-mono font-bold text-brand-700 w-7">
                        #{entry.rank}
                      </span>
                      <span className="text-sm font-bold text-sand-900">
                        {entry.guestName}
                      </span>
                    </div>
                    <span className="text-sm font-extrabold font-mono text-emerald-700">
                      {entry.score} pts
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        ) : (
          <Card
            title="Final Live Podium"
            subtitle={finalResults?.quizTitle || roomState?.quiz?.title}
            footer={
              <div className="flex justify-end">
                <Button onClick={() => navigate('/host/live')}>Back to Live Rooms</Button>
              </div>
            }
          >
            <div className="space-y-3">
              {(finalResults?.leaderboard || []).length === 0 ? (
                <p className="text-sm text-sand-500">No participants recorded.</p>
              ) : (
                (finalResults?.leaderboard || []).map((entry, i) => (
                  <div
                    key={entry.identityKey || i}
                    className={`flex items-center justify-between p-4 rounded-xl border-2 ${
                      entry.rank === 1
                        ? 'bg-terracotta-50 border-orange-300'
                        : 'bg-sand-50 border-sand-200'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Trophy
                        size={19}
                        className={entry.rank === 1 ? 'text-terracotta-500' : 'text-sand-400'}
                      />
                      <span className="font-mono font-bold text-sand-600">#{entry.rank}</span>
                      <span className="font-bold text-sand-900">{entry.guestName}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-base font-extrabold font-mono text-emerald-700">
                        {entry.score} pts
                      </span>
                      <span className="block text-xs text-sand-500">
                        {entry.correctCount} correct
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default HostLiveRoom;
