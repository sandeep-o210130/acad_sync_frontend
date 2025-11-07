import React, { useContext, useEffect, useMemo, useState } from "react";
import {
  User,
  Mail,
  Phone,
  Calendar,
  GraduationCap,
  Users,
  AlertCircle,
  TrendingUp,
  CheckCircle,
  XCircle,
  BookOpen,
  Target,
  FlaskConical,
  BarChart3,
  Camera,
} from "lucide-react";
import axiosInstance from "../api/axiosInstance";
import { studentContext } from "../store/AuthStore";

const defaultAvatar =
  "https://cdn.pixabay.com/photo/2024/10/01/06/53/boy-9087310_1280.png";

const StudentProfilePage = () => {
  const { loginData, setLoginData } = useContext(studentContext);

  const [profile, setProfile] = useState(loginData || null);
  const [attendanceSummary, setAttendanceSummary] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [groups, setGroups] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [profileRes, summaryRes, recordsRes] = await Promise.all([
          profile ? Promise.resolve({ data: { data: profile } }) : axiosInstance.get("/student/profile"),
          axiosInstance.get("/attendance/summary"),
          axiosInstance.get("/attendance/me"),
        ]);

        const profileData = profileRes.data?.data || null;
        if (profileData) {
          setProfile(profileData);
          setLoginData(profileData);
        }

        setAttendanceSummary(summaryRes.data?.data || []);
        setAttendanceRecords(recordsRes.data?.data || []);

        const groupParams = {};
        if (profileData?.class) groupParams.className = profileData.class;
        if (profileData?.branch) groupParams.branch = profileData.branch;
        if (profileData?.section) groupParams.section = profileData.section;

        const groupsRes = await axiosInstance.get("/groups", { params: groupParams });
        const allGroups = groupsRes.data?.data || [];
        const myGroups = allGroups.filter((group) =>
          group.members?.some((member) => member.student?._id === profileData?._id)
        );
        setGroups(myGroups);
      } catch (err) {
        console.error(err);
        setError("We couldn't load your dashboard data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
    const handler = () => fetchDashboard();
    window.addEventListener("attendance:updated", handler);
    return () => window.removeEventListener("attendance:updated", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const attendanceStats = useMemo(() => {
    if (!attendanceSummary.length) {
      return {
        totalSubjects: 0,
        attended: 0,
        total: 0,
        average: 0,
        subjects: [],
      };
    }

    const totalSubjects = attendanceSummary.length;
    const attended = attendanceSummary.reduce((acc, entry) => acc + entry.present, 0);
    const total = attendanceSummary.reduce((acc, entry) => acc + entry.total, 0);
    const average = total === 0 ? 0 : Math.round((attended / total) * 100);

    return {
      totalSubjects,
      attended,
      total,
      average,
      subjects: attendanceSummary,
    };
  }, [attendanceSummary]);

  const groupStats = useMemo(() => {
    if (!groups.length) {
      return {
        totalGroups: 0,
        members: 0,
      };
    }

    const members = groups.reduce(
      (acc, group) => acc + (group.members?.length || 0),
      0
    );

    return {
      totalGroups: groups.length,
      members,
    };
  }, [groups]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-6 rounded-lg shadow-sm flex items-center space-x-3">
          <AlertCircle className="w-6 h-6 text-blue-600 animate-spin" />
          <span className="text-gray-700 font-medium">
            Loading your dashboard...
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-6 rounded-lg shadow-sm text-center max-w-md">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Something went wrong</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  const profileCard = (
    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl shadow-lg overflow-hidden">
      <div className="p-6 sm:p-8 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                <User className="w-12 h-12" />
              )}
            </div>
            <button className="absolute bottom-0 right-0 bg-white text-blue-600 p-2 rounded-full shadow-lg hover:bg-gray-100 transition-colors">
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <div>
            <h1 className="text-3xl font-bold">{profile.name}</h1>
            <p className="text-blue-100 text-sm mt-1">Roll No: {profile.idNo}</p>
            <div className="flex flex-wrap gap-2 text-xs text-blue-100 mt-2">
              {profile.class && (
                <span className="flex items-center space-x-1">
                  <GraduationCap className="w-4 h-4" />
                  <span>{profile.class}</span>
                </span>
              )}
              {profile.role && (
                <span className="flex items-center space-x-1 bg-white/20 px-2 py-1 rounded-full uppercase tracking-wide">
                  <span>{profile.role}</span>
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="bg-white/10 rounded-lg p-3">
            <div className="text-2xl font-bold">{attendanceStats.average}%</div>
            <div className="text-blue-100 text-xs">Attendance</div>
          </div>
          <div className="bg-white/10 rounded-lg p-3">
            <div className="text-2xl font-bold">{groupStats.totalGroups}</div>
            <div className="text-blue-100 text-xs">Groups</div>
          </div>
        </div>
      </div>
    </div>
  );

  const overviewContent = (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <span>Attendance Overview</span>
          </h3>
          {attendanceStats.totalSubjects === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <AlertCircle className="w-10 h-10 mx-auto mb-3 text-gray-300" />
              <p>No attendance has been recorded yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">{attendanceStats.average}%</div>
                  <div className="text-xs text-blue-700">Average</div>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">{attendanceStats.attended}</div>
                  <div className="text-xs text-green-700">Classes Attended</div>
                </div>
                <div className="bg-amber-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-amber-600">{attendanceStats.total - attendanceStats.attended}</div>
                  <div className="text-xs text-amber-700">Classes Missed</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-purple-600">{attendanceStats.totalSubjects}</div>
                  <div className="text-xs text-purple-700">Subjects</div>
                </div>
              </div>

              <div className="space-y-3">
                {attendanceStats.subjects.map((subject) => (
                  <div
                    key={subject.subject}
                    className="border border-gray-200 rounded-lg p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
                  >
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                        {subject.subject}
                      </h4>
                      <p className="text-xs text-gray-500">{subject.present}/{subject.total} classes attended</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`text-lg font-semibold ${subject.percentage >= 75 ? "text-green-600" : "text-red-600"}`}>
                        {subject.percentage}%
                      </div>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${subject.percentage >= 75 ? "bg-green-500" : "bg-red-500"}`}
                          style={{ width: `${subject.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <span>Recent Attendance Sessions</span>
          </h3>
          {attendanceRecords.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <Calendar className="w-10 h-10 mx-auto mb-3 text-gray-300" />
              <p>No session data available yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {attendanceRecords.slice(0, 8).map((session) => (
                <div
                  key={session._id}
                  className="border border-gray-200 rounded-lg p-3 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">{session.subject}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(session.date).toLocaleDateString()} · Recorded by {session.recordedBy?.name || "Unknown"}
                    </p>
                  </div>
                  <div
                    className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${
                      session.status === "PRESENT"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {session.status === "PRESENT" ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    <span>{session.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Users className="w-5 h-5 text-blue-600" />
            <span>Group Memberships</span>
          </h3>
          {groupStats.totalGroups === 0 ? (
            <div className="text-center py-6 text-gray-500">
              <Users className="w-10 h-10 mx-auto mb-3 text-gray-300" />
              <p>You are not part of any project groups yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {groups.map((group) => {
                const me = group.members?.find((member) => member.student?._id === profile._id);
                return (
                  <div key={group._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900">{group.name}</h4>
                        <p className="text-xs text-gray-500">{group.subject}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        me?.role === "LEADER"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-blue-100 text-blue-700"
                      }`}>
                        {me?.role === "LEADER" ? "Leader" : "Member"}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-600">
                      {group.members?.map((member) => (
                        <span key={member.student?._id} className="bg-gray-100 px-2 py-1 rounded-full">
                          {member.student?.name || "Member"}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <User className="w-5 h-5 text-blue-600" />
            <span>Contact Information</span>
          </h3>
          <div className="space-y-3 text-sm text-gray-700">
            <div className="flex items-center space-x-3">
              <Mail className="w-4 h-4 text-blue-500" />
              <span>{profile.email}</span>
            </div>
            {profile.phone && (
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-blue-500" />
                <span>{profile.phone}</span>
              </div>
            )}
            {profile.acadmicYear && (
              <div className="flex items-center space-x-3">
                <Calendar className="w-4 h-4 text-blue-500" />
                <span>Academic Year: {profile.acadmicYear}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {profileCard}

        <div className="bg-white rounded-xl shadow-sm p-4 flex space-x-6 border border-gray-100">
          {[
            { id: "overview", label: "Overview", icon: TrendingUp },
            { id: "attendance", label: "Attendance", icon: Calendar },
            { id: "groups", label: "Groups", icon: Users },
            { id: "profile", label: "Profile", icon: User },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-500 hover:text-blue-600"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {activeTab === "overview" && overviewContent}

        {activeTab === "attendance" && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              <span>Attendance Details</span>
            </h3>
            {attendanceRecords.length === 0 ? (
              <div className="text-center py-10 text-gray-500">
                <AlertCircle className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                <p>No attendance records available yet.</p>
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recorded By</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {attendanceRecords.map((record) => (
                    <tr key={record._id}>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {new Date(record.date).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{record.subject}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {record.recordedBy?.name || "Unknown"}
                      </td>
                      <td className="px-4 py-3 text-sm text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-1.5 rounded-full text-xs font-semibold ${
                            record.status === "PRESENT"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === "groups" && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Users className="w-5 h-5 text-blue-600" />
              <span>Project Groups</span>
            </h3>
            {groups.length === 0 ? (
              <div className="text-center py-10 text-gray-500">
                <FlaskConical className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                <p>You are not currently assigned to any groups.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {groups.map((group) => (
                  <div key={group._id} className="border border-gray-200 rounded-lg p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900">{group.name}</h4>
                        <p className="text-xs text-gray-500">{group.subject}</p>
                      </div>
                      <Target className="w-5 h-5 text-purple-500" />
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-gray-600">
                      {group.members?.map((member) => (
                        <span key={member.student?._id} className="bg-gray-100 px-2 py-1 rounded-full">
                          {member.student?.name || "Member"}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "profile" && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <User className="w-5 h-5 text-blue-600" />
              <span>Profile Details</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
              <div>
                <p className="text-xs text-gray-500 uppercase">Full Name</p>
                <p className="font-medium">{profile.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Roll Number</p>
                <p className="font-medium">{profile.idNo}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Email</p>
                <p className="font-medium">{profile.email}</p>
              </div>
              {profile.phone && (
                <div>
                  <p className="text-xs text-gray-500 uppercase">Phone</p>
                  <p className="font-medium">{profile.phone}</p>
                </div>
              )}
              {profile.class && (
                <div>
                  <p className="text-xs text-gray-500 uppercase">Class</p>
                  <p className="font-medium">{profile.class}</p>
                </div>
              )}
              {profile.branch && (
                <div>
                  <p className="text-xs text-gray-500 uppercase">Branch</p>
                  <p className="font-medium">{profile.branch}</p>
                </div>
              )}
              {profile.section && (
                <div>
                  <p className="text-xs text-gray-500 uppercase">Section</p>
                  <p className="font-medium">{profile.section}</p>
                </div>
              )}
              {profile.acadmicYear && (
                <div>
                  <p className="text-xs text-gray-500 uppercase">Academic Year</p>
                  <p className="font-medium">{profile.acadmicYear}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentProfilePage;
