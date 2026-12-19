import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Award, ArrowLeft, RotateCcw } from 'lucide-react';
import { attemptService } from '../services/quizService';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Loader from '../components/Loader';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

const QuizResult = () => {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadResult = async () => {
      setLoading(true);
      try {
        const res = await attemptService.getAttemptById(id);
        setResult(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load attempt result');
      } finally {
        setLoading(false);
      }
    };
    loadResult();
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-24">
          <Loader size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !result) {
    return (
      <DashboardLayout>
        <Card className="max-w-lg mx-auto text-center">
          <p className="text-rose-600 text-sm mb-4">{error || 'Result not found'}</p>
          <Link to="/quizzes">
            <Button variant="outline">Back to Quiz Library</Button>
          </Link>
        </Card>
      </DashboardLayout>
    );
  }

  const passed = result.percentage >= 50;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link to="/attempts">
            <Button variant="outline" size="sm" className="space-x-1.5">
              <ArrowLeft size={14} />
              <span>All Attempts</span>
            </Button>
          </Link>
          {result.quiz?._id && (
            <Link to={`/quizzes/${result.quiz._id}/take`}>
              <Button size="sm" className="space-x-1.5">
                <RotateCcw size={14} />
                <span>Retake Quiz</span>
              </Button>
            </Link>
          )}
        </div>

        {/* Result Hero */}
        <Card>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Badge variant="primary">{result.quiz?.subject || 'Quiz'}</Badge>
                <Badge variant={passed ? 'success' : 'warning'}>
                  {passed ? 'Passed' : 'Needs Practice'}
                </Badge>
              </div>
              <h1 className="text-2xl font-extrabold text-sand-900 font-display">
                {result.quiz?.title || 'Quiz Result'}
              </h1>
              <p className="text-xs text-sand-500">
                Completed on {new Date(result.completedAt).toLocaleString()}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-4 rounded-xl bg-brand-50 border border-brand-100">
                <p className="text-[10px] uppercase font-bold tracking-wider text-brand-700">Score</p>
                <p className="text-2xl font-extrabold font-mono text-brand-800 mt-1">
                  {result.score}/{result.totalMarks}
                </p>
              </div>
              <div
                className={`p-4 rounded-xl border ${
                  passed
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-amber-50 border-amber-200'
                }`}
              >
                <p
                  className={`text-[10px] uppercase font-bold tracking-wider ${
                    passed ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  Accuracy
                </p>
                <p
                  className={`text-2xl font-extrabold font-mono mt-1 ${
                    passed ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {result.percentage}%
                </p>
              </div>
              <div className="p-4 rounded-xl bg-sand-50 border border-sand-200">
                <p className="text-[10px] uppercase font-bold tracking-wider text-sand-500">Correct</p>
                <p className="text-2xl font-extrabold font-mono text-sand-900 mt-1">
                  {result.correctCount}/{result.totalQuestions}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Detailed Answer Review */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-sand-900 font-display flex items-center space-x-2">
            <Award size={20} className="text-terracotta-500" />
            <span>Answer Breakdown</span>
          </h2>

          {(result.review || []).map((item, qIdx) => (
            <Card key={item.questionId || qIdx}>
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-sand-500">
                      Question {qIdx + 1} • {item.marksAwarded}/{item.marks} marks
                    </span>
                    <h3 className="text-base font-bold text-sand-900 mt-1">
                      {item.questionText}
                    </h3>
                  </div>
                  <Badge variant={item.isCorrect ? 'success' : 'danger'}>
                    {item.isCorrect ? 'Correct' : 'Incorrect'}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {item.options.map((opt, optIdx) => {
                    const isCorrectOption = optIdx === item.correctOptionIndex;
                    const isUserChoice = optIdx === item.selectedOptionIndex;

                    let style = 'bg-sand-50 border-sand-200 text-sand-700';
                    if (isCorrectOption) {
                      style = 'bg-emerald-50 border-emerald-400 text-emerald-900';
                    } else if (isUserChoice && !isCorrectOption) {
                      style = 'bg-rose-50 border-rose-400 text-rose-900';
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`p-3 rounded-xl border flex items-center justify-between gap-2 text-sm ${style}`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <span className="font-bold font-mono text-xs px-2 py-0.5 rounded bg-white border border-sand-200">
                            {OPTION_LABELS[optIdx]}
                          </span>
                          <span className="font-medium">{opt}</span>
                        </div>
                        {isCorrectOption && (
                          <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                        )}
                        {isUserChoice && !isCorrectOption && (
                          <XCircle size={16} className="text-rose-600 shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {item.selectedOptionIndex === null && (
                  <p className="text-xs font-medium text-amber-700">
                    No option was selected for this question.
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default QuizResult;
