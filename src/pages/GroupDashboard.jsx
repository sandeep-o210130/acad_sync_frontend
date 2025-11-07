import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  Users,
  BookOpen,
  Plus,
  Grid,
  AlertCircle,
  UserPlus,
  Loader2,
} from "lucide-react";
import axiosInstance from "../api/axiosInstance";
import { studentContext } from "../store/AuthStore";

const GroupDashboard = () => {
  const { loginData } = useContext(studentContext);

  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [alert, setAlert] = useState(null);

  const [filters, setFilters] = useState(() => ({
    className: loginData?.class || "",
    branch: loginData?.branch || "",
    section: loginData?.section || "",
  }));

  const [form, setForm] = useState({
    name: "",
    description: "",
    subject: "",
    acadmicYear: loginData?.acadmicYear || "",
    className: loginData?.class || "",
    branch: loginData?.branch || "",
    section: loginData?.section || "",
    members: [],
  });

  const loadGroups = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/groups", {
        params: {
          className: filters.className || undefined,
          branch: filters.branch || undefined,
          section: filters.section || undefined,
        },
      });
      setGroups(response.data?.data || []);
    } catch (error) {
      console.error(error);
      setAlert({ type: "error", message: "Unable to fetch groups." });
      setGroups([]);
    } finally {
      setLoading(false);
    }
  }, [filters.className, filters.branch, filters.section]);

  const loadStudents = useCallback(async () => {
    try {
      const response = await axiosInstance.get("/student", {
        params: {
          className: filters.className || loginData?.class,
        },
      });
      setStudents(response.data?.data || []);
    } catch (error) {
      console.error(error);
      setStudents([]);
    }
  }, [filters.className, loginData?.class]);

  useEffect(() => {
    loadGroups();
    loadStudents();
  }, [loadGroups, loadStudents]);

  const handleFormChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleMember = (studentId) => {
    setForm((prev) => {
      const exists = prev.members.includes(studentId);
      return {
        ...prev,
        members: exists
          ? prev.members.filter((id) => id !== studentId)
          : [...prev.members, studentId],
      };
    });
  };

  const handleCreateGroup = async (event) => {
    event.preventDefault();
    if (!form.name || !form.subject || form.members.length < 2) {
      setAlert({ type: "error", message: "Provide name, subject and at least two members." });
      return;
    }

    try {
      setCreating(true);
      const payload = {
        name: form.name,
        description: form.description,
        subject: form.subject,
        acadmicYear: form.acadmicYear,
        branch: form.branch,
        section: form.section,
        className: form.className,
        members: form.members.map((studentId, index) => ({
          studentId,
          role: index === 0 ? "LEADER" : "MEMBER",
        })),
      };

      await axiosInstance.post("/groups", payload);
      setAlert({ type: "success", message: "Group created successfully." });
      setForm((prev) => ({
        ...prev,
        name: "",
        description: "",
        subject: "",
        members: [],
      }));
      loadGroups();
    } catch (error) {
      console.error(error);
      const message =
        error.response?.data?.message || "Unable to create group right now.";
      setAlert({ type: "error", message });
    } finally {
      setCreating(false);
    }
  };

  const filteredStudents = useMemo(() => {
    if (!form.className) return students;
    return students.filter((student) => student.class === form.className);
  }, [students, form.className]);

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Project Group Management</h1>
            <p className="text-gray-600">
              Coordinate lab/project teams, monitor membership and keep everyone aligned.
            </p>
          </div>
          <div className="bg-white px-4 py-3 rounded-lg shadow-sm flex items-center gap-3">
            <Users className="w-5 h-5 text-indigo-600" />
            <div>
              <p className="text-xs text-gray-500">Class</p>
              <p className="text-sm font-medium text-gray-900">{loginData?.class || "–"}</p>
            </div>
          </div>
        </div>

        {alert && (
          <div
            className={`rounded-lg px-4 py-3 flex items-center gap-2 text-sm ${
              alert.type === "success"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            <AlertCircle className="w-4 h-4" />
            <span>{alert.message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-white rounded-xl shadow-sm p-6">
            <form className="space-y-4" onSubmit={handleCreateGroup}>
              <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                <Plus className="w-4 h-4 text-indigo-600" />
                Create new group
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Group name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => handleFormChange("name", e.target.value)}
                    placeholder="e.g., Alpha Innovators"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject / Lab</label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => handleFormChange("subject", e.target.value)}
                    placeholder="e.g., Software Engineering Lab"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => handleFormChange("description", e.target.value)}
                    placeholder="Short summary of the project focus"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                    <input
                      type="text"
                      value={form.className}
                      onChange={(e) => handleFormChange("className", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
                    <input
                      type="text"
                      value={form.section}
                      onChange={(e) => handleFormChange("section", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Branch</label>
                    <input
                      type="text"
                      value={form.branch}
                      onChange={(e) => handleFormChange("branch", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Academic year</label>
                    <input
                      type="text"
                      value={form.acadmicYear}
                      onChange={(e) => handleFormChange("acadmicYear", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Select members</label>
                <div className="border border-gray-200 rounded-lg p-3 h-48 overflow-y-auto space-y-2">
                  {filteredStudents.length === 0 ? (
                    <p className="text-sm text-gray-500">No students found for the selected class.</p>
                  ) : (
                    filteredStudents.map((student) => {
                      const selected = form.members.includes(student._id);
                      return (
                        <button
                          type="button"
                          key={student._id}
                          onClick={() => toggleMember(student._id)}
                          className={`w-full text-left px-3 py-2 rounded-lg border flex justify-between items-center text-sm transition-colors ${
                            selected
                              ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                              : "border-gray-200 text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          <span>{student.name}</span>
                          <span className="text-xs text-gray-400">{student.idNo}</span>
                        </button>
                      );
                    })
                  )}
                </div>
                <p className="text-xs text-gray-500">
                  Tip: the first selected student will be marked as the group leader.
                </p>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
              >
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                {creating ? "Creating..." : "Create Group"}
              </button>
            </form>
          </div>

  <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-gray-900 font-semibold">
                  <Grid className="w-5 h-5 text-indigo-600" />
                  Existing groups
                </div>
                <div className="flex gap-3 text-xs text-gray-500">
                  <span>{groups.length} groups</span>
                  <span>·</span>
                  <span>
                    {groups.reduce((acc, group) => acc + (group.members?.length || 0), 0)} members
                  </span>
                </div>
              </div>

              {loading ? (
                <div className="py-10 text-center text-gray-500 text-sm">
                  Loading groups...
                </div>
              ) : groups.length === 0 ? (
                <div className="py-10 text-center text-gray-500 text-sm">
                  No groups created yet. Use the form to create the first one.
                </div>
              ) : (
                <div className="space-y-4">
                  {groups.map((group) => (
                    <div key={group._id} className="border border-gray-200 rounded-lg p-5">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="space-y-1">
                          <h3 className="text-lg font-semibold text-gray-900">{group.name}</h3>
                          <p className="text-sm text-gray-500">{group.subject}</p>
                          {group.description && (
                            <p className="text-sm text-gray-600 max-w-2xl">{group.description}</p>
                          )}
                        </div>
                        <div className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold self-start">
                          {group.status || "ACTIVE"}
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
                        {group.members?.map((member) => (
                          <div
                            key={member.student?._id}
                            className={`border rounded-lg px-3 py-2 flex items-center justify-between ${
                              member.role === "LEADER"
                                ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                                : "border-gray-200"
                            }`}
                          >
                            <span>{member.student?.name || "Member"}</span>
                            <span className="text-xs text-gray-500 uppercase">{member.role}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center gap-2 text-gray-900 font-semibold">
                <BookOpen className="w-5 h-5 text-indigo-600" /> Filters
              </div>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Class"
                  value={filters.className}
                  onChange={(e) => setFilters((prev) => ({ ...prev, className: e.target.value }))}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Branch"
                  value={filters.branch}
                  onChange={(e) => setFilters((prev) => ({ ...prev, branch: e.target.value }))}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Section"
                  value={filters.section}
                  onChange={(e) => setFilters((prev) => ({ ...prev, section: e.target.value }))}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  onClick={loadGroups}
                  className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800"
                >
                  Apply filters
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupDashboard;
