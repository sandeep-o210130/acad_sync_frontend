import { useContext, useEffect, useState } from "react";
import { AlertCircle, Loader2, Sparkles } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { studentContext } from "../../store/AuthStore";

const CreateElection = () => {
  const { loginData } = useContext(studentContext);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    className: loginData?.class || "",
    branch: loginData?.branch || "",
    acadmicYear: loginData?.acadmicYear || "",
    closesAt: "",
    crCandidates: [],
    grCandidates: [],
  });

  useEffect(() => {
    const loadStudents = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get("/student", {
          params: { className: loginData?.class },
        });
        setStudents(response.data?.data || []);
      } catch (_) {
        setStudents([]);
      } finally {
        setLoading(false);
      }
    };
    if (loginData?.class) loadStudents();
  }, [loginData?.class]);

  const toggleCandidate = (type, studentId) => {
    setForm((prev) => {
      const set = new Set(prev[type]);
      set.has(studentId) ? set.delete(studentId) : set.add(studentId);
      return { ...prev, [type]: Array.from(set) };
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    const totalCandidates = form.crCandidates.length + form.grCandidates.length;
    if (totalCandidates < 2 || totalCandidates > 8) {
      setError("Select between 2 and 8 total candidates.");
      return;
    }
    try {
      setCreating(true);
      await axiosInstance.post("/elections", {
        title: form.title,
        className: form.className,
        branch: form.branch,
        acadmicYear: form.acadmicYear,
        closesAt: form.closesAt || undefined,
        candidates: [
          ...form.crCandidates.map((id) => ({ studentId: id, position: "CR" })),
          ...form.grCandidates.map((id) => ({ studentId: id, position: "GR" })),
        ],
      });
      setForm((prev) => ({ ...prev, title: "", crCandidates: [], grCandidates: [] }));
    } catch (err) {
      const message = err.response?.data?.message || "Unable to create election.";
      setError(message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <header className="flex items-center gap-2 text-gray-900 font-semibold text-lg">
          <Sparkles className="w-5 h-5 text-purple-600" />
          Create election
        </header>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleCreate} className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              Closes at
              <input
                type="datetime-local"
                value={form.closesAt}
                onChange={(e) => setForm((prev) => ({ ...prev, closesAt: e.target.value }))}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-gray-200 rounded-xl p-4">
              <p className="text-sm font-semibold text-gray-700 mb-2">CR Candidates</p>
              {loading ? (
                <p className="text-sm text-gray-500 inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading students...
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {students.map((s) => (
                    <label key={s._id} className="flex items-center gap-2 text-sm text-gray-600">
                      <input
                        type="checkbox"
                        checked={form.crCandidates.includes(s._id)}
                        onChange={() => toggleCandidate("crCandidates", s._id)}
                      />
                      {s.name} ({s.idNo})
                    </label>
                  ))}
                </div>
              )}
            </div>
            {/* <div className="border border-gray-200 rounded-xl p-4">
              <p className="text-sm font-semibold text-gray-700 mb-2">GR Candidates</p>
              {loading ? (
                <p className="text-sm text-gray-500 inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading students...
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {students.map((s) => (
                    <label key={s._id} className="flex items-center gap-2 text-sm text-gray-600">
                      <input
                        type="checkbox"
                        checked={form.grCandidates.includes(s._id)}
                        onChange={() => toggleCandidate("grCandidates", s._id)}
                      />
                      {s.name} ({s.idNo})
                    </label>
                  ))}
                </div>
              )}
            </div> */}
          </div>

          <button
            type="submit"
            disabled={creating}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg"
          >
            {creating ? "Creating..." : "Create election"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateElection;


