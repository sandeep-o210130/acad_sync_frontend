import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle,
  Clock,
  Save,
  Users,
  XCircle,
} from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { studentContext } from "../../store/AuthStore";

const SUBJECTS = [
  { code: "CS401", name: "Data Structures & Algorithms" },
  { code: "CS402", name: "Database Management Systems" },
  { code: "CS403", name: "Computer Networks" },
  { code: "CS404", name: "Software Engineering" },
  { code: "CS405", name: "Operating Systems" },
];

const AttendancePage = () => {
  const { loginData } = useContext(studentContext);
  const [students, setStudents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedSubject, setSelectedSubject] = useState("");
  const [attendanceMap, setAttendanceMap] = useState({});
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);

  const fetchStudents = useCallback(async () => {
    if (!loginData?.class) {
      setStudents([]);
      setLoadingStudents(false);
      return;
    }

    try {
      setLoadingStudents(true);
      const response = await axiosInstance.get("/student", {
        params: { className: loginData.class },
      });
      setStudents(response.data?.data || []);
    } catch (error) {
      console.error(error);
      setAlert({ type: "error", message: "Unable to fetch students for your class." });
      setStudents([]);
    } finally {
      setLoadingStudents(false);
    }
  }, [loginData?.class]);

  const fetchSessionAttendance = useCallback(async () => {
    if (!selectedSubject || !selectedDate) return;
    try {
      setSessionLoading(true);
      const response = await axiosInstance.get("/attendance/class", {
        params: {
          subject: selectedSubject,
          date: selectedDate,
        },
      });

      const records = response.data?.data || [];
      const map = {};
      records.forEach((record) => {
        if (record.student?._id) {
          map[record.student._id] = record.status;
        }
      });
      setAttendanceMap(map);
    } catch (error) {
      console.error(error);
      setAlert({ type: "error", message: "Unable to load attendance for the selected session." });
      setAttendanceMap({});
    } finally {
      setSessionLoading(false);
    }
  }, [selectedSubject, selectedDate]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  useEffect(() => {
    fetchSessionAttendance();
  }, [fetchSessionAttendance]);

  const handleAttendanceChange = (studentId, status) => {
    setAttendanceMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const stats = useMemo(() => {
    const total = students.length;
    const present = Object.values(attendanceMap).filter((status) => status === "PRESENT").length;
    const absent = Object.values(attendanceMap).filter((status) => status === "ABSENT").length;
    const unmarked = total - present - absent;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, absent, unmarked, percentage };
  }, [students.length, attendanceMap]);

  const saveAttendance = async () => {
    if (!selectedSubject || !selectedDate) {
      setAlert({ type: "error", message: "Please select both subject and date." });
      return;
    }

    if (students.length === 0) {
      setAlert({ type: "error", message: "No students found for your class." });
      return;
    }

    const records = students
      .map((student) => ({
        studentId: student._id,
        status: attendanceMap[student._id],
      }))
      .filter((record) => record.status === "PRESENT" || record.status === "ABSENT");

    if (records.length === 0) {
      setAlert({ type: "error", message: "Please mark attendance before saving." });
      return;
    }

    try {
      setSaving(true);
      const result = await axiosInstance.post("/attendance/record", {
        subject: selectedSubject,
        date: selectedDate,
        records,
      });
      setAlert({ type: "success", message: "Attendance saved successfully." });
      fetchSessionAttendance();
      try {
        const evt = new CustomEvent("attendance:updated", { detail: result.data?.data });
        window.dispatchEvent(evt);
      } catch (_) {}
    } catch (error) {
      console.error(error);
      const message =
        error.response?.data?.message || "Unable to save attendance right now.";
      setAlert({ type: "error", message });
    } finally {
      setSaving(false);
    }
  };

  const currentSubjectMeta = SUBJECTS.find((subject) => subject.code === selectedSubject);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-3xl font-bold">Attendance Management</h1>
              <p className="text-indigo-100">Manage class attendance and summaries</p>
            </div>
            <div className="text-right">
              <p className="font-medium">{loginData?.name}</p>
              <p className="text-indigo-100 text-sm">{loginData?.class}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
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

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                max={new Date().toISOString().split("T")[0]}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select subject</option>
                {SUBJECTS.map((subject) => (
                  <option key={subject.code} value={subject.code}>
                    {subject.code} - {subject.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={saveAttendance}
                disabled={saving || sessionLoading || loadingStudents}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save Attendance"}
              </button>
            </div>
          </div>

          {currentSubjectMeta && (
            <div className="flex items-center gap-3 text-sm text-gray-600 bg-indigo-50 px-4 py-3 rounded-lg">
              <Clock className="w-4 h-4 text-indigo-500" />
              <span>
                Recording attendance for <strong>{currentSubjectMeta.name}</strong> on
                {" "}
                {new Date(selectedDate).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-6 flex items-center gap-3">
            <Users className="w-8 h-8 text-indigo-600" />
            <div>
              <p className="text-sm text-gray-500">Total Students</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
            </div>
          </div>
          <div className="bg-green-50 rounded-xl shadow-sm p-6 flex items-center gap-3">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div>
              <p className="text-sm text-green-700">Present</p>
              <p className="text-2xl font-semibold text-green-700">{stats.present}</p>
            </div>
          </div>
          <div className="bg-red-50 rounded-xl shadow-sm p-6 flex items-center gap-3">
            <XCircle className="w-8 h-8 text-red-600" />
            <div>
              <p className="text-sm text-red-700">Absent</p>
              <p className="text-2xl font-semibold text-red-700">{stats.absent}</p>
            </div>
          </div>
          <div className="bg-indigo-50 rounded-xl shadow-sm p-6 flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-indigo-600" />
            <div>
              <p className="text-sm text-indigo-700">Attendance</p>
              <p className="text-2xl font-semibold text-indigo-700">{stats.percentage}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" /> Student Attendance
            </h3>
            {sessionLoading && (
              <span className="text-xs text-gray-500">Loading session data...</span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Roll No
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loadingStudents ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-4 text-center text-gray-500 text-sm">
                      Loading students...
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-4 text-center text-gray-500 text-sm">
                      No students found for your class.
                    </td>
                  </tr>
                ) : (
                  students.map((student) => {
                    const status = attendanceMap[student._id];
                    return (
                      <tr key={student._id}>
                        <td className="px-6 py-4 text-sm text-gray-900">{student.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{student.idNo}</td>
                        <td className="px-6 py-4 text-sm">
                          <div className="flex justify-center gap-3">
                            <button
                              onClick={() => handleAttendanceChange(student._id, "PRESENT")}
                              className={`px-3 py-2 rounded-lg flex items-center gap-1 transition-colors ${
                                status === "PRESENT"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-100 text-gray-500 hover:bg-green-100 hover:text-green-700"
                              }`}
                            >
                              <CheckCircle className="w-4 h-4" />
                              Present
                            </button>
                            <button
                              onClick={() => handleAttendanceChange(student._id, "ABSENT")}
                              className={`px-3 py-2 rounded-lg flex items-center gap-1 transition-colors ${
                                status === "ABSENT"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-gray-100 text-gray-500 hover:bg-red-100 hover:text-red-700"
                              }`}
                            >
                              <XCircle className="w-4 h-4" />
                              Absent
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendancePage;

