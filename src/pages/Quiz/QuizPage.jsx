import { useContext, useEffect, useState } from "react";
import {
  AlertCircle,
  Layers,
  Loader2,
  Plus,
  Radio,
} from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { studentContext } from "../../store/AuthStore";

const MANAGER_ROLES = new Set(["FACULTY", "ADMIN"]);

const emptyQuestion = { question: "", options: ["", ""], correctOption: 0, points: 1 };

const QuizPage = () => {
  const { loginData } = useContext(studentContext);
  const isManager = MANAGER_ROLES.has(loginData?.role);

  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [attemptQuiz, setAttemptQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [attemptResult, setAttemptResult] = useState(null);

  const [resultsModal, setResultsModal] = useState({ open: false, rows: [] });

  const [form, setForm] = useState({
    title: "",
    description: "",
    subject: "",
    className: loginData?.class || "",
    branch: loginData?.branch || "",
    acadmicYear: loginData?.acadmicYear || "",
    startAt: "",
    endAt: "",
    questions: [emptyQuestion],
  });
  const [creating, setCreating] = useState(false);

  const loadQuizzes = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/quizzes", {
        params: {
          className: loginData?.class || undefined,
          branch: loginData?.branch || undefined,
        },
      });
      setQuizzes(response.data?.data || []);
    } catch (err) {
      const message = err.response?.data?.message || "Unable to load quizzes.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loginData) return;
    loadQuizzes();
  }, [loginData]);

  const fetchQuizDetails = async (quizId) => {
    const response = await axiosInstance.get(`/quizzes/${quizId}`);
    return response.data?.data;
  };

  const startAttempt = async (quizId) => {
    try {
      setError("");
      const quiz = await fetchQuizDetails(quizId);
      setAttemptQuiz(quiz);
      setAnswers(new Array(quiz.questions.length).fill(null));
      setAttemptResult(null);
    } catch (err) {
      const message = err.response?.data?.message || "Unable to load quiz.";
      setError(message);
    }
  };

  const submitAttempt = async () => {
    if (!attemptQuiz) return;
    try {
      const response = await axiosInstance.post(`/quizzes/${attemptQuiz._id}/submit`, {
        answers,
      });
      setAttemptResult(response.data?.data || { score: 0 });
      await loadQuizzes();
    } catch (err) {
      const message = err.response?.data?.message || "Unable to submit quiz.";
      setError(message);
    }
  };

  const addQuestion = () => {
    setForm((prev) => ({
      ...prev,
      questions: [...prev.questions, { ...emptyQuestion }],
    }));
  };

  const updateQuestion = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.map((q, idx) =>
        idx === index
          ? {
              ...q,
              [field]: value,
            }
          : q
      ),
    }));
  };

  const updateOption = (qIndex, optIndex, value) => {
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.map((q, idx) =>
        idx === qIndex
          ? {
              ...q,
              options: q.options.map((option, oIdx) => (oIdx === optIndex ? value : option)),
            }
          : q
      ),
    }));
  };

  const addOption = (qIndex) => {
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.map((q, idx) =>
        idx === qIndex ? { ...q, options: [...q.options, ""] } : q
      ),
    }));
  };

  const handleCreateQuiz = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("Title is required.");
      return;
    }
    if (form.questions.some((q) => q.options.length < 2)) {
      setError("Each question must have at least two options.");
      return;
    }

    try {
      setCreating(true);
      await axiosInstance.post("/quizzes", {
        ...form,
        questions: form.questions.map((q) => ({
          question: q.question,
          options: q.options,
          correctOption: Number(q.correctOption) || 0,
          points: Number(q.points) || 1,
        })),
        startAt: form.startAt || undefined,
        endAt: form.endAt || undefined,
      });
      setForm({
        title: "",
        description: "",
        subject: "",
        className: loginData?.class || "",
        branch: loginData?.branch || "",
        acadmicYear: loginData?.acadmicYear || "",
        startAt: "",
        endAt: "",
        questions: [emptyQuestion],
      });
      await loadQuizzes();
    } catch (err) {
      const message = err.response?.data?.message || "Unable to create quiz.";
      setError(message);
    } finally {
      setCreating(false);
    }
  };

  const loadResults = async (quizId) => {
    try {
      const response = await axiosInstance.get(`/quizzes/${quizId}/results`);
      setResultsModal({ open: true, rows: response.data?.data || [] });
    } catch (err) {
      const message = err.response?.data?.message || "Unable to load results.";
      setError(message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quiz centre</h1>
            <p className="text-gray-600 mt-1">
              Attempt quizzes or curate assessments for your class.
            </p>
          </div>
          <div className="bg-white border border-gray-100 rounded-xl px-4 py-3 shadow-sm text-sm">
            <p className="text-gray-400 uppercase tracking-wide">Your role</p>
            <p className="text-gray-900 font-semibold">{loginData?.role}</p>
          </div>
        </header>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 px-4 py-3 rounded-lg text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        {isManager && (
          <section className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">Create quiz</h2>
            <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleCreateQuiz}>
              <label className="text-sm text-gray-600">
                Title
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="text-sm text-gray-600">
                Subject
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="text-sm text-gray-600">
                Class
                <input
                  type="text"
                  value={form.className}
                  onChange={(e) => setForm((prev) => ({ ...prev, className: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="text-sm text-gray-600">
                Branch
                <input
                  type="text"
                  value={form.branch}
                  onChange={(e) => setForm((prev) => ({ ...prev, branch: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="text-sm text-gray-600">
                Academic year
                <input
                  type="text"
                  value={form.acadmicYear}
                  onChange={(e) => setForm((prev) => ({ ...prev, acadmicYear: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="text-sm text-gray-600">
                Available from
                <input
                  type="datetime-local"
                  value={form.startAt}
                  onChange={(e) => setForm((prev) => ({ ...prev, startAt: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="text-sm text-gray-600">
                Available till
                <input
                  type="datetime-local"
                  value={form.endAt}
                  onChange={(e) => setForm((prev) => ({ ...prev, endAt: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="text-sm text-gray-600 md:col-span-2">
                Description
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>

              <div className="md:col-span-2 space-y-4">
                {form.questions.map((question, index) => (
                  <div key={index} className="border border-gray-200 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-gray-700">Question #{index + 1}</p>
                      <span className="text-xs text-gray-500">
                        {question.options.length} options · Correct #{Number(question.correctOption) + 1}
                      </span>
                    </div>
                    <textarea
                      value={question.question}
                      onChange={(e) => updateQuestion(index, "question", e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="Question text"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {question.options.map((option, optIndex) => (
                        <input
                          key={optIndex}
                          type="text"
                          value={option}
                          onChange={(e) => updateOption(index, optIndex, e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder={`Option ${optIndex + 1}`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => addOption(index)}
                        className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                      >
                        + Add option
                      </button>
                      <label className="text-sm text-gray-600 flex items-center gap-2">
                        Correct option index
                        <input
                          type="number"
                          min="0"
                          max={question.options.length - 1}
                          value={question.correctOption}
                          onChange={(e) => updateQuestion(index, "correctOption", e.target.value)}
                          className="w-20 px-2 py-1 border border-gray-300 rounded"
                        />
                      </label>
                      <label className="text-sm text-gray-600 flex items-center gap-2">
                        Points
                        <input
                          type="number"
                          min="1"
                          value={question.points}
                          onChange={(e) => updateQuestion(index, "points", e.target.value)}
                          className="w-20 px-2 py-1 border border-gray-300 rounded"
                        />
                      </label>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addQuestion}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  <Plus className="w-4 h-4" />
                  Add question
                </button>
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={creating}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg"
                >
                  {creating ? "Publishing..." : "Publish quiz"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="bg-white border border-gray-100 rounded-2xl">
          <header className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-900 font-semibold">
              <Layers className="w-5 h-5 text-indigo-600" />
              Available quizzes ({quizzes.length})
            </div>
          </header>

          {loading ? (
            <div className="py-16 flex items-center justify-center text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading quizzes...
            </div>
          ) : quizzes.length === 0 ? (
            <div className="py-16 text-center text-gray-500">No quizzes available.</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {quizzes.map((quiz) => (
                <article key={quiz._id} className="px-6 py-6 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{quiz.title}</h3>
                      <p className="text-sm text-gray-500">
                        {quiz.subject} · {quiz.className} · {quiz.branch}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <span>
                        {quiz.questions?.length || 0} questions · {quiz.createdBy?.name || "Faculty"}
                      </span>
                      {isManager && (
                        <button
                          onClick={() => loadResults(quiz._id)}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          View submissions
                        </button>
                      )}
                    </div>
                  </div>
                  {quiz.description && <p className="text-sm text-gray-700">{quiz.description}</p>}
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    {quiz.startAt && (
                      <span>Opens {new Date(quiz.startAt).toLocaleString()}</span>
                    )}
                    {quiz.endAt && (
                      <span>Closes {new Date(quiz.endAt).toLocaleString()}</span>
                    )}
                  </div>
                  {quiz.questions?.length > 0 && (
                    <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs text-gray-600">
                      Includes topics such as: {quiz.questions[0].question.slice(0, 60)}...
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => startAttempt(quiz._id)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                    >
                      <Radio className="w-4 h-4" />
                      Attempt quiz
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {attemptQuiz && (
          <section className="bg-white border border-indigo-100 rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{attemptQuiz.title}</h2>
                <p className="text-sm text-gray-500">{attemptQuiz.subject}</p>
              </div>
              <button
                onClick={() => {
                  setAttemptQuiz(null);
                  setAnswers([]);
                  setAttemptResult(null);
                }}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Close
              </button>
            </div>

            {attemptQuiz.questions?.map((question, index) => (
              <div key={index} className="border border-gray-200 rounded-xl p-4 space-y-3">
                <p className="font-semibold text-gray-800">
                  Q{index + 1}. {question.question}
                  <span className="ml-2 text-xs text-gray-500">({question.points || 1} pts)</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {question.options.map((option, optIndex) => (
                    <label
                      key={optIndex}
                      className={`px-3 py-2 rounded-lg border cursor-pointer transition-colors ${
                        answers[index] === optIndex
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-gray-200 hover:border-blue-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${index}`}
                        value={optIndex}
                        checked={answers[index] === optIndex}
                        onChange={() =>
                          setAnswers((prev) => prev.map((answer, idx) => (idx === index ? optIndex : answer)))
                        }
                        className="hidden"
                      />
                      {option}
                    </label>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex items-center gap-3">
              <button
                onClick={submitAttempt}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2 rounded-lg"
              >
                Submit answers
              </button>
              {attemptResult && (
                <span className="text-sm text-green-600 font-semibold">
                  Score: {attemptResult.score}
                </span>
              )}
            </div>
          </section>
        )}

        {resultsModal.open && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 py-8 z-50">
            <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between px-5 py-4 border-b">
                <h3 className="text-lg font-semibold text-gray-900">Quiz submissions</h3>
                <button
                  onClick={() => setResultsModal({ open: false, rows: [] })}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Close
                </button>
              </div>
              <div className="p-5 space-y-3">
                {resultsModal.rows.length === 0 ? (
                  <p className="text-sm text-gray-500">No submissions yet.</p>
                ) : (
                  resultsModal.rows.map((row, index) => (
                    <div key={index} className="border border-gray-200 rounded-xl px-4 py-3">
                      <p className="text-sm font-semibold text-gray-800">
                        {row.student?.name} ({row.student?.idNo})
                      </p>
                      <p className="text-xs text-gray-500">
                        Score: {row.score} · Submitted {new Date(row.submittedAt).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizPage;

