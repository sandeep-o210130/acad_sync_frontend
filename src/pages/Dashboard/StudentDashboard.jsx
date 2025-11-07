import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  CalendarCheck,
  ClipboardList,
  GraduationCap,
  Inbox,
  Sparkles,
  Users,
} from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { studentContext } from "../../store/AuthStore";

const cards = [
  {
    title: "Attendance",
    description: "View attendance stats or mark the class (CR/Faculty)",
    to: "/attendance",
    icon: <CalendarCheck className="w-7 h-7" />,
    gradient: "from-blue-500 to-indigo-500",
  },
  {
    title: "Lost & Found",
    description: "Report lost items or claim what belongs to you",
    to: "/lost-found",
    icon: <Inbox className="w-7 h-7" />,
    gradient: "from-amber-500 to-pink-500",
  },
  {
    title: "Projects",
    description: "Track project groups, roles, and progress",
    to: "/projects",
    icon: <Users className="w-7 h-7" />,
    gradient: "from-green-500 to-emerald-500",
  },
  // {
  //   title: "Tasks",
  //   description: "Access lab tasks, briefs, and reference material",
  //   to: "/tasks",
  //   icon: <ClipboardList className="w-7 h-7" />,
  //   gradient: "from-violet-500 to-fuchsia-500",
  // },
  {
    title: "Elections",
    description: "Vote for class representatives or manage polls",
    to: "/elections",
    icon: <Sparkles className="w-7 h-7" />,
    gradient: "from-cyan-500 to-blue-500",
  },
  {
    title: "Quizzes",
    description: "Attempt quizzes or publish assessments",
    to: "/quiz",
    icon: <GraduationCap className="w-7 h-7" />,
    gradient: "from-rose-500 to-orange-500",
  },
];

const StudentDashboard = () => {
  const { loginData } = useContext(studentContext);
  const [attendance, setAttendance] = useState({ percentage: 0, total: 0 });
  const [groups, setGroups] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSnapshots = async () => {
      try {
        setLoading(true);
        const [summaryRes, groupsRes] = await Promise.all([
          axiosInstance.get(`/attendance/summary/${loginData?._id}`),
          axiosInstance.get("/groups", {
            params: {
              className: loginData?.class || undefined,
              branch: loginData?.branch || undefined,
              section: loginData?.section || undefined,
            },
          }),
        ]);

    

        const summary = summaryRes.data?.data || [];
        const present = summary.reduce((acc, item) => acc + (item.present || 0), 0);
        const total = summary.reduce((acc, item) => acc + (item.total || 0), 0);
        const percentage = total ? Math.round((present / total) * 100) : 0;
        setAttendance({ percentage, total });

        const allGroups = groupsRes.data?.data || [];
        const myGroups = allGroups.filter((group) =>
          group.members?.some((member) => member.student?._id === loginData?._id)
        );
        setGroups(myGroups.length);
      } catch (error) {
        setAttendance({ percentage: 0, total: 0 });
        setGroups(0);
      } finally {
        setLoading(false);
      }
    };

    if (loginData) {
      fetchSnapshots();
    }
  }, [loginData]);

  const greeting = useMemo(() => {
    if (!loginData?.name) return "Hello";
    const first = loginData.name.split(" ")[0];
    const hour = new Date().getHours();
    if (hour < 12) return `Good morning, ${first}`;
    if (hour < 17) return `Good afternoon, ${first}`;
    return `Good evening, ${first}`;
  }, [loginData]);


  useEffect(() => {   
    console.log(loginData)
  }, [loginData]);

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-8 py-10 text-white">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <p className="text-indigo-100 uppercase tracking-wide text-xs">
                  Welcome to AcadSync Portal
                </p>
                <h1 className="text-4xl font-bold mt-2">{greeting}</h1>
                <p className="text-indigo-100 mt-3 max-w-2xl">
                  Access everything you need – attendance analytics, lab tasks, project progress, quizzes, elections, and the lost & found board, all in one place.
                </p>
              </div>
              <div className="bg-white/10 rounded-2xl px-7 py-6 text-sm backdrop-blur">
                <p className="uppercase text-indigo-100 tracking-wider text-xs mb-2">
                  Your profile
                </p>
                <div className="space-y-2">
                  <div>
                    <span className="text-indigo-50/80">Role</span>
                    <p className="text-white font-semibold">{loginData?.role || 'Student'}</p>
                  </div>
                  <div>
                    <span className="text-indigo-50/80">Class</span>
                    <p className="text-white font-semibold">{loginData?.class || '—'}</p>
                  </div>
                  {loginData?.branch && (
                    <div>
                      <span className="text-indigo-50/80">Branch</span>
                      <p className="text-white font-semibold">{loginData.branch}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-8 py-6 bg-white">
            <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
              <p className="text-xs uppercase text-blue-600 font-semibold tracking-wide">Attendance</p>
              <p className="text-3xl font-bold text-blue-700 mt-2">
                {loading ? '—' : `${attendance.percentage}%`}
              </p>
              <p className="text-sm text-blue-600/70 mt-1">Across {attendance.total} sessions recorded</p>
            </div>
            <div className="bg-green-50 rounded-2xl p-5 border border-green-100">
              <p className="text-xs uppercase text-green-600 font-semibold tracking-wide">Project groups</p>
              <p className="text-3xl font-bold text-green-700 mt-2">{loading ? '—' : groups}</p>
              <p className="text-sm text-green-600/70 mt-1">Active collaborations</p>
            </div>
            <div className="bg-purple-50 rounded-2xl p-5 border border-purple-100">
              <p className="text-xs uppercase text-purple-600 font-semibold tracking-wide">Portal role</p>
              <p className="text-3xl font-bold text-purple-700 mt-2">{loginData?.role || 'Student'}</p>
              <p className="text-sm text-purple-600/70 mt-1">Access tailored features</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {cards.map((card) => (
            <Link
              key={card.to}
              to={card.to}
              className="group"
            >
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-2xl transition-all duration-300 h-full">
                <div className={`bg-gradient-to-br ${card.gradient} text-white px-5 py-4 rounded-t-2xl flex items-center gap-3`}
                >
                  <div className="bg-white/20 p-2 rounded-xl">
                    {card.icon}
                  </div>
                  <h3 className="text-lg font-semibold">{card.title}</h3>
                </div>
                <div className="px-5 py-4 text-sm text-gray-600">
                  <p>{card.description}</p>
                  <p className="mt-3 text-blue-600 font-semibold group-hover:underline">
                    Open module →
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;

