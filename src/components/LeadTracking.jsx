import React, { useState, useEffect } from "react";
import axios from "axios";
import { getAgentsByCountyId, assignCountyToAgent, getLeadsToAssign, getAssignedLeads } from "../services/adminapi";
import { getAllRegisteredAgents } from "../services/agentApi";
import { Eye, Edit, CheckCircle, SlidersHorizontal, ChevronDown, Link, X, AlertCircle } from "lucide-react";
import FinalEstimationPopup from "./FinalEstimationPopup";

export default function LeadTracking({ onViewLead, onEditLead }) {
  const [activeTab, setActiveTab] = useState("requests");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEstimationOpen, setIsEstimationOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);

  // Custom Modal State
  const [modalConfig, setModalConfig] = useState({
    show: false,
    type: "info", // "info", "success", "warning", "error"
    title: "",
    message: "",
    onConfirm: null,
    showCancel: false
  });

  const showAlert = (title, message, type = "info") => {
    setModalConfig({
      show: true,
      title,
      message,
      type,
      showCancel: false,
      onConfirm: () => setModalConfig(prev => ({ ...prev, show: false }))
    });
  };

  /* ---------------- API STATE ---------------- */
  const [requestLeads, setRequestLeads] = useState([]);
  const [assignedLeads, setAssignedLeads] = useState([]);

  const [agentsCache, setAgentsCache] = useState({}); // Cache for dropdowns
  const [selectedAgentsMap, setSelectedAgentsMap] = useState({}); // { [leadId]: agentId }

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  /* ---------------- LOAD REQUEST LEADS ---------------- */
  const loadRequestLeads = async () => {
    try {
      const res = await getLeadsToAssign();
      const apiData = res.data?.data || [];

      const mapped = Array.isArray(apiData) ? apiData.map((item, idx) => ({
        id: item.LeadId || item.Id || idx + 1,
        name: item.ConsumerName || (item.FirstName && item.LastName ? `${item.FirstName} ${item.LastName}` : "Unknown"),
        phone: item.PhoneNo || item.ConsumerNamePhoneNo || "N/A",
        email: item.ConsumerEmail || "",
        county: item.CountyName || "Unknown County",
        countyId: item.CountyId || 0,
        date: formatDate(item.ReceivedOn || item.Date || new Date()),
        bestTime: item.BestTimeToConnect || "",
        status: item.Status || "In Progress",
        // Estimation Data
        value: item.Value || 0,
        homeAge: item.HomeAge || 0,
        sqFt: item.SquareFootage || 0,
        annualPremium: item.AnnualPremium || 0,
        monthlyPremium: item.MonthlyPremium || 0,
        dwellingCoverage: item.DwellingCoverage || 0,
        personalProperty: item.PersonalProperty || 0,
        liability: item.Liability || 0,
        medicalPayments: item.MedicalPayments || 0,
        lossOfUse: item.LossOfUse || 0,
        // Factors
        locationFactor: item.LocationFactor || 0,
        constructionFactor: item.ConstructionFactor || 0,
        ageFactor: item.AgeFactor || 0,
        creditFactor: item.CreditFactor || 0,
        roofFactor: item.RoofFactor || 0,
        hurricaneFactor: item.HurricaneFactor || 0,
        coastalFactor: item.CoastalFactor || 0,
        deductibleFactor: item.DeductibleFactor || 0,
        sqFtFactor: item.SqFtFactor || 0
      })) : [];

      setRequestLeads(mapped);
    } catch (error) {
      console.error("API failed → setting empty leads");
      setRequestLeads([]);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "";

    const d = new Date(dateValue);
    if (isNaN(d)) return "";

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();

    return `${day}/${month}/${year}`;
  };

  /* ---------------- LOAD ASSIGNED LEADS ---------------- */
  const loadAssignedLeads = async () => {
    try {
      const res = await getAssignedLeads();
      const apiData = res.data?.data || [];

      const mapped = Array.isArray(apiData) ? apiData.map((item, idx) => ({
        id: item.LeadId || item.Id || idx + 1,
        name: item.ConsumerName || "Unknown",
        phone: item.ConsumerNamePhoneNo || item.PhoneNo || "N/A",
        agent: item.AgentFirstName ? `${item.AgentFirstName} ${item.AgentLastName || ""}` : "-",
        agentEmail: item.AgentEmail || "-",
        county: item.CountyName || "N/A",
        assigned: formatDate(item.ReceivedOn || item.Date || new Date()),
        status: item.Status || "In Progress",
        bestTime: item.BestTimeToConnect || "",
        // Estimation Data
        value: item.Value || 0,
        homeAge: item.HomeAge || 0,
        sqFt: item.SquareFootage || 0,
        annualPremium: item.AnnualPremium || 0,
        monthlyPremium: item.MonthlyPremium || 0,
        dwellingCoverage: item.DwellingCoverage || 0,
        personalProperty: item.PersonalProperty || 0,
        liability: item.Liability || 0,
        medicalPayments: item.MedicalPayments || 0,
        lossOfUse: item.LossOfUse || 0,
        // Factors
        locationFactor: item.LocationFactor || 0,
        constructionFactor: item.ConstructionFactor || 0,
        ageFactor: item.AgeFactor || 0,
        creditFactor: item.CreditFactor || 0,
        roofFactor: item.RoofFactor || 0,
        hurricaneFactor: item.HurricaneFactor || 0,
        coastalFactor: item.CoastalFactor || 0,
        deductibleFactor: item.DeductibleFactor || 0,
        sqFtFactor: item.SqFtFactor || 0
      })) : [];

      setAssignedLeads(mapped);
    } catch (error) {
      console.error("API failed → setting empty assigned leads", error);
      setAssignedLeads([]);
    }
  };

  /* ---------------- FIRST LOAD ---------------- */
  useEffect(() => {
    loadRequestLeads();
    loadAssignedLeads();
  }, []);



  const rejectLead = async (id) => {
    try {
      await axios.post(`https://yourapi.com/api/leads/reject/${id}`);
      showAlert("Lead Rejected", "The lead has been rejected successfully.", "success");
      loadRequestLeads();
    } catch (error) {
      console.error("Reject failed");
      showAlert("Action Failed", "Failed to reject the lead.", "error");
    }
  };

  /* ---------------- SORTING ---------------- */
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") direction = "desc";
    setSortConfig({ key, direction });
  };

  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) return <span className="ml-1 text-gray-300">▲▼</span>;
    return sortConfig.direction === "asc" ? (
      <span className="ml-1 text-[#2A6EEA]">▲</span>
    ) : (
      <span className="ml-1 text-[#2A6EEA]">▼</span>
    );
  };

  /* ---------------- FETCH AGENTS FOR DROPDOWN ---------------- */
  const handleFetchAgentsForColumn = async (countyId) => {
    if (!countyId || agentsCache[countyId]) return;

    setAgentsCache((prev) => ({ ...prev, [countyId]: "loading" }));
    try {
      const res = await getAgentsByCountyId(countyId);
      if (res.data?.isSuccess) {
        setAgentsCache((prev) => ({ ...prev, [countyId]: res.data.data || [] }));
      } else {
        setAgentsCache((prev) => ({ ...prev, [countyId]: [] }));
      }
    } catch (error) {
      console.error("Error fetching agents:", error);
      setAgentsCache((prev) => ({ ...prev, [countyId]: [] }));
    }
  };

  /* ---------------- ASSIGN AGENT ---------------- */
  const handleAssignAgent = async (lead) => {
    const agentId = selectedAgentsMap[lead.id];
    if (!agentId) return;

    try {
      const res = await axios.post(
        "/api/Admin/AssignLeadToAgent",
        null,
        {
          params: {
            leadId: lead.id,
            agentId: agentId,
            AssignedById: 6, // fixed admin id for now
          },
        }
      );

      if (res.data?.isSuccess) {
        showAlert("Success", "Lead assigned successfully!", "success");
        loadRequestLeads();
        loadAssignedLeads();
        setSelectedAgentsMap((prev) => ({ ...prev, [lead.id]: "" }));
      } else {
        showAlert("Assignment Failed", res.data?.message || "Assignment failed", "error");
      }
    } catch (error) {
      console.error("Assignment error", error);
      showAlert("Error", "An error occurred while assigning the agent.", "error");
    }
  };

  /* ---------------- FILTER + SORT ---------------- */
  const rawData = activeTab === "requests" ? requestLeads : assignedLeads;

  const sortedData = [...rawData]
    .filter((l) => l.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (!sortConfig.key) return 0;
      return sortConfig.direction === "asc"
        ? String(a[sortConfig.key]).localeCompare(String(b[sortConfig.key]))
        : String(b[sortConfig.key]).localeCompare(String(a[sortConfig.key]));
    });

  /* ---------------- PAGINATION ---------------- */
  const paginateData = (data) => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return data.slice(startIndex, endIndex);
  };

  const getTotalPages = (dataLength) => Math.ceil(dataLength / itemsPerPage);

  const Pagination = ({ currentPage, totalPages, onPageChange, totalItems }) => {
    const startIndex = (currentPage - 1) * itemsPerPage;

    return (
      <div className="flex justify-between items-center px-6 py-4 border-t border-gray-100">
        <p className="text-sm text-gray-500">
          Showing {totalItems === 0 ? 0 : startIndex + 1} to{" "}
          {Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems}
        </p>

        <div className="flex gap-2">
          <button
            onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
            disabled={currentPage === 1}
            className={`px-4 py-2 rounded-md border text-sm font-medium transition-colors
              ${currentPage === 1
                ? "border-gray-200 text-gray-300 cursor-not-allowed"
                : "border-[#84BC9C] text-[#84BC9C] hover:bg-[#E7F7EC]"
              }`}
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`w-10 h-9 rounded-md text-sm font-bold transition-all border
                ${currentPage === page
                  ? "bg-gradient-to-r from-[#154270] to-[#59AC78] text-white border-transparent shadow-md"
                  : "bg-white border-[#84BC9C] text-[#154270] hover:bg-[#E7F7EC]"
                }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
            disabled={currentPage === totalPages}
            className={`px-4 py-2 rounded-md border text-sm font-medium transition-colors
              ${currentPage === totalPages
                ? "border-gray-200 text-gray-300 cursor-not-allowed"
                : "border-[#84BC9C] text-[#84BC9C] hover:bg-[#E7F7EC]"
              }`}
          >
            Next
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-[#F5F7FB] min-h-full p-4">

      {/* HEADER */}
      <h2 className="text-lg font-semibold text-[#154270] mb-4">
        Lead <span className="text-[#59AC78]">Tracking</span>
      </h2>

      {/* TABS */}
      <div className="flex items-center gap-4 border-b pb-2 mb-4">
        <button
          onClick={() => setActiveTab("requests")}
          className={`px-4 py-1.5 rounded-md text-sm font-medium ${activeTab === "requests"
            ? "text-white bg-gradient-to-r from-[#154270] to-[#59AC78]"
            : "text-gray-600 hover:bg-gray-100"
            }`}
        >
          Requests
        </button>

        <button
          onClick={() => setActiveTab("assigned")}
          className={`px-4 py-1.5 rounded-md text-sm font-medium ${activeTab === "assigned"
            ? "text-white bg-gradient-to-r from-[#154270] to-[#59AC78]"
            : "text-gray-600 hover:bg-gray-100"
            }`}
        >
          Assigned Leads
        </button>
      </div>

      {/* TABLE WRAPPER */}
      <div className="bg-white rounded-xl  p-5 shadow-sm border-0.5">

        {/* HEADER ROW */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-gray-800">Incoming Leads</h3>

          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-300 text-sm rounded-md px-3 py-1.5 w-40"
            />
            {/* <button className="p-2 rounded-md border bg-[#F7F9FF] hover:bg-gray-100">
              <SlidersHorizontal size={16} className="text-[#2A6EEA]" />
            </button> */}
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm border-collapse">
            <thead className="bg-[#EDF6FF] border-b text-gray-600">
              <tr>
                <Th>S No.</Th>
                <Th sortable onClick={() => handleSort("name")}>
                  Consumer Name <SortIcon columnKey="name" />
                </Th>
                <Th sortable onClick={() => handleSort("phone")}>
                  Phone <SortIcon columnKey="phone" />
                </Th>

                {activeTab === "requests" && (
                  <Th sortable onClick={() => handleSort("email")}>
                    Email <SortIcon columnKey="email" />
                  </Th>
                )}

                {activeTab === "assigned" && (
                  <Th sortable onClick={() => handleSort("assigned")}>
                    Assigned On <SortIcon columnKey="assigned" />
                  </Th>
                )}

                {activeTab === "assigned" && (
                  <Th sortable onClick={() => handleSort("county")}>
                    County <SortIcon columnKey="county" />
                  </Th>
                )}

                {activeTab === "assigned" && (
                  <Th sortable onClick={() => handleSort("agent")}>
                    Agent Name <SortIcon columnKey="agent" />
                  </Th>
                )}

                {activeTab === "assigned" && (
                  <Th sortable onClick={() => handleSort("agentEmail")}>
                    Agent Email <SortIcon columnKey="agentEmail" />
                  </Th>
                )}

                {activeTab === "assigned" && (
                  <Th sortable onClick={() => handleSort("status")}>
                    Status <SortIcon columnKey="status" />
                  </Th>
                )}

                {activeTab === "requests" && (
                  <Th sortable onClick={() => handleSort("county")}>
                    County <SortIcon columnKey="county" />
                  </Th>
                )}

                {activeTab === "requests" && (
                  <Th sortable onClick={() => handleSort("date")}>
                    Received On <SortIcon columnKey="date" />
                  </Th>
                )}

                {activeTab === "requests" && (
                  <Th sortable onClick={() => handleSort("status")}>
                    Status <SortIcon columnKey="status" />
                  </Th>
                )}

                {activeTab === "requests" && <Th>Agents</Th>}
                {activeTab === "requests" && <Th>Assigned Leads</Th>}

                <Th className="text-right pr-6">Actions</Th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {paginateData(sortedData).map((lead, index) => {
                const globalIndex = (currentPage - 1) * itemsPerPage + index + 1;
                return (
                  <tr key={lead.id} className="hover:bg-gray-50 transition">
                    <Td>{globalIndex}</Td>
                    <Td>{lead.name}</Td>
                    <Td>{lead.phone}</Td>

                    {activeTab === "assigned" && <Td>{lead.assigned}</Td>}
                    {activeTab === "assigned" && <Td>{lead.county}</Td>}
                    {activeTab === "assigned" && <Td>{lead.agent}</Td>}
                    {activeTab === "assigned" && <Td>{lead.agentEmail}</Td>}
                    {activeTab === "assigned" && (
                      <Td>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${lead.status === "In Progress" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"
                          }`}>
                          {lead.status}
                        </span>
                      </Td>
                    )}



                    {activeTab === "requests" && <Td>{lead.email}</Td>}

                    {activeTab === "requests" && <Td>{lead.county}</Td>}
                    {activeTab === "requests" && <Td>{lead.date}</Td>}
                    {activeTab === "requests" && (
                      <Td>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${lead.status === "In Progress" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"
                          }`}>
                          {lead.status}
                        </span>
                      </Td>
                    )}

                    {activeTab === "requests" && (
                      <>
                      {/* agent select box ko center align karna hai */}
                        <Td> 
                          <div className="relative w-62">
                            <select
                              className="w-full appearance-none bg-white border border-gray-200 text-gray-700 text-xs rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                              onFocus={() => handleFetchAgentsForColumn(lead.countyId)}
                              value={selectedAgentsMap[lead.id] || ""}
                              onChange={(e) => setSelectedAgentsMap(prev => ({ ...prev, [lead.id]: e.target.value }))}
                            >
                              <option value="" disabled>Select Agent</option>
                              {agentsCache[lead.countyId] === "loading" ? (
                                <option disabled>Loading...</option>
                              ) : Array.isArray(agentsCache[lead.countyId]) ? (
                                agentsCache[lead.countyId].map(agent => (
                                  <option key={agent.AgentId || agent.id} value={agent.AgentId || agent.id}>
                                    {agent.FirstName} {agent.LastName} ({agent.Email || agent.agentEmail || "N/A"})
                                  </option>
                                ))
                              ) : null}
                            </select>
                            <img
                              src="https://img.icons8.com/ios-glyphs/16/9CA3AF/expand-arrow.png"
                              className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none w-3 h-3"
                              alt=""
                            />
                          </div>
                        </Td>
                        <Td>
                          <button
                            onClick={() => handleAssignAgent(lead)}
                            disabled={!selectedAgentsMap[lead.id]}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-md shadow-sm transition
                           ${!selectedAgentsMap[lead.id]
                                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                : "bg-gradient-to-r from-[#154270] to-[#59AC78] text-white hover:opacity-90 cursor-pointer"
                              }`}
                          >
                            Assign
                          </button>

                        </Td>
                      </>
                    )}


                    {/* action buttons */}

                    <Td className="text-right pr-4 flex items-center gap-3 justify-end">
                      {activeTab === "assigned" ? (
                        <>
                          <button
                            onClick={() => {
                              setSelectedLead(lead);
                              setIsEstimationOpen(true);
                            }}
                            className="p-2 rounded-md bg-[#E7F7ED] text-[#59AC78] hover:bg-[#D9F2E0] transition"
                          >
                            <Eye size={18} />
                          </button>
                          {/* <button
                          onClick={() => onEditLead(lead)}
                          className="p-2 rounded-md bg-[#E8F0FF] text-[#2A6EEA] hover:bg-[#D9E6FF] transition"
                        >
                          <Edit size={18} />
                        </button> */}
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => {
                              setSelectedLead(lead);
                              setIsEstimationOpen(true);
                            }}
                            className="p-2 rounded-md bg-[#E7F7ED] text-[#59AC78] hover:bg-[#D9F2E0] transition"
                          >
                            <Eye size={18} />
                          </button>
                          {/* <button
                          onClick={() => rejectLead(lead.id)}
                          className="p-2 rounded-md bg-[#FFEAEA] text-[#F44336] hover:bg-[#FFD9D9] transition"
                        >
                          <X size={18} />
                        </button> */}
                        </>
                      )}
                    </Td>
                  </tr>
                );
              })}

            </tbody>
          </table>
        </div>

        {sortedData.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={getTotalPages(sortedData.length)}
            totalItems={sortedData.length}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      {isModalOpen && selectedLead && (
        <LeadDetailsModal
          lead={selectedLead}
          onClose={() => setIsModalOpen(false)}
          onRefresh={() => {
            loadRequestLeads();
            loadAssignedLeads();
          }}
          showAlert={showAlert}
        />
      )}

      {isEstimationOpen && selectedLead && (
        <FinalEstimationPopup
          lead={selectedLead}
          onClose={() => setIsEstimationOpen(false)}
        />
      )}

      {/* CUSTOM ALERT/CONFIRM MODAL */}
      {modalConfig.show && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl animate-in fade-in zoom-in duration-300 overflow-hidden border border-white/20">
            <div className="p-8 text-center">
              <div className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg
                    ${modalConfig.type === 'success' ? 'bg-green-50 text-green-500' :
                  modalConfig.type === 'error' ? 'bg-red-50 text-red-500' :
                    modalConfig.type === 'warning' ? 'bg-amber-50 text-amber-500' :
                      'bg-blue-50 text-blue-500'}`}
              >
                {modalConfig.type === 'success' && <CheckCircle size={32} />}
                {modalConfig.type === 'error' && <AlertCircle size={32} />}
                {modalConfig.type === 'warning' && <AlertCircle size={32} />}
                {modalConfig.type === 'info' && <AlertCircle size={32} />}
              </div>
              <h3 className="text-xl font-bold text-[#154270] mb-2">{modalConfig.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{modalConfig.message}</p>
            </div>
            <div className="p-6 bg-gray-50/50 flex gap-3">
              <button
                onClick={modalConfig.onConfirm}
                className={`flex-1 py-3 px-4 rounded-2xl text-sm font-bold text-white shadow-xl hover:opacity-90 transition-all capitalize
                       ${modalConfig.type === 'error' ? 'bg-red-500' : 'bg-[#154270]'}`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- SUB COMPONENTS ---------------- */

const LeadDetailsModal = ({ lead, onClose, onRefresh, showAlert }) => {
  const [agents, setAgents] = useState([]);
  const [loadingAgents, setLoadingAgents] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    const fetchAgents = async () => {
      setLoadingAgents(true);
      try {
        let agentData = [];
        const cId = lead.countyId || lead.CountyId;

        // Try fetching by county first
        if (cId) {
          const res = await getAgentsByCountyId(cId);
          if (res.data?.isSuccess && Array.isArray(res.data.data) && res.data.data.length > 0) {
            agentData = res.data.data;
          }
        }

        // Fallback to all approved agents if no specific county agents found
        if (agentData.length === 0) {
          const resAll = await getAllRegisteredAgents();
          if (resAll.data?.isSuccess && Array.isArray(resAll.data.data)) {
            agentData = resAll.data.data;
          }
        }

        setAgents(agentData);
      } catch (err) {
        console.error("Failed to load agents", err);
      } finally {
        setLoadingAgents(false);
      }
    };

    fetchAgents();
  }, [lead]);

  const handleUpdate = async () => {
    if (!selectedAgentId) {
      onClose();
      return;
    }

    setIsAssigning(true);
    try {
      // Using assignCountyToAgent to match USER'S preferred API from previous steps
      const res = await assignCountyToAgent(selectedAgentId, lead.countyId || 0, 6);
      if (res.data?.isSuccess) {
        if (showAlert) showAlert("Success", "Agent assigned successfully!", "success");
        else alert("Agent assigned successfully!");

        if (onRefresh) onRefresh();
        onClose();
      } else {
        if (showAlert) showAlert("Assignment Failed", res.data?.message || "Unknown error", "error");
        else alert("Assignment failed: " + (res.data?.message || "Unknown error"));
      }
    } catch (error) {
      console.error("Assignment error:", error);
      if (showAlert) showAlert("Error", "Error assigning agent.", "error");
      else alert("Error assigning agent.");
    } finally {
      setIsAssigning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-800 text-center mb-6">Lead Details</h2>

          <div className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Name</label>
              <div className="w-full px-3 py-2 bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
                {lead.name}
              </div>
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
                <div className="w-full px-3 py-2 bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
                  {lead.email || "alexsmith@example.com"}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number</label>
                <div className="w-full px-3 py-2 bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
                  {lead.phone}
                </div>
              </div>
            </div>

            {/* County & Type */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">County</label>
                <div className="w-full px-3 py-2 bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
                  {lead.county || "Miami-Dade"}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Type</label>
                <div className="w-full px-3 py-2 bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
                  {lead.type || "Townhouse"}
                </div>
              </div>
            </div>

            {/* Best Time to Contact */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Best Time to Contact</label>
              <div className="w-full px-3 py-2 bg-gray-50 border-b border-gray-200 text-gray-600 text-sm">
                {lead.bestTime || "Morning (8 AM - 12 PM)"}
              </div>
            </div>

            {/* Notes */}
            {/* <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Notes</label>
              <div className="w-full px-3 py-2 bg-gray-50 border-b border-gray-200 text-gray-500 text-xs leading-relaxed">
                {lead.notes || "Looking for guidance on home insurance options for a new property & would like the detailed quote emailed before the call."}
              </div>
            </div> */}

            {/* Attached Quote */}
            {/* <div className="flex items-center justify-between p-3 border border-blue-100 rounded-lg bg-blue-50/30">
              <span className="text-sm font-medium text-[#2A6EEA]">Attached Quote</span>
              <Link size={16} className="text-[#2A6EEA]" />
            </div> */}

            {/* Assign Lead to */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Assign Lead to:</label>
              <div className="relative">
                <select
                  className="w-full appearance-none px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  disabled={loadingAgents}
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                >
                  {loadingAgents ? (
                    <option>Loading agents...</option>
                  ) : agents.length > 0 ? (
                    <>
                      <option value="">Select Agent</option>
                      {agents.map(agent => (
                        <option key={agent.AgentId || agent.id} value={agent.AgentId || agent.id}>
                          {agent.FirstName} {agent.LastName} ({agent.Email || agent.agentEmail || "N/A"})
                        </option>
                      ))}
                    </>
                  ) : (
                    <option value="">No agents available (Fallback to all failed)</option>
                  )}
                </select>
                <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Status & Outcome */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
                <div className="relative">
                  <select defaultValue={lead.status || "In Progress"} className="w-full appearance-none px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option>In Progress</option>
                    {/* <option>Completed</option>
                    <option>Canceled</option> */}
                  </select>
                  <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>
              <div>
                {/* <label className="block text-sm font-semibold text-gray-700 mb-1">Lead Outcome</label>
                <div className="relative">
                  <select defaultValue={lead.outcome || "In Progress"} className="w-full appearance-none px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option>In Progress</option>
                    <option>Converted</option>
                    <option>Unconverted</option>
                  </select>
                  <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div> */}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 mt-8">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 px-4 border border-gray-300 rounded-lg text-sm font-semibold text-[#154270] hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleUpdate}
              disabled={isAssigning}
              className="flex-1 py-2.5 px-4 bg-gradient-to-r from-[#154270] to-[#59AC78] text-white rounded-lg text-sm font-semibold shadow-md hover:opacity-90 transition disabled:opacity-70"
            >
              {isAssigning ? "Assigning..." : "OK"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Th = ({ children, sortable = false, onClick, className = "" }) => (
  <th
    onClick={sortable ? onClick : undefined}
    className={`text-left font-medium py-2.5 px-3 cursor-${sortable ? "pointer" : "default"
      } select-none ${className}`}
  >
    {children}
  </th>
);

const Td = ({ children, className = "" }) => (
  <td className={`py-2.5 px-3 text-gray-700 ${className}`}>{children}</td>
);
