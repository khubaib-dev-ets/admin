import React, { useState, useEffect } from "react";
import { Eye, RotateCcw, Trash2, Mail, Send, X, CheckCircle, AlertCircle } from "lucide-react";
import {
  getAllRegisteredAgents,
  deleteUnRegisteredAgent,
  deleteRegisteredAgent,
  getAllUnregisteredAgents,
  sendEmailToRegisterAgent,
} from "../services/agentApi";
import axios from "axios";

export default function AgentManagement({ onViewAgent }) {
  const [activeTab, setActiveTab] = useState("agents");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [searchTerm, setSearchTerm] = useState("");

  const [agents, setAgents] = useState([]);
  const [unregisteredAgents, setUnregisteredAgents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [unregLoading, setUnregLoading] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailData, setEmailData] = useState({ to: "", subject: "Welcome to FIE Portal", message: "" });
  const [isSending, setIsSending] = useState(false);
  const [emailError, setEmailError] = useState("");

  // Pagination States
  const [currentPageRegistered, setCurrentPageRegistered] = useState(1);
  const [currentPageUnregistered, setCurrentPageUnregistered] = useState(1);
  const [itemsPerPage] = useState(10);

  // Custom Modal State
  const [modalConfig, setModalConfig] = useState({
    show: false,
    type: "info", // "info", "success", "warning", "error"
    title: "",
    message: "",
    onConfirm: null,
    showCancel: false
  });

  /* ---------------- LOAD AGENTS ---------------- */
  const loadAgents = async () => {
    setLoading(true);
    try {
      const res = await getAllRegisteredAgents();
      let fetched = [];
      if (res.data?.isSuccess && Array.isArray(res.data.data)) {
        fetched = res.data.data;
      }

      const mapped = fetched.map(item => {
        // Try multiple possible date fields
        const dateValue = item.CreatedAt || item.createdAt || item.CreatedDate || item.JoinedDate || item.RegisteredDate;
        let formattedDate = "N/A";
        let timestamp = 0;

        if (dateValue) {
          try {
            const date = new Date(dateValue);
            if (!isNaN(date.getTime())) {
              formattedDate = date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              });
              timestamp = date.getTime();
            }
          } catch (err) {
            console.error("Date parsing error for agent:", item, err);
          }
        }

        return {
          ...item,
          id: item.Id || item.AgentId,
          name: `${item.FirstName} ${item.LastName}`,
          email: item.Email,
          counties: item.Counties || "N/A",
          phone: item.Phone || "N/A",
          license: item.LicenseNumber || "N/A",
          agency: item.AgencyName || "N/A",
          status:
            item.Active === true || item.Active === 1
              ? "Active"
              : "Inactive",
          joined: formattedDate,
          joinedTimestamp: timestamp
        };
      });

      // Sort newest first by default
      const sortedMapped = mapped.sort((a, b) => b.joinedTimestamp - a.joinedTimestamp);

      setAgents(sortedMapped);
    } catch (err) {
      console.error("Failed to fetch agents:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadUnregisteredAgents = async () => {
    setUnregLoading(true);
    try {
      const res = await getAllUnregisteredAgents();
      let fetched = [];
      if (res.data?.isSuccess && Array.isArray(res.data.data)) {
        fetched = res.data.data;
      }

      const mapped = fetched.map(item => {
        // Try multiple possible date fields
        const dateValue = item.CreatedDate || item.createdDate || item.CreatedAt || item.JoinedDate || item.RegisteredDate;
        let formattedDate = "N/A";
        let timestamp = 0;

        if (dateValue) {
          try {
            const date = new Date(dateValue);
            if (!isNaN(date.getTime())) {
              formattedDate = date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              });
              timestamp = date.getTime();
            }
          } catch (err) {
            console.error("Date parsing error for unregistered agent:", item, err);
          }
        }

        return {
          ...item,
          id: item.Id || item.AgentId || item.id,
          name: item.FirstName ? `${item.FirstName} ${item.LastName}` : (item.Name || "Unknown"),
          email: item.Email,
          phone: item.Phone || "N/A",
          address: item.Address || "",
          city: item.City || "",
          state: item.State || "",
          zip: item.ZipCode || "",
          source: item.Source || "Web",
          date: formattedDate,
          dateTimestamp: timestamp
        };
      });

      // Sort newest first by default
      const sortedMapped = mapped.sort((a, b) => b.dateTimestamp - a.dateTimestamp);

      setUnregisteredAgents(sortedMapped);
    } catch (err) {
      console.error("Failed to fetch unregistered agents:", err);
    } finally {
      setUnregLoading(false);
    }
  };

  useEffect(() => {
    loadAgents();
    loadUnregisteredAgents();
  }, []);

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

  const showConfirm = (title, message, onConfirm) => {
    setModalConfig({
      show: true,
      title,
      message,
      type: "warning",
      showCancel: true,
      onConfirm: () => {
        onConfirm();
        setModalConfig(prev => ({ ...prev, show: false }));
      }
    });
  };

  const handleDeleteRegistered = (id) => {
    showConfirm(
      "Delete Agent",
      "Are you sure you want to delete this registered agent? This action cannot be undone.",
      async () => {
        try {
          const res = await deleteRegisteredAgent(id);
          if (res.data?.isSuccess || res.status === 200) {
            showAlert("Success", "Agent deleted successfully", "success");
            loadAgents();
          }
        } catch (err) {
          console.error("Error deleting agent", err);
          showAlert("Error", "Failed to delete agent", "error");
        }
      }
    );
  };

  const handleDeleteUnregistered = (id) => {
    showConfirm(
      "Delete Agent",
      "Are you sure you want to delete this unassigned agent?",
      async () => {
        try {
          const res = await deleteUnRegisteredAgent(id);
          if (res.data?.isSuccess || res.status === 200) {
            showAlert("Success", "Agent deleted successfully", "success");
            loadUnregisteredAgents();
          }
        } catch (err) {
          console.error("Error deleting agent", err);
          showAlert("Error", "Failed to delete agent", "error");
        }
      }
    );
  };

  const handleOpenEmailModal = (agent) => {
    setEmailData({
      to: agent.email,
      subject: "Action Required: Complete Your Registration",
      message: `Hi ${agent.name},\n\nPlease complete your registration on the FIE Portal to start receiving leads.`
    });
    setEmailError("");
    setShowEmailModal(true);
  };

  const handleSendEmail = async () => {
    if (!emailData.message.trim()) {
      showAlert("Invalid Message", "Please enter a message before sending.", "warning");
      return;
    }
    setEmailError("");
    setIsSending(true);
    try {
      const res = await sendEmailToRegisterAgent(emailData.to, emailData.subject, emailData.message);
      if (res.data?.isSuccess || res.data?.issuccess) {
        showAlert("Email Sent", `The registration email was successfully sent to ${emailData.to}.`, "success");
        setShowEmailModal(false);
      } else {
        throw new Error(res.data?.message || "The email could not be delivered at this time.");
      }
    } catch (err) {
      console.error("Failed to send email", err);
      // Show the big error popup as requested
      showAlert("Email Failed", err.message || "Failed to send email. Please check your connection and try again.", "error");
      setEmailError(err.message || "Email delivery failed.");
    } finally {
      setIsSending(false);
    }
  };

  /* ---------------- UPDATE AGENT STATUS ---------------- */
  const handleAgentStatusChange = async (agentId, newStatus) => {
    try {
      await axios.post(
        "/api/Admin/UpdateAgentActiveStatus",
        null,
        {
          params: {
            agentId,
            isActive: newStatus === "Active",
          },
        }
      );

      setAgents(prev =>
        prev.map(a =>
          a.id === agentId ? { ...a, status: newStatus } : a
        )
      );
      showAlert("Status Updated", `Agent status changed to ${newStatus}`, "success");
    } catch (error) {
      console.error("Failed to update agent status", error);
      showAlert("Update Failed", "Failed to update agent status", "error");
    }
  };

  /* ---------------- SORTING ---------------- */
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortData = (data) => {
    const filtered = data.filter(item =>
      (item.name && item.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.email && item.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (!sortConfig.key) return filtered;
    return [...filtered].sort((a, b) => {
      let A = a[sortConfig.key] || "";
      let B = b[sortConfig.key] || "";

      // Special handling for date columns
      if (sortConfig.key === "joined" || sortConfig.key === "date") {
        A = a.joinedTimestamp || a.dateTimestamp || 0;
        B = b.joinedTimestamp || b.dateTimestamp || 0;
      }

      if (sortConfig.direction === "asc") {
        return A > B ? 1 : A < B ? -1 : 0;
      } else {
        return A < B ? 1 : A > B ? -1 : 0;
      }
    });
  };

  const SortIcon = ({ columnKey }) =>
    sortConfig.key !== columnKey
      ? <span className="ml-1 text-gray-300 pointer-events-none">▲▼</span>
      : <span className="ml-1 text-[#2A6EEA] pointer-events-none">{sortConfig.direction === "asc" ? "▲" : "▼"}</span>;

  /* ---------------- PAGINATION ---------------- */
  const paginateData = (data, currentPage) => {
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

  /* ------------------------ MAIN RETURN ------------------------ */
  return (
    <div className="bg-[#F5F7FB] min-h-full p-4 lg:p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-[#154270]">
            Agent <span className="text-[#59AC78]">Management</span>
          </h2>
          <p className="text-gray-500 text-sm mt-1">Manage and monitor insurance agents</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("agents")}
          className={`pb-3 px-1 text-sm font-medium transition-all relative ${activeTab === "agents" ? "text-[#154270]" : "text-gray-400 hover:text-gray-600"
            }`}
        >
          Registered Agents
          {activeTab === "agents" && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#154270]" />}
        </button>
        <button
          onClick={() => setActiveTab("unregistered")}
          className={`pb-3 px-1 text-sm font-medium transition-all relative ${activeTab === "unregistered" ? "text-[#154270]" : "text-gray-400 hover:text-gray-600"
            }`}
        >
          Un Registered Agents
          {activeTab === "unregistered" && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#154270]" />}
        </button>
      </div>

      {activeTab === "agents" ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 flex justify-between items-center border-b border-gray-50">
            <h3 className="font-semibold text-[#154270]">Active Insurance Agents</h3>

            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Search Agent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#2A6EEA] w-64"
              />
              <button
                onClick={loadAgents}
                disabled={loading}
                className="flex items-center gap-2 text-[#2A6EEA] hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium border border-blue-100"
              >
                <RotateCcw size={14} className={loading ? "animate-spin" : ""} />
                Refresh
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50/50 text-gray-600 text-left border-b border-gray-100">
                  <Th className="pl-6">S No.</Th>
                  <Th sortable onClick={() => handleSort("name")}>Agent <SortIcon columnKey="name" /></Th>
                  <Th>Email</Th>
                  <Th>Phone</Th>
                  <Th>Status</Th>
                  <Th className=" pr-20 text-center justify-end mr-20 space-x-20">Actions</Th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr><td colSpan="6" className="py-10 text-center text-gray-400">Loading agents...</td></tr>
                ) : agents.length === 0 ? (
                  <tr><td colSpan="6" className="py-10 text-center text-gray-400">No registered agents found.</td></tr>
                ) : (
                  paginateData(sortData(agents), currentPageRegistered).map((a, index) => {
                    const globalIndex = (currentPageRegistered - 1) * itemsPerPage + index + 1;
                    return (
                      <tr key={a.id} className="hover:bg-gray-50/50 transition-colors group">
                        <Td className="pl-6">{globalIndex}</Td>
                        <Td className="font-medium text-gray-900">{a.name}</Td>
                        <Td>{a.email}</Td>
                        <Td>{a.phone}</Td>
                        <Td>
                          <select
                            value={a.status}
                            onChange={(e) => handleAgentStatusChange(a.id, e.target.value)}
                            className={`px-3 py-1 text-xs font-medium rounded-full border cursor-pointer outline-none transition-all
                              ${a.status === "Active"
                                ? "bg-green-50 text-green-600 border-green-100"
                                : "bg-red-50 text-red-600 border-red-100"
                              }`}
                          >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                          </select>
                        </Td>
                        {/* sarim action fix */}
                        <Td className="text-left pr-6">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => onViewAgent(a)}
                              title="View Details"
                              className="p-2 rounded-lg bg-blue-50 text-[#2A6EEA] hover:bg-blue-100 transition-colors"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteRegistered(a.id)}
                              title="Delete Agent"
                              className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </Td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {!loading && agents.length > 0 && (
            <Pagination
              currentPage={currentPageRegistered}
              totalPages={getTotalPages(agents.length)}
              totalItems={agents.length}
              onPageChange={setCurrentPageRegistered}
            />
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 flex justify-between items-center border-b border-gray-50">
            <h3 className="font-semibold text-[#154270]">Un Registered Agents</h3>
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Search Agent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#2A6EEA] w-64"
              />
              <button
                onClick={loadUnregisteredAgents}
                disabled={unregLoading}
                className="flex items-center gap-2 text-[#2A6EEA] hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium border border-blue-100"
              >
                <RotateCcw size={14} className={unregLoading ? "animate-spin" : ""} />
                Refresh
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50/50 text-gray-600 text-left border-b border-gray-100">
                  <Th className="pl-6">S No.</Th>
                  <Th sortable onClick={() => handleSort("name")}>Name <SortIcon columnKey="name" /></Th>
                  <Th>Email</Th>
                  <Th>Phone</Th>
                  <Th>Location</Th>
                  <Th className=" pr-20 text-center justify-end mr-20 space-x-20">Actions</Th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {unregLoading ? (
                  <tr><td colSpan="6" className="py-10 text-center text-gray-400">Loading unassigned agents...</td></tr>
                ) : unregisteredAgents.length === 0 ? (
                  <tr><td colSpan="6" className="py-10 text-center text-gray-400">No unassigned agents found.</td></tr>
                ) : (
                  paginateData(sortData(unregisteredAgents), currentPageUnregistered).map((a, index) => {
                    const globalIndex = (currentPageUnregistered - 1) * itemsPerPage + index + 1;
                    return (
                      <tr key={a.id} className="hover:bg-gray-50/50 transition-colors">
                        <Td className="pl-6">{globalIndex}</Td>
                        <Td className="font-medium text-gray-900">{a.name}</Td>
                        <Td>{a.email}</Td>
                        <Td>{a.phone}</Td>
                        <Td>{a.city && a.state ? `${a.city}, ${a.state} ${a.zip}` : "N/A"}</Td>
                        <Td className="text-left pr-6">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleOpenEmailModal(a)}
                              title="Send Email"
                              className="p-2 rounded-lg bg-blue-50 text-[#2A6EEA] hover:bg-blue-100 transition-colors"
                            >
                              <Mail size={16} />
                            </button>
                            <button
                              onClick={() => handleDeleteUnregistered(a.id)}
                              title="Delete Agent"
                              className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </Td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {!unregLoading && unregisteredAgents.length > 0 && (
            <Pagination
              currentPage={currentPageUnregistered}
              totalPages={getTotalPages(unregisteredAgents.length)}
              totalItems={unregisteredAgents.length}
              onPageChange={setCurrentPageUnregistered}
            />
          )}
        </div>
      )}

      {/* Email Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-200 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <Mail className="text-[#2A6EEA]" size={20} />
                </div>
                <h3 className="text-lg font-bold text-[#154270]">Send Email</h3>
              </div>
              <button
                onClick={() => setShowEmailModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Recipient</label>
                <input
                  type="text"
                  disabled
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-gray-600 text-sm"
                  value={emailData.to}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Subject</label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2A6EEA]"
                  value={emailData.subject}
                  onChange={(e) => setEmailData({ ...emailData, subject: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Message</label>
                <textarea
                  rows="5"
                  className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2A6EEA] resize-none"
                  placeholder="Type your message here..."
                  value={emailData.message}
                  onChange={(e) => {
                    setEmailData({ ...emailData, message: e.target.value });
                    if (emailError) setEmailError("");
                  }}
                />
              </div>

              {emailError && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                  <AlertCircle className="text-red-500 shrink-0" size={18} />
                  <p className="text-xs font-medium text-red-600 leading-tight">{emailError}</p>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex gap-3">
              <button
                onClick={() => setShowEmailModal(false)}
                className="flex-1 py-2.5 px-4 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-white transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSendEmail}
                disabled={isSending}
                className="flex-1 py-2.5 px-4 bg-gradient-to-r from-[#154270] to-[#2A6EEA] text-white rounded-xl text-sm font-semibold shadow-md hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSending ? (
                  <>
                    <RotateCcw size={16} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Send Message
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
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
              {modalConfig.showCancel && (
                <button
                  onClick={() => setModalConfig(prev => ({ ...prev, show: false }))}
                  className="flex-1 py-3 px-4 border border-gray-200 rounded-2xl text-sm font-bold text-gray-500 hover:bg-white transition-all capitalize"
                >
                  Cancel
                </button>
              )}
              <button
                onClick={modalConfig.onConfirm}
                className={`flex-1 py-3 px-4 rounded-2xl text-sm font-bold text-white shadow-xl hover:opacity-90 transition-all capitalize
                       ${modalConfig.type === 'error' ? 'bg-red-500' : 'bg-[#154270]'}`}
              >
                Ok
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------ Subcomponents ---------- */
const Th = ({ children, sortable = false, onClick }) => (
  <th
    onClick={sortable ? onClick : undefined}
    className={`text-left font-medium py-2.5 px-3 ${sortable ? "cursor-pointer" : ""}`}
  >
    {children}
  </th>
);

const Td = ({ children, className = "" }) => (
  <td className={`py-2.5 px-3 text-gray-700 ${className}`}>{children}</td>
);