import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, BookOpen, Clock, Loader2, RefreshCcw, Rocket } from "lucide-react";

const API_URL = "https://opentdb.com/api.php";

const categoryOptions = [
  { id: 9, name: "General Knowledge" },
  { id: 18, name: "Science: Computers" },
  { id: 17, name: "Science & Nature" },
  { id: 19, name: "Mathematics" },
  { id: 23, name: "History" },
  { id: 22, name: "Geography" },
];

const timeForQuestions = (count) => {
  switch (Number(count)) {
    case 5:
      return 30 * 60; // 30 minutes in seconds
    case 10:
      return 60 * 60; // 1 hour
    case 15:
      return 120 * 60; // 2 hours
    default:
      return 30 * 60;
  }
};

const decodeHtml = (html) => {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
};

const QuizGenerator = () => {
  const [category, setCategory] = useState(18);
  const [numQuestions, setNumQuestions] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [finished, setFinished] = useState(false);

  const timerRef = useRef(null);

  const startTimer = (seconds) => {
    clearInterval(timerRef.current);
    setTimeLeft(seconds);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  const fetchQuiz = async () => {
    try {
      setError("");
      setFinished(false);
      setLoading(true);
      setQuestions([]);
      setAnswers([]);
      const url = `${API_URL}?amount=${numQuestions}&category=${category}&type=multiple`;
      const res = await fetch(url);
      const data = await res.json();
      if (!data.results || data.results.length === 0) {
        throw new Error("No questions available for the chosen settings.");
      }
      const normalized = data.results.map((q) => {
        const allOptions = [...q.incorrect_answers, q.correct_answer]
          .map((s) => decodeHtml(s));
        // simple shuffle
        for (let i = allOptions.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [allOptions[i], allOptions[j]] = [allOptions[j], allOptions[i]];
        }
        const correctIndex = allOptions.indexOf(decodeHtml(q.correct_answer));
        return {
          question: decodeHtml(q.question),
          options: allOptions,
          correctIndex,
        };
      });
      setQuestions(normalized);
      setAnswers(new Array(normalized.length).fill(null));
      startTimer(timeForQuestions(numQuestions));
    } catch (e) {
      setError(e.message || "Failed to load quiz.");
    } finally {
      setLoading(false);
    }
  };

  const score = useMemo(() => {
    if (!questions.length) return 0;
    return questions.reduce((acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0), 0);
  }, [answers, questions]);

  const percentage = useMemo(() => {
    if (!questions.length) return 0;
    return Math.round((score / questions.length) * 100);
  }, [score, questions.length]);

  const formatTime = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h) return `${h}h ${m}m ${sec}s`;
    return `${m}m ${sec}s`;
  };

  const onSelect = (qIndex, optIndex) => {
    if (finished) return;
    setAnswers((prev) => prev.map((a, i) => (i === qIndex ? optIndex : a)));
  };

  const submitNow = () => {
    clearInterval(timerRef.current);
    setFinished(true);
  };

  const resetQuiz = () => {
    clearInterval(timerRef.current);
    setQuestions([]);
    setAnswers([]);
    setTimeLeft(0);
    setFinished(false);
    setError("");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quiz generator</h1>
            <p className="text-gray-600">Power by Open Trivia DB (no account required)</p>
          </div>
          {timeLeft > 0 && questions.length > 0 && (
            <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-semibold text-gray-800">{formatTime(timeLeft)}</span>
            </div>
          )}
        </header>

        <section className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" /> Configure
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="text-sm text-gray-600">
              Category
              <select
                value={category}
                onChange={(e) => setCategory(Number(e.target.value))}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {categoryOptions.map((c) => (
                  <option value={c.id} key={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
            <label className="text-sm text-gray-600">
              Number of questions
              <select
                value={numQuestions}
                onChange={(e) => setNumQuestions(Number(e.target.value))}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {[5, 10, 15].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
            <div className="flex items-end">
              <button
                onClick={fetchQuiz}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
                {loading ? "Loading..." : "Start quiz"}
              </button>
            </div>
          </div>
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}
        </section>

        {questions.length > 0 && (
          <section className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Answer all questions and submit before time expires.
              </p>
              <div className="flex items-center gap-2">
                <button onClick={resetQuiz} className="text-sm text-gray-600 hover:text-gray-800 inline-flex items-center gap-1">
                  <RefreshCcw className="w-4 h-4" /> Reset
                </button>
                <button onClick={submitNow} className="bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded-lg">
                  Submit now
                </button>
              </div>
            </div>

            <ol className="space-y-4">
              {questions.map((q, qi) => (
                <li key={qi} className="border border-gray-200 rounded-xl p-4">
                  <p className="font-semibold text-gray-800 mb-3">
                    Q{qi + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oi) => (
                      <label key={oi} className={`px-3 py-2 rounded-lg border cursor-pointer text-sm transition-colors ${
                        answers[qi] === oi ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 hover:border-blue-300"
                      }`}>
                        <input
                          type="radio"
                          name={`q-${qi}`}
                          className="hidden"
                          checked={answers[qi] === oi}
                          onChange={() => onSelect(qi, oi)}
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {finished && (
          <section className="bg-white border border-gray-100 rounded-2xl p-6 space-y-3">
            <h3 className="text-xl font-semibold text-gray-900">Result</h3>
            <p className="text-gray-700">You answered {score} out of {questions.length} correctly.</p>
            <p className="text-gray-700">Percentage: {percentage}%</p>
            <div className="mt-2 flex items-center gap-3">
              <button onClick={resetQuiz} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg">Try again</button>
              <a href="/dashboard" className="text-sm font-semibold text-gray-700 hover:text-gray-900">Back to dashboard</a>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default QuizGenerator;



