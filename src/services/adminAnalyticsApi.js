// src/services/adminAnalyticsApi.js
import http from "./http";

export const getRevenueAnalytics = (fromDate, toDate, averageMonthlyPrice) => {
    return http.get(
        "/api/Admin/Analytics/Revenue",
        {
            params: {
                fromDate,
                toDate,
                averageMonthlyPrice,
            },
        }
    );
};

export const getUserEngagementAnalytics = (fromDate, toDate) => {
    return http.get(
        "/api/Admin/Analytics/UserEngagement",
        {
            params: {
                fromDate,
                toDate,
            },
        }
    );
};

export const getDashboardCounts = () => {
    return http.get("/api/Admin/GetDashboardCounts");
};

export const getTopPerformerAgents = (startDate, endDate, toCount) => {
    return http.post(
        `/api/Admin/TopPerformerAgentsByCompletedLeads`,
        {},
        {
            params: {
                startDate,
                endDate,
                toCount,
            },
        }
    );
};
export const getActiveAgentsCount = () => {
    return http.get("/api/Admin/GetActiveAgentsCount");
};
