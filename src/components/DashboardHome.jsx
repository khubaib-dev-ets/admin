import React, { useState, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    BarChart,
    Bar,
    Legend,
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Area,
} from "recharts";

import { getRevenueAnalytics, getUserEngagementAnalytics, getDashboardCounts, getActiveAgentsCount } from "../services/adminAnalyticsApi";
import { getAllRegisteredAgents } from "../services/agentApi";
import { listConsumers, getTopPerformerAgents } from "../services/adminapi";

const formatDate = (date) => {
    return date.toISOString().split("T")[0];
};

const getCurrentMonthRange = () => {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    return {
        from: formatDate(startOfMonth),
        to: formatDate(today),
    };
};

const Stat = ({ icon, label, value, sub, showDivider, onError }) => (
    <div className="relative flex items-center gap-4 px-6 py-6">
        <div className="h-12 w-12 rounded-full bg-[#ECF5FF] flex items-center justify-center">
            <img
                src={icon}
                className="h-12 w-12 object-contain"
                alt={label}
                onError={onError}
            />
        </div>
        <div className="flex flex-col leading-tight">
            <p className="text-[12px] text-gray-500">{label}</p>
            <p className="text-[22px] font-semibold">{value}</p>
            {sub && (
                <p className="text-[11px] text-[#2A6EEA] font-medium mt-0.5">{sub}</p>
            )}
        </div>
        {showDivider && (
            <div className="absolute right-0 top-4 bottom-4 w-px bg-gray-200"></div>
        )}
    </div>
);

const ChartCard = ({ title, subtitle, right, children }) => (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
            <div>
                <h3 className="text-sm font-semibold text-gray-900" style={{ fontFamily: '"DM Sans", sans-serif' }}>{title}</h3>
                {subtitle && (
                    <p className="text-xs text-gray-500">{subtitle}</p>
                )}
            </div>
            {right}
        </div>
        {children}
    </div>
);

const LegendDot = ({ className, label }) => (
    <div className="flex items-center gap-2">
        <span className={`h-2.5 w-2.5 rounded-full ${className}`} />
        <span>{label}</span>
    </div>
);

const Th = ({ children }) => (
    <th className="text-left font-medium py-2.5 px-3 text-xs uppercase">
        {children}
    </th>
);

const Td = ({ children }) => (
    <td className="py-2.5 px-3 text-sm text-gray-700">{children}</td>
);

const PaginationUI = ({ current, total, onPageChange, totalItems, itemsPerPage }) => {
    const startIndex = (current - 1) * itemsPerPage;

    return (
        <div className="flex justify-between items-center px-4 py-4 border-t border-gray-100">
            <p className="text-[12px] text-gray-500 font-medium">
                Showing {totalItems === 0 ? 0 : startIndex + 1} to{" "}
                {Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems}
            </p>

            <div className="flex gap-2">
                <button
                    onClick={() => onPageChange(Math.max(current - 1, 1))}
                    disabled={current === 1}
                    className={`px-3 py-1.5 rounded-md border text-xs font-semibold transition-all
              ${current === 1
                            ? "border-gray-200 text-gray-300 cursor-not-allowed"
                            : "border-[#84BC9C] text-[#154270] hover:bg-[#E7F7EC] cursor-pointer"
                        }`}
                >
                    Previous
                </button>

                {Array.from({ length: total }, (_, i) => i + 1).map((page) => (
                    <button
                        key={page}
                        onClick={() => onPageChange(page)}
                        className={`w-9 h-8 rounded-md text-xs font-bold transition-all border
                ${current === page
                                ? "bg-linear-to-r from-[#154270] to-[#59AC78] text-white border-transparent shadow-sm"
                                : "bg-white border-[#84BC9C] text-[#154270] hover:bg-[#E7F7EC] cursor-pointer"
                            }`}
                    >
                        {page}
                    </button>
                ))}

                <button
                    onClick={() => onPageChange(Math.min(current + 1, total))}
                    disabled={current === total || total === 0}
                    className={`px-3 py-1.5 rounded-md border text-xs font-semibold transition-all
              ${current === total || total === 0
                            ? "border-gray-200 text-gray-300 cursor-not-allowed"
                            : "border-[#84BC9C] text-[#154270] hover:bg-[#E7F7EC] cursor-pointer"
                        }`}
                >
                    Next
                </button>
            </div>
        </div>
    );
};

export default function DashboardHome() {
    const { from, to } = getCurrentMonthRange();
    const [fromDate, setFromDate] = useState(from);
    const [toDate, setToDate] = useState(to);
    const [averageMonthlyPrice, setAverageMonthlyPrice] = useState(10); // Not typically used but kept for revenue api param compatibility

    const [leadsRangeOpen, setLeadsRangeOpen] = useState(false);
    const [leadsRange, setLeadsRange] = useState("Monthly");

    const [signupRangeOpen, setSignupRangeOpen] = useState(false);
    const [signupRange, setSignupRange] = useState("Oct");

    const [revenueData, setRevenueData] = useState([]);
    const [topAgents, setTopAgents] = useState([]);
    const [topCount, setTopCount] = useState(4);
    const [isFetchingTopAgents, setIsFetchingTopAgents] = useState(false);
    const [currentPageTop, setCurrentPageTop] = useState(1);
    const [isDashboardLoading, setIsDashboardLoading] = useState(true);
    const [itemsPerPageTop] = useState(5);

    const [signupData, setSignupData] = useState([
        { name: "Agents", value: 0 },
        { name: "Consumers", value: 0 },
    ]);
    const SIGNUP_COLORS = ["#1279DE", "#EAEAEA"];

    const [dashboardCounts, setDashboardCounts] = useState({
        totalRevenue: "$0",
        allLeads: "0",
        totalConsumers: "0",
        totalAgents: "0",
        activeAgents: "0",
        totalCounties: "0",
        assignedLeads: "0",
        notAssignedLeads: "0"
    });

    // 1. Fetch Static Data (Counts, Donut Chart, Active Agents)
    useEffect(() => {
        const fetchStaticData = async () => {
            try {
                const [countsRes, agentsRes, consumersRes, activeAgentsRes] =
                    await Promise.all([
                        getDashboardCounts(),
                        getAllRegisteredAgents(),
                        listConsumers(),
                        getActiveAgentsCount(),
                    ]);

                if (countsRes.data?.isSuccess && countsRes.data.data?.[0]) {
                    const counts = countsRes.data.data[0];
                    setDashboardCounts(prev => ({
                        ...prev,
                        totalRevenue: `$${counts.TotalSubscriptionAmount || 0}`,
                        totalConsumers: counts.Consumer || "0",
                        totalAgents: counts.Agents || "0",
                        totalCounties: counts.Counties || "0",
                        allLeads: counts.AllLeads || "0",
                        assignedLeads: counts.AssignedLeads || "0",
                        notAssignedLeads: counts.NotAssignedLeads || "0",
                    }));
                }

                if (agentsRes.data?.isSuccess && consumersRes.data?.isSuccess) {
                    setSignupData([
                        { name: "Agents", value: agentsRes.data.data?.length || 0 },
                        { name: "Consumers", value: consumersRes.data.data?.length || 0 },
                    ]);
                }

                if (activeAgentsRes.data?.isSuccess) {
                    setDashboardCounts(prev => ({
                        ...prev,
                        activeAgents: activeAgentsRes.data.activeAgents || "0",
                    }));
                }
            } catch (err) {
                console.error("Static data error:", err);
            }
        };

        fetchStaticData();
    }, []);

    // 2. Fetch Date-Dependent Analytics (Revenue)
    useEffect(() => {
        const fetchAnalytics = async () => {
            setIsDashboardLoading(true);

            try {
                // Removed Engagement analytics as per request simplification/not used in render below significantly besides conversion
                // But if needed, we can add back. For now, focusing on Revenue which is displayed.
                // Actually, let's keep it safe.
                const [revRes] = await Promise.all([
                    getRevenueAnalytics(fromDate, toDate, averageMonthlyPrice),
                ]);

                if (revRes.data) {
                    const raw = revRes.data.data || [];
                    const processed = raw
                        .sort((a, b) => new Date(a.MonthStart) - new Date(b.MonthStart))
                        .map(item => ({
                            month: new Date(item.MonthStart).toLocaleString("default", {
                                month: "short",
                            }),
                            value: item.TotalAmount ?? item.MRR_Estimated ?? 0,
                        }));

                    setRevenueData(processed);
                }
            } catch (err) {
                console.error("Analytics error:", err);
            } finally {
                setIsDashboardLoading(false);
            }
        };

        fetchAnalytics();
    }, [fromDate, toDate, averageMonthlyPrice]);

    // 3. Keep Top Performers updated when dates change
    useEffect(() => {
        fetchTopPerformerAgentsData();
    }, [fromDate, toDate]);

    const fetchTopPerformerAgentsData = async () => {
        setIsFetchingTopAgents(true);
        try {
            const topAgentsRes = await getTopPerformerAgents(fromDate, toDate, topCount);
            if (topAgentsRes.data?.isSuccess) {
                setTopAgents(topAgentsRes.data.data || []);
            }
        } catch (topAgentsErr) {
            console.error("Failed to fetch top performer agents:", topAgentsErr);
        } finally {
            setIsFetchingTopAgents(false);
        }
    };

    const paginateTopAgents = (data) => {
        const startIndex = (currentPageTop - 1) * itemsPerPageTop;
        return data.slice(startIndex, startIndex + itemsPerPageTop);
    };

    const totalPagesTop = Math.ceil(topAgents.length / itemsPerPageTop);

    if (isDashboardLoading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-12 w-12 border-4 border-gray-200 border-t-[#2A6EEA] rounded-full animate-spin"></div>
                    <span className="text-gray-500 font-semibold">
                        Loading dashboard data...
                    </span>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white rounded-xl shadow-sm overflow-hidden mb-6">
                <Stat
                    icon="/assets/images/revenueicon.png"
                    label="Total Revenue"
                    value={dashboardCounts.totalRevenue}
                    showDivider={true}
                />
                <Stat
                    icon="/assets/images/agentcompleteleadsicon.png"
                    label="All Leads"
                    value={dashboardCounts.allLeads}
                    showDivider={true}
                />
                <Stat
                    icon="/assets/images/consumericon.png"
                    label="Consumers"
                    value={dashboardCounts.totalConsumers}
                    showDivider={true}
                />
                <Stat
                    icon="/assets/images/agenticon.png"
                    label="Agents"
                    value={dashboardCounts.totalAgents}
                    showDivider={true}
                />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
                <div className="xl:col-span-2">
                    <ChartCard
                        title="Revenue"
                        right={
                            <div className="flex flex-wrap items-center gap-4">
                                <div className="flex flex-col gap-1">
                                    <label className="text-[10px] uppercase font-bold text-gray-400">Start Date</label>
                                    <DatePicker
                                        selected={new Date(fromDate)}
                                        onChange={(date) => setFromDate(date.toISOString().split("T")[0])}
                                        className="text-xs border border-gray-200 rounded px-2 py-1 outline-none w-28 font-medium text-gray-700"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-[10px] uppercase font-bold text-gray-400">End Date</label>
                                    <DatePicker
                                        selected={new Date(toDate)}
                                        onChange={(date) => setToDate(date.toISOString().split("T")[0])}
                                        className="text-xs border border-gray-200 rounded px-2 py-1 outline-none w-28 font-medium text-gray-700"
                                    />
                                </div>
                            </div>
                        }
                    >
                        <ResponsiveContainer width="100%" height={230}>
                            <LineChart
                                data={revenueData}
                                margin={{ top: 10, right: 10, left: 12, bottom: 0 }}
                            >
                                <defs>
                                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#0EA5E9" stopOpacity={0.2} />
                                        <stop offset="100%" stopColor="#0EA5E9" stopOpacity={0.01} />
                                    </linearGradient>
                                </defs>

                                <CartesianGrid
                                    vertical={false}
                                    strokeDasharray="2 6"
                                    stroke="#E5E7EB"
                                />

                                <XAxis
                                    dataKey="month"
                                    tickLine={false}
                                    axisLine={false}
                                    tick={{ fontSize: 11, fill: "#9CA3AF" }}
                                    dy={8}
                                />

                                <YAxis
                                    tickLine={false}
                                    axisLine={false}
                                    tick={{ fontSize: 11, fill: "#9CA3AF" }}
                                    tickFormatter={(v) => `$${v}`}
                                    width={40}
                                />

                                <Tooltip
                                    cursor={false}
                                    contentStyle={{
                                        backgroundColor: "#1F2937",
                                        borderRadius: "10px",
                                        border: "none",
                                        padding: "8px 12px",
                                        color: "#fff",
                                        fontSize: "12px",
                                        fontWeight: "bold",
                                        boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                                    }}
                                    labelStyle={{ display: "none" }}
                                    formatter={(value) => [`$${parseFloat(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`]}
                                />

                                <Area
                                    type="monotone"
                                    dataKey="value"
                                    fill="url(#revenueGradient)"
                                    stroke="none"
                                />
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#0EA5E9"
                                    strokeWidth={3}
                                    dot={{ fill: "#fff", r: 4, stroke: "#0EA5E9", strokeWidth: 2.5 }}
                                    activeDot={{
                                        r: 6,
                                        fill: "#FFFFFF",
                                        stroke: "#2A6EEA",
                                        strokeWidth: 2,
                                    }}
                                />

                            </LineChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>

                <ChartCard
                    title="Leads Tracking"
                    right={
                        <div className="relative">
                            {leadsRangeOpen && (
                                <div className="absolute right-0 mt-2 w-28 bg-white border border-gray-200 rounded-md shadow-lg z-20">
                                    {["Weekly", "Monthly", "Yearly"].map((item) => (
                                        <button
                                            key={item}
                                            onClick={() => {
                                                setLeadsRange(item);
                                                setLeadsRangeOpen(false);
                                            }}
                                            className="w-full text-left px-3 py-2 text-xs hover:bg-gray-100"
                                        >
                                            {item}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    }
                >
                    <ResponsiveContainer width="100%" height={230}>
                        <BarChart
                            data={[
                                {
                                    name: "Current Status",
                                    AllLeads: parseInt(dashboardCounts.allLeads || 0),
                                    AssignedLeads: parseInt(dashboardCounts.assignedLeads || 0)
                                }
                            ]}
                            barCategoryGap={28}
                            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                        >
                            <CartesianGrid
                                vertical={false}
                                strokeDasharray="2 6"
                                stroke="#E5E7EB"
                            />

                            <XAxis
                                dataKey="name"
                                tickLine={false}
                                axisLine={false}
                                tick={{ fontSize: 11, fill: "#9CA3AF" }}
                            />

                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                tick={{ fontSize: 11, fill: "#9CA3AF" }}
                            />

                            <Tooltip
                                cursor={{ fill: "rgba(0,0,0,0.04)" }}
                                formatter={(value, name) => [
                                    value.toLocaleString(),
                                    name
                                ]}
                                labelStyle={{ fontSize: 12 }}
                            />

                            <Legend
                                verticalAlign="bottom"
                                align="center"
                                iconType="square"
                                wrapperStyle={{
                                    fontSize: 11,
                                    paddingTop: 16,
                                }}
                                formatter={(value) => (
                                    <span style={{ marginRight: 26 }}>{value}</span>
                                )}
                            />

                            <Bar
                                dataKey="AllLeads"
                                name="All Leads"
                                fill="#2A6EEA"
                                radius={[8, 8, 0, 0]}
                                barSize={40}
                            />

                            <Bar
                                dataKey="AssignedLeads"
                                name="Assigned Leads"
                                fill="#5ED3C6"
                                radius={[8, 8, 0, 0]}
                                barSize={40}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>

                <ChartCard
                    title="User Signups"
                    right={
                        <div className="relative">
                            {signupRangeOpen && (
                                <div className="absolute right-0 mt-2 w-24 max-h-40 overflow-auto bg-white border border-gray-200 rounded-md shadow-lg z-20">
                                    {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"].map(
                                        (month) => (
                                            <button
                                                key={month}
                                                onClick={() => {
                                                    setSignupRange(month);
                                                    setSignupRangeOpen(false);
                                                }}
                                                className="w-full text-left px-3 py-2 text-xs hover:bg-gray-100"
                                            >
                                                {month}
                                            </button>
                                        )
                                    )}
                                </div>
                            )}
                        </div>
                    }
                >
                    <div className="relative h-[230px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={signupData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={95}
                                    paddingAngle={3}
                                >
                                    {signupData.map((entry, index) => (
                                        <Cell
                                            key={index}
                                            fill={SIGNUP_COLORS[index % SIGNUP_COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>

                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-2xl font-semibold text-gray-900">
                                {signupData[0].value + signupData[1].value >= 1000
                                    ? `${((signupData[0].value + signupData[1].value) / 1000).toFixed(1)}k`
                                    : signupData[0].value + signupData[1].value}
                            </span>
                        </div>
                    </div>

                    <div className="flex justify-center gap-8 text-xs text-gray-600 mt-2">
                        <LegendDot className="bg-[#1279DE]" label={`Agents: ${signupData[0].value >= 1000 ? `${(signupData[0].value / 1000).toFixed(1)}k` : signupData[0].value}`} />
                        <LegendDot className="bg-[#D9D9D9]" label={`Consumers: ${signupData[1].value >= 1000 ? `${(signupData[1].value / 1000).toFixed(1)}k` : signupData[1].value}`} />
                    </div>
                </ChartCard>
            </div>

            <div className="xl:col-span-4">
                <ChartCard
                    title="Top Performing Agents"
                    right={
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] uppercase font-bold text-gray-400">Start Date</label>
                                <DatePicker
                                    selected={new Date(fromDate)}
                                    onChange={(date) => setFromDate(date.toISOString().split("T")[0])}
                                    className="text-xs border border-gray-200 rounded px-2 py-1 outline-none w-28 font-medium text-gray-700"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] uppercase font-bold text-gray-400">End Date</label>
                                <DatePicker
                                    selected={new Date(toDate)}
                                    onChange={(date) => setToDate(date.toISOString().split("T")[0])}
                                    className="text-xs border border-gray-200 rounded px-2 py-1 outline-none w-28 font-medium text-gray-700"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] uppercase font-bold text-gray-400">Top Count</label>
                                <input
                                    type="number"
                                    value={topCount}
                                    onChange={(e) => setTopCount(parseInt(e.target.value) || 0)}
                                    className="text-xs border border-gray-200 rounded px-2 py-1 outline-none w-16 font-medium text-gray-700"
                                    min="1"
                                />
                            </div>
                            <div className="flex items-end h-full pt-4">
                                <button
                                    onClick={fetchTopPerformerAgentsData}
                                    disabled={isFetchingTopAgents}
                                    className="bg-[#2A6EEA] text-white text-[11px] font-bold px-4 py-1.5 rounded hover:bg-blue-700 transition-colors disabled:opacity-50"
                                >
                                    {isFetchingTopAgents ? "Searching..." : "Search"}
                                </button>
                            </div>
                        </div>
                    }
                >
                    <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
                        <thead className="bg-gray-50 text-gray-600">
                            <tr>
                                <Th>Agent</Th>
                                <Th>County</Th>
                                <Th>Leads Received</Th>
                                <Th>Leads Pending</Th>
                                <Th>Leads Completed</Th>
                                <Th></Th>
                            </tr>
                        </thead>
                        <tbody>
                            {isFetchingTopAgents ? (
                                <tr>
                                    <td colSpan="6" className="py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="h-10 w-10 border-4 border-t-[#2A6EEA] border-gray-200 rounded-full animate-spin"></div>
                                            <span className="text-gray-500 font-semibold animate-pulse">Fetching top performing agents...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : topAgents.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="py-20 text-center">
                                        <div className="flex flex-col items-center gap-2">
                                            <AlertCircle className="text-gray-300" size={48} />
                                            <span className="text-gray-500 text-lg font-bold">No Agents Found</span>
                                            <span className="text-gray-400 text-sm max-w-xs mx-auto">We couldn't find any agent activity for the selected dates. Please try a different date range.</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                paginateTopAgents(topAgents).map((agent, idx) => (
                                    <tr key={agent.AgentId || idx} className="hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors">
                                        <Td>
                                            <div className="flex items-center gap-3">
                                                <div className="relative">
                                                    <img
                                                        src={agent.AgentPicture || `${agent.AgentId || idx}`}
                                                        className="h-10 w-10 rounded-full object-cover border-2 border-white shadow-sm"
                                                        alt={agent.AgentName}
                                                        onError={(e) => { e.target.src = "https://ui-avatars.com/api/?name=" + encodeURIComponent(agent.AgentName || "A"); }}
                                                    />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-gray-800 text-[13px]">
                                                        {agent.AgentName}
                                                    </span>
                                                    <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">{agent.AgentId ? `ID: ${agent.AgentId}` : "ID: N/A"}</span>
                                                </div>
                                            </div>
                                        </Td>
                                        <Td></Td>
                                        <Td>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-gray-800">{agent.LeadsReceived || 0}</span>
                                                <span className="text-[10px] text-gray-400">Total Leads</span>
                                            </div>
                                        </Td>
                                        <Td>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-amber-600">{agent.LeadsPending || 0}</span>
                                                <span className="text-[10px] text-gray-400">In Progress</span>
                                            </div>
                                        </Td>
                                        <Td>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-emerald-600">{agent.LeadsCompleted || 0}</span>
                                                <span className="text-[10px] text-gray-400">Finished</span>
                                            </div>
                                        </Td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>

                    {topAgents.length > itemsPerPageTop && (
                        <PaginationUI
                            current={currentPageTop}
                            total={totalPagesTop}
                            totalItems={topAgents.length}
                            itemsPerPage={itemsPerPageTop}
                            onPageChange={setCurrentPageTop}
                        />
                    )}
                </ChartCard>
            </div>
        </div>
    );
}
