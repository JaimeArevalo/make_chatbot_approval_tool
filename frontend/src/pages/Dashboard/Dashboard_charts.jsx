import React, { useState, useEffect } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { API_BASE_URL } from "../../utils/constants";

const DashboardCharts = () => {
    const [dashboardData, setDashboardData] = useState({
        summary: {
            total: 0,
            approved: 0,
            pending: 0,
            rejected: 0,
            approved_percentage: 0,
            pending_percentage: 0,
            rejected_percentage: 0
        },
        statusTrends: [],
        topQuestions: [],
        usageOverTime: [],
        topSources: []
    });

    const [loading, setLoading] = useState(true);

    const COLORS = {
        approved: '#10B981',
        pending: '#F59E0B',
        rejected: '#EF4444',
        primary: '#8B5CF6',
        secondary: '#06B6D4'
    };

    const StatCard = ({ title, value, subtitle, icon: Icon, color, percentage }) => (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${color}`}>
                        <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">{title}</p>
                        <p className="text-2xl font-bold text-gray-900">{value}</p>
                        <p className="text-xs text-gray-500">{subtitle}</p>
                    </div>
                </div>
                {percentage && (
                    <div className="text-right">
                        <span className="text-sm font-medium text-gray-600">{percentage}</span>
                    </div>
                )}
            </div>
        </div>
    );

    const ChartCard = ({ title, subtitle, children }) => (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                <p className="text-sm text-gray-600">{subtitle}</p>
            </div>
            {children}
        </div>
    );

    useEffect(() => {
        const fetchDashboardData = async () => {
            const token = localStorage.getItem("token");

            try {
                const headers = {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                };

                const [trendsRes, questionsRes, usageRes, sourcesRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/dashboard/status-trends`, headers),
                    fetch(`${API_BASE_URL}/dashboard/top-questions`, headers),
                    fetch(`${API_BASE_URL}/dashboard/usage-trends`, headers),
                    fetch(`${API_BASE_URL}/dashboard/top-sources`, headers),
                ]);

                const [statusTrends, topQuestions, usageOverTime, topSources] = await Promise.all([

                    trendsRes.json(),
                    questionsRes.json(),
                    usageRes.json(),
                    sourcesRes.json()
                ]);

                setDashboardData({
                    statusTrends,
                    topQuestions,
                    usageOverTime,
                    topSources
                });
            } catch (error) {
                console.error("Error fetching dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) return <div className="p-6 text-center text-gray-600">Loading dashboard...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Status Trends */}
                    <ChartCard
                        title="Daily Questions Status"
                    >
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={dashboardData.statusTrends}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="date"
                                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                />
                                <YAxis />
                                <Tooltip
                                    labelFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                                />
                                <Bar dataKey="approved" stackId="a" fill={COLORS.approved} name="Approved" />
                                <Bar dataKey="pending" stackId="a" fill={COLORS.pending} name="Pending" />
                                <Bar dataKey="rejected" stackId="a" fill={COLORS.rejected} name="Rejected" />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>

                    {/* Top Sources */}
                    <ChartCard
                        title="Sources by Usage"
                    >
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={dashboardData.topSources}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={120}
                                    paddingAngle={5}
                                    dataKey="count"
                                >
                                    {dashboardData.topSources.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={index === 0 ? COLORS.primary : COLORS.secondary}
                                        />
                                    ))}
                                </Pie>
                                 <Tooltip
        content={({ active, payload }) => {
          if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
              <div className="bg-white border border-gray-200 rounded-md px-3 py-2 shadow-md">
                <p className="text-sm font-semibold text-gray-800">{data.source}</p>
                <p className="text-xs text-gray-500">Usage: {data.count}</p>
              </div>
            );
          }
          return null;
        }}
      />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="mt-4 flex justify-center space-x-6">
                            {dashboardData.topSources.map((source, index) => (
                                <div key={source.source} className="flex items-center space-x-2">
                                    <div className="w-3 h-3 rounded-full"
                                        style={{ backgroundColor: index === 0 ? COLORS.primary : COLORS.secondary }} />
                                    <span className="text-sm text-gray-600">{source.source}</span>
                                    <span className="text-sm font-medium text-gray-900">{source.percentage}%</span>
                                </div>
                            ))}
                        </div>
                    </ChartCard>

                    {/* Usage Over Time */}
                    <ChartCard
                        title="Question Usage Over Time"
                    >
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={dashboardData.usageOverTime}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                    dataKey="date"
                                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                />
                                <YAxis />
                                <Tooltip
                                    labelFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="usage"
                                    stroke={COLORS.primary}
                                    strokeWidth={3}
                                    dot={{ fill: COLORS.primary, strokeWidth: 2, r: 4 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </ChartCard>

                    {/* Top Questions */}
                    <ChartCard
                        title="Top 5 Questions by usage"
                    >
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4 text-sm font-medium text-gray-600 border-b pb-2">
                                <span>Question</span>
                                <span className="text-right">Usage Count</span>
                            </div>
                            {dashboardData.topQuestions.map((item, index) => (
                                <div key={index} className="grid grid-cols-2 gap-4 py-2 border-b border-gray-100 last:border-b-0">
                                    <div className="text-sm text-gray-900 truncate" title={item.question}>
                                        {item.question}
                                    </div>
                                    <div className="text-right">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                            {item.count}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </ChartCard>
                </div>
            </div>
        </div>
    );
};

export default DashboardCharts;
