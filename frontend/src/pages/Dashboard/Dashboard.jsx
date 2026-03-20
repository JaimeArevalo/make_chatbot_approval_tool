import { useState, useEffect } from "react";
import { BarChart3, TrendingUp, Clock, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { API_BASE_URL } from "../../utils/constants";
import MongoDBDashboard from "../../components/MongoDBDashboard"; 
import DashboardCharts from "./Dashboard_charts";

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      const token = localStorage.getItem("token");
      try {
        const res = await fetch(`${API_BASE_URL}/approval/summary`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) throw new Error("Error fetching data");
        const data = await res.json();
        setSummary(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white/70 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-lg shadow-purple-500/5">
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center space-y-4">
              <div className="w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
              <p className="text-slate-600 font-light">Loading...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="space-y-6">
        <div className="bg-white/70 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-lg shadow-purple-500/5">
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center space-y-4">
              <AlertTriangle className="w-12 h-12 text-amber-500" />
              <p className="text-slate-600 font-light">No hay datos disponibles.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const total = summary.total || 1;
  const pendingPercent = ((summary.pending / total) * 100).toFixed(1);
  const approvedPercent = ((summary.approved / total) * 100).toFixed(1);
  const rejectedPercent = ((summary.rejected / total) * 100).toFixed(1);

  const stats = [
    {
      title: "Questions",
      value: summary.total,
      icon: BarChart3,
      color: "from-slate-600 to-slate-800",
      bgColor: "from-slate-100 to-slate-50",
      description: "Total number of questions in the system"
    },
    {
      title: "Approved",
      value: summary.approved,
      percent: approvedPercent,
      icon: CheckCircle,
      color: "from-green-600 to-emerald-700",
      bgColor: "from-green-50 to-emerald-50",
      description: "Approved responses"
    },
    {
      title: "Pending",
      value: summary.pending,
      percent: pendingPercent,
      icon: Clock,
      color: "from-amber-600 to-orange-700",
      bgColor: "from-amber-50 to-orange-50",
      description: "Pending responses"
    },
    {
      title: "Rejected",
      value: summary.rejected,
      percent: rejectedPercent,
      icon: XCircle,
      color: "from-red-600 to-rose-700",
      bgColor: "from-red-50 to-rose-50",
      description: "Rejected responses"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white/70 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-lg shadow-purple-500/5">
       
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className={`
                  relative overflow-hidden bg-gradient-to-br ${stat.bgColor} 
                  backdrop-blur-sm rounded-2xl p-6 border border-white/20 
                  hover:shadow-lg hover:scale-105 transition-all duration-300 group
                `}
              >
             
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-white/30 to-transparent rounded-full -translate-y-10 translate-x-10 group-hover:scale-110 transition-transform duration-500"></div>
                
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    {stat.percent && (
                      <span className="text-xs font-medium text-slate-500 bg-white/60 px-2 py-1 rounded-full">
                        {stat.percent}%
                      </span>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium text-slate-600">{stat.title}</h3>
                    <div className="flex items-end space-x-2">
                      <span className="text-3xl font-light text-slate-900">{stat.value}</span>
                    </div>
                    <p className="text-xs text-slate-500">{stat.description}</p>
                  </div>

                  {/* Progress bar para los porcentajes */}
                  {stat.percent && (
                    <div className="mt-4">
                      <div className="w-full bg-white/60 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full bg-gradient-to-r ${stat.color} rounded-full transition-all duration-1000 ease-out`}
                          style={{ width: `${Math.min(parseFloat(stat.percent), 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <DashboardCharts/>
    </div>
  );
};

export default Dashboard;