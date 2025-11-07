import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";

const LiveResults = ({ classNameFilter }) => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const response = await axiosInstance.get("/elections", {
          params: { className: classNameFilter, status: "OPEN" },
        });
        if (!mounted) return;
        setRows(response.data?.data || []);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    const id = setInterval(load, 5000); // Poll every 5 seconds for live updates
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [classNameFilter]);

  if (loading) {
    return (
      <div className="py-10 text-gray-500 inline-flex items-center gap-2">
        <Loader2 className="w-5 h-5 animate-spin" /> Loading...
      </div>
    );
  }

  if (rows.length === 0) {
    return <div className="py-6 text-gray-500">No active elections</div>;
  }

  return (
    <div className="space-y-4">
      {rows.map((election) => (
        <div key={election._id} className="border border-gray-200 rounded-xl px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-900">{election.title}</p>
              <p className="text-xs text-gray-500">{election.className} · {election.branch}</p>
            </div>
            <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">Open</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3">
            {election.candidates?.map((c) => (
              <div key={c._id} className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                <span className="text-sm text-gray-700">{c.student?.name} · {c.position}</span>
                <span className="text-sm font-semibold text-gray-900">{c.votes}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default LiveResults;



