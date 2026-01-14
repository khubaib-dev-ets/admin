import http from "./http";

/* ===========================
   ADMIN LOGIN
=========================== */
export const adminLogin = async (email, password) => {
    try {
        const response = await http.get("/api/Admin/AdminLogin", {
            params: {
                RoleId: 1,
                Email: email,
                Password: password,
            },
        });
        return response;
    } catch (error) {
        console.error("Admin login error:", error);

        if (error.response?.status === 405) {
            try {
                const response = await http.post("/api/Admin/AdminLogin", {
                    RoleId: 1,
                    Email: email,
                    Password: password,
                });
                return response;
            } catch (postError) {
                console.error("POST fallback also failed:", postError);
                throw postError;
            }
        } else {
            throw error;
        }
    }
};

/* ===========================
   FORGOT PASSWORD → SEND OTP
=========================== */
export const sendAdminOTP = async (email) => {
    try {
        const response = await http.post("/api/Admin/SetOTP", null, {
            params: {
                Email: email,
            },
        });
        return response;
    } catch (error) {
        console.error("Send OTP error:", error);
        throw error;
    }
};

/* ===========================
   VERIFY OTP & RESET PASSWORD
=========================== */
export const resetAdminPassword = async (email, otp, newPassword) => {
    try {
        const response = await http.post("/api/Admin/VerifyOTPAndResetPassword", null, {
            params: {
                Email: email,
                OTP: otp,
                NewPassword: newPassword,
            },
        });
        return response;
    } catch (error) {
        console.error("Reset Password error:", error);
        throw error;
    }
};
/* ===========================
   CHANGE PASSWORD
=========================== */
export const adminChangePassword = async (email, oldPassword, newPassword) => {
    try {
        const response = await http.post("/api/Admin/AdminChangePassword", null, {
            params: {
                Email: email,
                OldPassword: oldPassword,
                NewPassword: newPassword,
            },
        });
        return response;
    } catch (error) {
        console.error("Change Password error:", error);
        throw error;
    }
};

export const getLeadsToAssign = async () => {
    try {
        const response = await http.get("/api/Admin/GetLeadsToAssign");
        return response;
    } catch (error) {
        console.error("Error fetching leads to assign:", error);
        throw error;
    }
};

/* ===========================
   GET ASSIGNED LEADS
=========================== */
export const getAssignedLeads = async () => {
    try {
        const response = await http.get("/api/Admin/AllAssignedLeads");
        return response;
    } catch (error) {
        console.error("Error fetching assigned leads:", error);
        throw error;
    }
};

/* ===========================
   LIST CONSUMERS
=========================== */
export const listConsumers = async () => {
    try {
        const response = await http.get("/api/Admin/ListConsumers");
        return response;
    } catch (error) {
        console.error("Error fetching consumers:", error);
        throw error;
    }
};

/* ===========================
   UPDATE CONSUMER STATUS
=========================== */
export const updateConsumerStatus = async (userId, isActive) => {
    try {
        const response = await http.post("/api/Admin/UpdateUserActiveStatus", null, {
            params: {
                userId: userId,
                isActive: isActive
            }
        });
        return response;
    } catch (error) {
        console.error("Error updating consumer status:", error);
        throw error;
    }
};

/* ===========================
   ESTIMATION SETTINGS
=========================== */
export const getEstimationDropdownForAdmin = async (query = "") => {
    try {
        const response = await http.get(`/api/Admin/EstimationDropdownForAdmin${query}`);
        return response;
    } catch (error) {
        console.error("Error fetching estimation dropdown:", error);
        throw error;
    }
};

export const getBestTimeToContactDropdownForAdmin = async (query = "") => {
    try {
        const response = await http.get(`/api/Admin/BestTimetoContactDropdownForAdmin${query}`);
        return response;
    } catch (error) {
        console.error("Error fetching best time to contact dropdown:", error);
        throw error;
    }
};

export const getAllCountiesNotAssigned = async () => {
    try {
        const response = await http.get("/api/Admin/AllCountiesNotAssigned");
        return response;
    } catch (error) {
        console.error("Error fetching unassigned counties:", error);
        throw error;
    }
};


export const insertUpdateConstructionType = async (id, value, label, calculationValue) => {
    try {
        const response = await http.post("/api/Admin/InsertUpdateConstructionType", null, {
            params: {
                Id: id,
                Value: value,
                Label: label,
                calculationValue: calculationValue
            }
        });
        return response;
    } catch (error) {
        console.error("Error updating construction type:", error);
        throw error;
    }
};

export const insertUpdateBestTimeToContact = async (id, value, label) => {
    try {
        const response = await http.post("/api/Admin/InsertUpdateBestTimetoContact", null, {
            params: {
                Id: id,
                timeSlotDetails: label
            }
        });
        return response;
    } catch (error) {
        console.error("Error updating time slot:", error);
        throw error;
    }
};

export const insertUpdateCounty = async (id, value, label, price, calculationValue) => {
    try {
        const response = await http.post("/api/Admin/InsertUpdatedCounties", null, {
            params: {
                Id: id,
                Value: value,
                Label: label,
                Price: price,
                calculationValue: calculationValue
            }
        });
        return response;
    } catch (error) {
        console.error("Error updating county:", error);
        throw error;
    }
};

export const insertUpdateCreditScoreRange = async (id, value, label, calculationValue) => {
    try {
        const response = await http.post("/api/Admin/InsertUpdatedCreditScoreRange", null, {
            params: {
                Id: id,
                Value: value,
                Label: label,
                calculationValue: calculationValue
            }
        });
        return response;
    } catch (error) {
        console.error("Error updating credit score range:", error);
        throw error;
    }
};

export const insertUpdateDistanceFromCoast = async (id, value, label, calculationValue) => {
    try {
        const response = await http.post("/api/Admin/InsertUpdatedDistanceFromCoast", null, {
            params: {
                Id: id,
                Value: value,
                Label: label,
                calculationValue: calculationValue
            }
        });
        return response;
    } catch (error) {
        console.error("Error updating distance from coast:", error);
        throw error;
    }
};

export const insertUpdateHurricaneDeductible = async (id, value, label, calculationValue) => {
    try {
        const response = await http.post("/api/Admin/InsertUpdatedHurricaneDeductible", null, {
            params: {
                Id: id,
                Value: value,
                Label: label,
                calculationValue: calculationValue
            }
        });
        return response;
    } catch (error) {
        console.error("Error updating hurricane deductible:", error);
        throw error;
    }
};

export const insertUpdateHurricaneProtection = async (id, value, label, calculationValue) => {
    try {
        const response = await http.post("/api/Admin/InsertUpdatedHurricaneProtection", null, {
            params: {
                Id: id,
                Value: value,
                Label: label,
                calculationValue: calculationValue
            }
        });
        return response;
    } catch (error) {
        console.error("Error updating hurricane protection:", error);
        throw error;
    }
};

export const insertUpdateRoofType = async (id, value, label, calculationValue) => {
    try {
        // RoofType API asks for Name as well as Key/Label in some versions, 
        // passing Label as Name for consistency if required, otherwise just standard params
        const response = await http.post("/api/Admin/InsertUpdatedRoofType", null, {
            params: {
                Id: id,
                Value: value,
                Label: label,
                Name: label, // Passing Label as Name to satisfy potential API requirement
                calculationValue: calculationValue
            }
        });
        return response;
    } catch (error) {
        console.error("Error updating roof type:", error);
        throw error;
    }
};

/* ===========================
   ASSIGN COUNTY TO AGENT
=========================== */
export const assignCountyToAgent = async (agentId, countyId, assignedById) => {
    try {
        const response = await http.post("/api/Admin/AssignCountiestoAgents", null, {
            params: {
                agentId,
                countyId,
                assignedById
            }
        });
        return response;
    } catch (error) {
        console.error("Error assigning county to agent:", error);
        throw error;
    }
};

/* ===========================
   GET AGENTS BY COUNTY ID
=========================== */
export const getAgentsByCountyId = async (countyId) => {
    try {
        const response = await http.get("/api/Admin/AgentsByCountyId", {
            params: { countyId }
        });
        return response;
    } catch (error) {
        console.error("Error fetching agents by county:", error);
        throw error;
    }
};


export const getSocialMedia = async () => {
    try {
        const response = await http.post("/api/Admin/GetSocialMedia");
        return response;
    } catch (error) {
        console.error("Error fetching social media:", error);
        throw error;
    }
};

export const insertUpdateSocialMedia = async (id, name, link) => {
    try {
        const response = await http.post("/api/Admin/UpsertSocialMedia", null, {
            params: {
                id: id,
                socialMediaName: name,
                link: link
            }
        });
        return response;
    } catch (error) {
        console.error("Error updating social media:", error);
        throw error;
    }
};

/* ===========================
   TOP PERFORMER AGENTS
=========================== */
export const getTopPerformerAgents = async (startDate, endDate, topCount) => {
    try {
        const response = await http.post("/api/Admin/TopPerformerAgentsByCompletedLeads", null, {
            params: {
                startDate,
                endDate,
                topCount
            }
        });
        return response;
    } catch (error) {
        console.error("Error fetching top performer agents:", error);
        throw error;
    }
};

/* ===========================
   DELETE BEST TIME TO CONTACT
=========================== */
export const deleteBestTimeToContact = async (slotId) => {
    try {
        const response = await http.post("/api/Admin/DeleteBestTimetoContact", null, {
            params: {
                slotId: slotId
            }
        });
        return response;
    } catch (error) {
        console.error("Error deleting time slot:", error);
        throw error;
    }
};

/* ===========================
   DELETE COUNTY
=========================== */
export const deleteCounty = async (id) => {
    try {
        const response = await http.post("/api/Admin/DeleteCounties", null, {
            params: {
                id: id
            }
        });
        return response;
    } catch (error) {
        console.error("Error deleting county:", error);
        throw error;
    }
};
/* ===========================
   GET PURCHASED COUNTIES BY AGENT
=========================== */
export const getAllPurchasedCountiesByAgent = async (agentId) => {
    try {
        const response = await http.post("/api/Admin/AllPurchasedCountiesByAgent", null, {
            params: {
                agentId: agentId
            }
        });
        return response;
    } catch (error) {
        console.error("Error fetching purchased counties:", error);
        throw error;
    }
};

/* ===========================
   LEGAL & DISCLAIMER
=========================== */
export const getLegalAndDisclaimer = async () => {
    try {
        const response = await http.get("/api/Admin/GetLegalAndDisclaimer");
        return response;
    } catch (error) {
        console.error("Error fetching legal and disclaimer:", error);
        throw error;
    }
};

export const updateLegalAndDisclaimer = async (id, updatedById, terms, privacy, disclaimer) => {
    try {
        // Using GET as per specific user requirement/screenshot
        const response = await http.get("/api/Admin/UpdateLegalAndDisclaimer", {
            params: {
                Id: id,
                UpdatedById: updatedById,
                TermsAndConditions: terms,
                PrivacyPolicy: privacy,
                Disclaimer: disclaimer
            }
        });
        return response;
    } catch (error) {
        console.error("Error updating legal and disclaimer:", error);
        throw error;
    }
};

/* ===========================
   FAQ MANAGEMENT
=========================== */
export const getFAQManagement = async () => {
    try {
        const response = await http.get("/api/Admin/GetFAQManagement");
        return response;
    } catch (error) {
        console.error("Error fetching FAQs:", error);
        throw error;
    }
};

export const upsertFAQManagement = async (id, title, details, updatedById) => {
    try {
        const response = await http.get("/api/Admin/UpsertFAQManagement", {
            params: {
                Id: id,
                Title: title,
                Details: details,
                UpdatedById: updatedById
            }
        });
        return response;
    } catch (error) {
        console.error("Error updating FAQ:", error);
        throw error;
    }
};
