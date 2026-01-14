import http from "./http";

/**
 * Fetch all registered agents (using the specific endpoint from user image)
 */
export const getAllRegisteredAgents = () => {
    return http.get("/api/Admin/GetAllRegistedAgents");
};

/**
 * Fetch all approved agents
 */
export const getAllApprovedAgents = () => {
    return http.get("/api/Admin/GetAllApprovedAgents");
};

/**
 * Delete an approved agent
 */
export const deleteApprovedAgent = (id) => {
    return http.post("/api/Admin/DeleteApprovedAgent", null, {
        params: { id }
    });
};

/**
 * Delete a registered agent (using the specific endpoint from user image)
 */
export const deleteRegisteredAgent = (id) => {
    return http.post("/api/Admin/DeleteRegistedAgent", null, {
        params: { id }
    });
};

/**
 * Delete an unregistered agent
 */
export const deleteUnRegisteredAgent = (id) => {
    return http.post("/api/Admin/DeleteUnRegistedAgent", null, {
        params: { id }
    });
};
/**
 * Fetch all purchased counties by agent
 */
export const getPurchasedCountiesByAgent = (agentId) => {
    return http.post("/api/Admin/AllPurchasedCountiesByAgent", null, {
        params: { agentId }
    });
};
/**
 * Fetch all leads associated with a specific agent
 */
export const getLeadsByAgentId = (agentId) => {
    return http.post("/api/Admin/GetLeadsByAgentId", null, {
        params: { agentId }
    });
};
/**
 * Fetch all unregistered agents
 */
export const getAllUnregisteredAgents = () => {
    return http.get("/api/Admin/GetAllUnRegistedAgents");
};

/**
 * Send email to register agent
 */
export const sendEmailToRegisterAgent = (email, emailSubject, emailBody) => {
    return http.post("/api/Admin/SendEmailToRegisterAgent", null, {
        params: { email, emailSubject, emailBody }
    });
};
