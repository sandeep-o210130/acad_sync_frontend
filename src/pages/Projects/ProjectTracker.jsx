import { useContext, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  Target,
  Users,
} from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { studentContext } from "../../store/AuthStore";

const MANAGER_ROLES = new Set(["CR", "FACULTY", "ADMIN"]);

const ProjectTracker = () => {
  const { loginData } = useContext(studentContext);
  const isManager = MANAGER_ROLES.has(loginData?.role);

  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [editValues, setEditValues] = useState({
    status: "ACTIVE",
    description: "",
    totalTasks: 0,
    completedTasks: 0,
  });

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await axiosInstance.get("/groups", {
          params: {
            className: loginData?.class || undefined,
            branch: loginData?.branch || undefined,
            section: loginData?.section || undefined,
          },
        });
        setGroups(response.data?.data || []);
      } catch (err) {
        const message =
          err.response?.data?.message || "Unable to load project groups right now.";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    if (loginData) {
      fetchGroups();
    }
  }, [loginData]);

  const myGroups = useMemo(
    () =>
      groups.filter((group) =>
        group.members?.some((member) => member.student?._id === loginData?._id)
      ),
    [groups, loginData?._id]
  );

  const handleEdit = (group) => {
    setEditing(group._id);
    setEditValues({
      status: group.status || "ACTIVE",
      description: group.description || "",
      totalTasks: group.statistics?.totalTasks ?? 0,
      completedTasks: group.statistics?.completedTasks ?? 0,
    });
  };

  const handleUpdate = async (groupId) => {
    try {
      await axiosInstance.put(`/groups/${groupId}`, {
        status: editValues.status,
        description: editValues.description,
        statistics: {
          totalTasks: Number(editValues.totalTasks) || 0,
          completedTasks: Number(editValues.completedTasks) || 0,
        },
      });
      setGroups((prev) =>
        prev.map((group) =>
          group._id === groupId
            ? {
                ...group,
                status: editValues.status,
                description: editValues.description,
                statistics: {
                  totalTasks: Number(editValues.totalTasks) || 0,
                  completedTasks: Number(editValues.completedTasks) || 0,
                },
              }
            : group
        )
      );
      setEditing(null);
    } catch (err) {
      const message =
        err.response?.data?.message || "Unable to update group right now.";
      setError(message);
    }
  };

  const renderGroupCard = (group) => {
    const leader = group.members?.find((member) => member.role === "LEADER");
    const stats = group.statistics || {};
    const completion = stats.totalTasks
      ? Math.min(100, Math.round((stats.completedTasks / stats.totalTasks) * 100))
      : 0;

    const isEditing = editing === group._id;

    return (
      <div key={group._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="px-6 py-5 border-b border-gray-100 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">{group.name}</h3>
            <p className="text-sm text-gray-500 mt-1">
              {group.subject} · {group.className || ""} {group.section || ""}
            </p>
          </div>
          {isManager && !isEditing && (
            <button
              onClick={() => handleEdit(group)}
              className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              <Edit3 className="w-4 h-4" />
              Edit
            </button>
          )}
        </div>

        <div className="px-6 py-4 space-y-4">
          <div>
            <p className="text-sm text-gray-500 uppercase tracking-wide">Overview</p>
            {isEditing ? (
              <textarea
                value={editValues.description}
                onChange={(e) =>
                  setEditValues((prev) => ({ ...prev, description: e.target.value }))
                }
                rows={3}
                className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="mt-2 text-gray-700 text-sm leading-relaxed">
                {group.description || "No description provided."}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
              <p className="text-xs uppercase text-blue-600 font-semibold tracking-wide">
                Status
              </p>
              {isEditing ? (
                <select
                  value={editValues.status}
                  onChange={(e) =>
                    setEditValues((prev) => ({ ...prev, status: e.target.value }))
                  }
                  className="mt-2 w-full px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              ) : (
                <p className="mt-2 text-blue-700 font-semibold text-lg">
                  {group.status || "ACTIVE"}
                </p>
              )}
            </div>
            <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-3">
              <p className="text-xs uppercase text-green-600 font-semibold tracking-wide">
                Progress
              </p>
              <div className="mt-2 text-green-700 font-semibold text-lg flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                {completion}%
              </div>
              <p className="text-xs text-green-600 mt-1">
                {stats.completedTasks || 0} of {stats.totalTasks || 0} tasks complete
              </p>
            </div>
          </div>

          {isEditing && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="text-sm text-gray-600">
                Total tasks
                <input
                  type="number"
                  min="0"
                  value={editValues.totalTasks}
                  onChange={(e) =>
                    setEditValues((prev) => ({ ...prev, totalTasks: e.target.value }))
                  }
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="text-sm text-gray-600">
                Completed tasks
                <input
                  type="number"
                  min="0"
                  value={editValues.completedTasks}
                  onChange={(e) =>
                    setEditValues((prev) => ({ ...prev, completedTasks: e.target.value }))
                  }
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>
            </div>
          )}

          <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
            <p className="text-xs uppercase text-gray-500 font-semibold tracking-wide mb-2">
              Members
            </p>
            <div className="flex flex-wrap gap-2 text-sm text-gray-600">
              {group.members?.map((member) => (
                <span
                  key={member.student?._id}
                  className={`px-3 py-1 rounded-full border text-xs font-medium ${
                    member.role === "LEADER"
                      ? "border-purple-200 bg-purple-50 text-purple-700"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  {member.student?.name || "Member"}
                  {member.role === "LEADER" ? " • Leader" : ""}
                </span>
              ))}
            </div>
          </div>

          {isEditing && (
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setEditing(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={() => handleUpdate(group._id)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg"
              >
                Save changes
              </button>
            </div>
          )}

          {leader && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Target className="w-4 h-4" />
              <span>Group leader: {leader.student?.name}</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Project tracker</h1>
            <p className="text-gray-600 mt-1">
              Monitor project groups, responsibilities, and overall progress.
            </p>
          </div>
          <div className="bg-white px-4 py-3 rounded-xl shadow-sm border border-gray-100 text-sm">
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

        {loading ? (
          <div className="py-20 flex items-center justify-center text-gray-500">
            <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading project groups...
          </div>
        ) : groups.length === 0 ? (
          <div className="bg-white border border-dashed border-gray-300 rounded-2xl py-20 text-center text-gray-500">
            No project groups available for your class yet.
          </div>
        ) : (
          <div className="space-y-8">
            {myGroups.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Your project assignments ({myGroups.length})
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {myGroups.map(renderGroupCard)}
                </div>
              </section>
            )}

            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">
                All groups ({groups.length})
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {groups.map(renderGroupCard)}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectTracker;

