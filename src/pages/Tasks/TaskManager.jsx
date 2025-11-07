import { useContext, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  ClipboardList,
  Edit3,
  Loader2,
  Trash2,
} from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { studentContext } from "../../store/AuthStore";

const MANAGE_TASK_ROLES = new Set(["FACULTY", "ADMIN"]);

const emptyTask = {
  title: "",
  description: "",
  branch: "",
  subject: "",
  semister: "",
  dueDate: "",
  references: [{ name: "", url: "" }],
};

const TaskManager = () => {
  const { loginData } = useContext(studentContext);
  const canManage = MANAGE_TASK_ROLES.has(loginData?.role);

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyTask);
  const [editing, setEditing] = useState(null);
  const [filters, setFilters] = useState({
    branch: loginData?.branch || "",
    subject: "",
    semister: "",
  });

  useEffect(() => {
    const loadTasks = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await axiosInstance.get("/tasks", {
          params: {
            branch: filters.branch || undefined,
            subject: filters.subject || undefined,
            semister: filters.semister || undefined,
          },
        });
        setTasks(response.data?.data || []);
      } catch (err) {
        const message = err.response?.data?.message || "Unable to load tasks.";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
  }, [filters.branch, filters.subject, filters.semister]);

  const resetForm = () => {
    setForm(emptyTask);
    setEditing(null);
  };

  const updateFormField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateReference = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      references: prev.references.map((ref, idx) =>
        idx === index ? { ...ref, [field]: value } : ref
      ),
    }));
  };

  const addReferenceField = () => {
    setForm((prev) => ({
      ...prev,
      references: [...prev.references, { name: "", url: "" }],
    }));
  };

  const removeReferenceField = (index) => {
    setForm((prev) => ({
      ...prev,
      references: prev.references.filter((_, idx) => idx !== index),
    }));
  };

  const validateForm = () => {
    if (!form.title.trim() || !form.description.trim()) {
      setError("Title and description are required.");
      return false;
    }
    if (!form.branch.trim() || !form.subject.trim() || !form.semister.trim()) {
      setError("Branch, subject and semester are required.");
      return false;
    }
    setError("");
    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    const payload = {
      title: form.title,
      description: form.description,
      branch: form.branch,
      subject: form.subject,
      semister: form.semister,
      dueDate: form.dueDate || undefined,
      references: (form.references || []).filter((ref) => ref.name && ref.url),
    };

    try {
      if (editing) {
        const response = await axiosInstance.put(`/tasks/${editing}`, payload);
        setTasks((prev) =>
          prev.map((task) => (task._id === editing ? response.data?.data : task))
        );
      } else {
        const response = await axiosInstance.post("/tasks", payload);
        setTasks((prev) => [response.data?.data, ...prev]);
      }
      resetForm();
    } catch (err) {
      const message = err.response?.data?.message || "Unable to save task.";
      setError(message);
    }
  };

  const handleEdit = (task) => {
    setEditing(task._id);
    setForm({
      title: task.title,
      description: task.description,
      branch: task.branch,
      subject: task.subject,
      semister: task.semister,
      dueDate: task.dueDate ? task.dueDate.substring(0, 10) : "",
      references:
        task.references?.length > 0
          ? task.references.map((ref) => ({ name: ref.name, url: ref.url }))
          : [{ name: "", url: "" }],
    });
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await axiosInstance.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((task) => task._id !== taskId));
    } catch (err) {
      const message = err.response?.data?.message || "Unable to delete task.";
      setError(message);
    }
  };

  const filteredForStudent = useMemo(() => {
    if (canManage) return tasks;
    return tasks.filter((task) => {
      const branchMatch = !loginData?.branch || task.branch === loginData.branch;
      return branchMatch;
    });
  }, [tasks, loginData?.branch, canManage]);

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Task manager</h1>
            <p className="text-gray-600 mt-1">
              Access lab assignments, reference links, and due dates.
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

        <section className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <label className="text-gray-500">
              Branch
              <input
                type="text"
                value={filters.branch}
                onChange={(e) => setFilters((prev) => ({ ...prev, branch: e.target.value }))}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </label>
            <label className="text-gray-500">
              Subject
              <input
                type="text"
                value={filters.subject}
                onChange={(e) => setFilters((prev) => ({ ...prev, subject: e.target.value }))}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </label>
            <label className="text-gray-500">
              Semester
              <input
                type="text"
                value={filters.semister}
                onChange={(e) => setFilters((prev) => ({ ...prev, semister: e.target.value }))}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </label>
          </div>
        </section>

        {canManage && (
          <section className="bg-white border border-gray-100 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {editing ? "Edit task" : "Create a new task"}
            </h2>
            <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleSubmit}>
              <label className="text-sm text-gray-600">
                Title
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => updateFormField("title", e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="text-sm text-gray-600">
                Branch
                <input
                  type="text"
                  value={form.branch}
                  onChange={(e) => updateFormField("branch", e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="text-sm text-gray-600">
                Subject
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => updateFormField("subject", e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="text-sm text-gray-600">
                Semester
                <input
                  type="text"
                  value={form.semister}
                  onChange={(e) => updateFormField("semister", e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="text-sm text-gray-600">
                Due date
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => updateFormField("dueDate", e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="text-sm text-gray-600 md:col-span-2">
                Description
                <textarea
                  value={form.description}
                  onChange={(e) => updateFormField("description", e.target.value)}
                  rows={3}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </label>

              <div className="md:col-span-2 space-y-3">
                <p className="text-sm text-gray-600 font-semibold">References</p>
                {form.references.map((reference, index) => (
                  <div key={index} className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={reference.name}
                      onChange={(e) => updateReference(index, "name", e.target.value)}
                      placeholder="Resource name"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="url"
                      value={reference.url}
                      onChange={(e) => updateReference(index, "url", e.target.value)}
                      placeholder="https://..."
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    {form.references.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeReferenceField(index)}
                        className="px-3 py-2 text-sm text-red-600 hover:text-red-700"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addReferenceField}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  + Add another reference
                </button>
              </div>

              <div className="md:col-span-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg"
                >
                  {editing ? "Update task" : "Create task"}
                </button>
                {editing && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Cancel edit
                  </button>
                )}
              </div>
            </form>
          </section>
        )}

        <section className="bg-white border border-gray-100 rounded-2xl">
          <header className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-900 font-semibold">
              <ClipboardList className="w-5 h-5 text-blue-600" />
              Published tasks ({filteredForStudent.length})
            </div>
          </header>

          {loading ? (
            <div className="py-16 flex items-center justify-center text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading tasks...
            </div>
          ) : filteredForStudent.length === 0 ? (
            <div className="py-16 text-center text-gray-500">No tasks to show.</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredForStudent.map((task) => (
                <article key={task._id} className="px-6 py-5 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                      <p className="text-sm text-gray-500">
                        {task.branch} · {task.subject} · {task.semister}
                      </p>
                    </div>
                    {canManage && (
                      <div className="flex items-center gap-2 text-sm">
                        <button
                          onClick={() => handleEdit(task)}
                          className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
                        >
                          <Edit3 className="w-4 h-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(task._id)}
                          className="flex items-center gap-1 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>

                  <p className="text-sm text-gray-700 leading-relaxed">{task.description}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                    {task.dueDate && (
                      <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-full">
                        <Calendar className="w-3 h-3" />
                        Due {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                    {task.createdBy?.name && (
                      <span>Published by {task.createdBy.name}</span>
                    )}
                  </div>

                  {task.references?.length > 0 && (
                    <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm">
                      <p className="font-semibold text-gray-700">References</p>
                      <ul className="mt-2 space-y-1 list-disc list-inside text-blue-600">
                        {task.references.map((ref, idx) => (
                          <li key={idx}>
                            <a
                              href={ref.url}
                              target="_blank"
                              rel="noreferrer"
                              className="hover:underline"
                            >
                              {ref.name}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default TaskManager;

