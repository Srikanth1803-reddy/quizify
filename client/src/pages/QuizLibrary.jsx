import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Play, Shuffle, Award, HelpCircle } from 'lucide-react';
import { quizService } from '../services/quizService';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Pagination from '../components/Pagination';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const difficultyVariant = {
  Easy: 'success',
  Medium: 'warning',
  Hard: 'danger'
};

const difficultyAccentBar = {
  Easy: 'bg-emerald-500',
  Medium: 'bg-amber-500',
  Hard: 'bg-rose-500'
};

const QuizLibrary = () => {
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [subjects, setSubjects] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [page, setPage] = useState(1);
  const [randomize, setRandomize] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await quizService.getQuizzes({
        search,
        subject,
        category,
        difficulty,
        page,
        limit: 9
      });
      setQuizzes(res.data.data || []);
      setMeta(res.data.meta || { page: 1, totalPages: 1, total: 0 });
      setSubjects(res.data.filters?.subjects || []);
      setCategories(res.data.filters?.categories || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  }, [search, subject, category, difficulty, page]);

  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  const handleResetFilters = () => {
    setSearch('');
    setSubject('');
    setCategory('');
    setDifficulty('');
    setPage(1);
  };

  const handleStartQuiz = (quizId) => {
    navigate(`/quizzes/${quizId}/take${randomize ? '?randomize=true' : ''}`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">
              Curated Decks
            </span>
            <h1 className="text-3xl font-extrabold text-sand-900 font-display tracking-tight mt-0.5">
              Quiz Library
            </h1>
            <p className="text-sm text-sand-500 mt-1">
              Discover published decks by subject, difficulty, or keyword and launch immediately.
            </p>
          </div>

          <label className="inline-flex items-center space-x-2.5 px-4 py-2.5 rounded-xl bg-white border border-sand-200 shadow-sm cursor-pointer select-none hover:border-brand-300 transition-colors">
            <input
              type="checkbox"
              checked={randomize}
              onChange={(e) => setRandomize(e.target.checked)}
              className="rounded border-sand-300 text-brand-600 focus:ring-brand-500"
            />
            <Shuffle size={15} className="text-brand-600" />
            <span className="text-xs font-semibold text-sand-800">
              Shuffle Questions
            </span>
          </label>
        </div>

        {/* Filters */}
        <Card>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <SearchBar
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, subject, category..."
            />

            <Select
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setPage(1);
              }}
              placeholder="All Subjects"
              options={subjects.map((s) => ({ value: s, label: s }))}
            />

            <Select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              placeholder="All Categories"
              options={categories.map((c) => ({ value: c, label: c }))}
            />

            <Select
              value={difficulty}
              onChange={(e) => {
                setDifficulty(e.target.value);
                setPage(1);
              }}
              placeholder="All Difficulties"
              options={[
                { value: 'Easy', label: 'Easy' },
                { value: 'Medium', label: 'Medium' },
                { value: 'Hard', label: 'Hard' }
              ]}
            />
          </div>

          {(search || subject || category || difficulty) && (
            <div className="mt-4 flex items-center justify-between text-xs text-sand-500">
              <span>Showing {meta.total} matching quiz decks</span>
              <button
                onClick={handleResetFilters}
                className="text-brand-700 hover:text-brand-800 font-bold"
              >
                Clear filters
              </button>
            </div>
          )}
        </Card>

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
            title="No quizzes found"
            description="Try clearing your search or choosing a different subject or difficulty."
            actionText="Reset Filters"
            onAction={handleResetFilters}
            icon={BookOpen}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {quizzes.map((quiz) => (
                <div
                  key={quiz._id}
                  className="surface rounded-2xl overflow-hidden flex flex-col justify-between hover:shadow-lift hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className={`h-1.5 w-full ${difficultyAccentBar[quiz.difficulty] || 'bg-brand-600'}`} />
                  <div className="p-6 space-y-3 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="primary">{quiz.subject}</Badge>
                      <Badge variant={difficultyVariant[quiz.difficulty] || 'info'}>
                        {quiz.difficulty}
                      </Badge>
                    </div>

                    <h3 className="text-lg font-bold text-sand-900 font-display line-clamp-2 pt-1">
                      {quiz.title}
                    </h3>

                    <p className="text-xs text-sand-500 line-clamp-2 min-h-[2rem] leading-relaxed">
                      {quiz.description || 'Self-paced interactive multiple choice deck.'}
                    </p>

                    <div className="flex items-center flex-wrap gap-3 pt-2 text-xs text-sand-700">
                      <span className="inline-flex items-center space-x-1 font-medium">
                        <HelpCircle size={14} className="text-brand-600" />
                        <span>{quiz.questionCount} Questions</span>
                      </span>
                      <span className="inline-flex items-center space-x-1 font-medium">
                        <Award size={14} className="text-terracotta-500" />
                        <span>{quiz.totalMarks} Marks</span>
                      </span>
                      <Badge variant="secondary">{quiz.category}</Badge>
                    </div>
                  </div>

                  <div className="px-6 py-3.5 border-t border-sand-200/80 bg-sand-50/70 flex items-center justify-between">
                    <span className="text-xs text-sand-500 truncate mr-2">
                      By <span className="font-semibold text-sand-700">{quiz.createdBy?.name || 'Host'}</span>
                    </span>
                    <Button
                      size="sm"
                      onClick={() => handleStartQuiz(quiz._id)}
                      className="space-x-1.5 shrink-0"
                    >
                      <Play size={13} />
                      <span>Start</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <Pagination
              currentPage={meta.page}
              totalPages={meta.totalPages}
              onPageChange={(p) => setPage(p)}
            />
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default QuizLibrary;
