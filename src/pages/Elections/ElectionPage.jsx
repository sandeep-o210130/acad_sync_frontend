import { useContext, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Loader2,
  Sparkles,
  Vote,
} from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { studentContext } from "../../store/AuthStore";
import LiveResults from "./LiveResults";
import { useNavigate } from "@tanstack/react-router";

const MANAGER_ROLES = new Set(["FACULTY", "ADMIN"]);

const ElectionPage = () => {
  const { loginData } = useContext(studentContext);
  const isManager = MANAGER_ROLES.has(loginData?.role);

  const navigate = useNavigate()

  const [elections, setElections] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [submittingVote, setSubmittingVote] = useState(null);

  const [form, setForm] = useState({
    title: "",
    className: loginData?.class || "",
    branch: loginData?.branch || "",
    acadmicYear: loginData?.acadmicYear || "",
    closesAt: "",
    crCandidates: [],
    grCandidates: [],
  });

  const loadElections = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/elections", {
        params: {
          className: loginData?.class || undefined,
          includeClosed: true, // Include closed elections to show results
        },
      });
      setElections(response.data?.data || []);
    } catch (err) {
      const message = err.response?.data?.message || "Unable to load elections.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loginData) return;
    loadElections();
    const id = setInterval(loadElections, 30000);
    return () => clearInterval(id);
  }, [loginData]);

  const loadStudents = async (className) => {
    if (!className) {
      setStudents([]);
      return;
    }
    try {
      const response = await axiosInstance.get("/student", {
        params: { className },
      });
      setStudents(response.data?.data || []);
    } catch (err) {
      setStudents([]);
    }
  };

  useEffect(() => {
    if (isManager && form.className) {
      loadStudents(form.className);
    }
  }, [form.className, isManager]);

  const handleVote = async (electionId, candidateId) => {
    try {
      setSubmittingVote(electionId);
      console.log(electionId, candidateId);
      await axiosInstance.post(`/elections/${electionId}/vote`, { candidateId });
      await loadElections();
    } catch (err) {
      const message = err.response?.data?.message || "Unable to submit vote.";
      setError(message);
    } finally {
      setSubmittingVote(null);
    }
  };

  const toggleCandidate = (type, studentId) => {
    setForm((prev) => {
      const list = new Set(prev[type]);
      if (list.has(studentId)) {
        list.delete(studentId);
      } else {
        list.add(studentId);
      }
      return { ...prev, [type]: Array.from(list) };
    });
  };

  const handleCreateElection = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.className.trim() || !form.branch.trim()) {
      setError("Please fill out title, class, and branch.");
      return;
    }
    if (form.crCandidates.length === 0 && form.grCandidates.length === 0) {
      setError("Please choose at least one candidate.");
      return;
    }

    const payload = {
      title: form.title,
      className: form.className,
      branch: form.branch,
      acadmicYear: form.acadmicYear,
      closesAt: form.closesAt || undefined,
      candidates: [
        ...form.crCandidates.map((studentId) => ({ studentId, position: "CR" })),
        ...form.grCandidates.map((studentId) => ({ studentId, position: "GR" })),
      ],
    };

    try {
      setCreating(true);
      await axiosInstance.post("/elections", payload);
      setForm({
        title: "",
        className: loginData?.class || "",
        branch: loginData?.branch || "",
        acadmicYear: loginData?.acadmicYear || "",
        closesAt: "",
        crCandidates: [],
        grCandidates: [],
      });
      await loadElections();
    } catch (err) {
      const message = err.response?.data?.message || "Unable to create election.";
      setError(message);
    } finally {
      setCreating(false);
    }
  };

  const handleCloseElection = async (electionId) => {
    try {
      await axiosInstance.post(`/elections/${electionId}/close`);
      await loadElections();
    } catch (err) {
      const message = err.response?.data?.message || "Unable to close election.";
      setError(message);
    }
  };

  const statusColor = (status) => {
    switch (status) {
      case "OPEN":
        return "bg-green-100 text-green-700";
      case "CLOSED":
        return "bg-gray-200 text-gray-700";
      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  const eligibleElections = useMemo(() => {
    if (!loginData?.class) return elections;
    return elections.filter((election) => election.className === loginData.class);
  }, [elections, loginData?.class]);

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Class elections</h1>
            <p className="text-gray-600 mt-1">
              Vote for representatives or manage active polls.
            </p>
          </div>

          <div className=" w-180 flex   ">
           <button className="px-4  py-2 bg-green-300  rounded-md hover:bg-green-500 ml-auto  font-bold cursor-pointer text-white"  onClick={()=>navigate({to:"/elections-create"})}>CREATE</button>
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
            <h2 className="text-lg font-semibold text-gray-900">Create election</h2>
            <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleCreateElection}>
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
                Closes at
                <input
                  type="datetime-local"
                  value={form.closesAt}
                  onChange={(e) => setForm((prev) => ({ ...prev, closesAt: e.target.value }))}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>

              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 rounded-xl p-4">
                  <p className="text-sm font-semibold text-gray-700">CR Candidates</p>
                  <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                    {students.map((student) => (
                      <label key={student._id} className="flex items-center gap-2 text-sm text-gray-600">
                        <input
                          type="checkbox"
                          checked={form.crCandidates.includes(student._id)}
                          onChange={() => toggleCandidate("crCandidates", student._id)}
                        />
                        {student.name} ({student.idNo})
                      </label>
                    ))}
                  </div>
                </div>
                <div className="border border-gray-200 rounded-xl p-4">
                  <p className="text-sm font-semibold text-gray-700">GR Candidates</p>
                  <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                    {students.map((student) => (
                      <label key={student._id} className="flex items-center gap-2 text-sm text-gray-600">
                        <input
                          type="checkbox"
                          checked={form.grCandidates.includes(student._id)}
                          onChange={() => toggleCandidate("grCandidates", student._id)}
                        />
                        {student.name} ({student.idNo})
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg"
                  disabled={creating}
                >
                  {creating ? "Creating..." : "Create election"}
                </button>
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, crCandidates: [], grCandidates: [] }))}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Clear selection
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="bg-white border border-gray-100 rounded-2xl">
          <header className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-900 font-semibold">
              <Sparkles className="w-5 h-5 text-purple-600" />
              Active elections ({eligibleElections.length})
            </div>
          </header>

          {loading ? (
            <div className="py-16 flex items-center justify-center text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading elections...
            </div>
          ) : eligibleElections.length === 0 ? (
            <div className="py-16 text-center text-gray-500">No elections available.</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {eligibleElections.map((election) => (
                <article key={election._id} className="px-6 py-6 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{election.title}</h3>
                      <p className="text-sm text-gray-500">
                        {election.className} · {election.branch} · {election.acadmicYear}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${statusColor(election.status)}`}>
                        {election.status}
                      </span>
                      {isManager && election.status === "OPEN" && (
                        <button
                          onClick={() => handleCloseElection(election._id)}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                        >
                          Close election
                        </button>
                      )}
                    </div>
                  </div>

                  {election.closesAt && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Clock className="w-4 h-4" />
                      Closes {new Date(election.closesAt).toLocaleString()}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {election.candidates?.map((candidate) => (
                      <div key={candidate._id} className="border border-gray-200 rounded-xl px-4 py-3 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {candidate.student?.name || "Candidate"}
                          </p>
                          <p className="text-xs uppercase text-gray-500">
                            {candidate.position} • Votes {candidate.votes || 0}
                          </p>
                        </div>
                        {election.status === "OPEN" && (
                          <button
                            onClick={() => handleVote(election._id, candidate.student?._id)}
                            disabled={submittingVote === election._id}
                            className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                          >
                            <Vote className="w-4 h-4" />
                            Vote
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Only show results when election is closed and result is declared */}
                  {election.status === "CLOSED" && election.resultDeclared && (
                    <div className={`rounded-xl px-4 py-3 text-sm ${
                      election.isDraw 
                        ? "bg-yellow-50 border border-yellow-200 text-yellow-800"
                        : "bg-green-50 border border-green-100 text-green-700"
                    }`}>
                      {election.isDraw ? (
                        <div>
                          <p className="font-semibold mb-1">Result: Draw</p>
                          <p className="text-xs">Multiple candidates received the same number of votes. No role assignment made.</p>
                        </div>
                      ) : election.winner ? (
                        <div>
                          <p className="font-semibold mb-1">Winner</p>
                          <p className="text-base">
                            {election.winner?.name || "Unknown"} ({election.winner?.idNo || "N/A"})
                          </p>
                          <p className="text-xs mt-1">Role updated to CR</p>
                        </div>
                      ) : election.winners?.length > 0 ? (
                        <div>
                          <p className="font-semibold mb-1">Winners</p>
                          <ul className="list-disc list-inside space-y-1">
                            {election.winners.map((winner) => (
                              <li key={winner.student?._id || winner.position}>
                                {winner.position}: {winner.student?.name || "TBD"}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <p className="text-xs">No votes were cast in this election.</p>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-gray-100 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Live results</h2>
          <LiveResults classNameFilter={loginData?.class} />
        </section>
      </div>
    </div>
  );
};

export default ElectionPage;

