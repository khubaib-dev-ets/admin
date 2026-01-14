// src/components/CountyManagement.jsx

import React, { useState, useEffect } from "react";
import axios from "axios";
import { Eye, Plus, X, RotateCcw, CheckCircle } from "lucide-react";
import { getAllCounties } from "../services/countyApi";

import { getAgentsByCountyId, assignCountyToAgent, getAllCountiesNotAssigned } from "../services/adminapi";
import { getAllRegisteredAgents } from "../services/agentApi";

export default function CountyManagement() {
  const [counties, setCounties] = useState([]);
  const [unassignedCounties, setUnassignedCounties] = useState([]);
  const [activeTab, setActiveTab] = useState("all"); // "all" or "unassigned"
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "" });
  const [loading, setLoading] = useState(false);
  const [unassignedLoading, setUnassignedLoading] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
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

  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(null);

  const [agentsCache, setAgentsCache] = useState({}); // Cache for table dropdowns

  const [newCountyLabel, setNewCountyLabel] = useState("");
  const [newCountyValue, setNewCountyValue] = useState("");
  const [newCountyPrice, setNewCountyPrice] = useState("");

  const [countyAgents, setCountyAgents] = useState([]);
  const [loadingAgents, setLoadingAgents] = useState(false);

  // For assigning new agents
  const [allAgents, setAllAgents] = useState([]);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [assigningLoading, setAssigningLoading] = useState(false);

  /* ------------------------------------------
     LOAD COUNTY DATA
  -------------------------------------------*/
  useEffect(() => {
    loadCounties();
    loadUnassignedCounties();
  }, []);

  useEffect(() => {
    setCurrentPage(1); // Reset to page 1 when tab changes
  }, [activeTab]);

  const paginateData = (data) => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return data.slice(startIndex, startIndex + itemsPerPage);
  };

  const PaginationUI = ({ current, total, onPageChange, totalItems, itemsPerPage }) => {
    const startIndex = (current - 1) * itemsPerPage;

    return (
      <div className="flex justify-between items-center px-6 py-4 border-t border-gray-100 bg-white rounded-b-xl">
        <p className="text-[12px] text-gray-500 font-medium tracking-wide">
          Showing {totalItems === 0 ? 0 : startIndex + 1} to{" "}
          {Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems}
        </p>

        <div className="flex gap-2.5">
          <button
            onClick={() => onPageChange(Math.max(current - 1, 1))}
            disabled={current === 1}
            className={`px-4 py-2 rounded-xl border text-[13px] font-bold transition-all duration-300
              ${current === 1
                ? "border-gray-100 text-gray-300 cursor-not-allowed bg-gray-50/50"
                : "border-[#84BC9C] text-[#154270] hover:bg-[#E7F7EC] cursor-pointer shadow-sm hover:shadow-md"
              }`}
          >
            Previous
          </button>

          {Array.from({ length: total }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`w-10 h-10 rounded-xl text-[14px] font-bold transition-all duration-300 border
                ${current === page
                  ? "bg-linear-to-r from-[#154270] to-[#59AC78] text-white border-transparent shadow-lg scale-105"
                  : "bg-white border-[#84BC9C] text-[#154270] hover:bg-[#E7F7EC] cursor-pointer hover:border-[#59AC78]"
                }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => onPageChange(Math.min(current + 1, total))}
            disabled={current === total || total === 0}
            className={`px-4 py-2 rounded-xl border text-[13px] font-bold transition-all duration-300
              ${current === total || total === 0
                ? "border-gray-100 text-gray-300 cursor-not-allowed bg-gray-50/50"
                : "border-[#84BC9C] text-[#59AC78] hover:bg-[#E7F7EC] cursor-pointer shadow-sm hover:shadow-md"
              }`}
          >
            Next
          </button>
        </div>
      </div>
    );
  };

  const loadUnassignedCounties = async () => {
    setUnassignedLoading(true);
    try {
      const res = await getAllCountiesNotAssigned();
      const rawData = res.data?.data || res.data;
      if (Array.isArray(rawData)) {
        setUnassignedCounties(rawData.map(item => ({
          id: item.CountyId || Math.random(),
          label: item.CountyName || item.CountyValue || "Unknown",
          value: item.CountyValue || ""
        })));
      }
    } catch (err) {
      console.error("Error fetching unassigned counties:", err);
    } finally {
      setUnassignedLoading(false);
    }
  };

  const loadCounties = async () => {
    setLoading(true);
    try {
      const res = await getAllCounties();
      console.log("Counties API Response:", res.data);

      const rawData = res.data?.data || res.data; // Handle both wrapped and unwrapped responses

      if (Array.isArray(rawData)) {
        const mapped = rawData.map(item => ({
          id: item.Id || item.id || item.CountyId || Math.random(),
          label: item.Label || item.name || item.CountyName || "Unknown County",
          value: item.Value || item.value || "",
          price: item.Price || item.price || 0,
          status: true
        }));

        setCounties(mapped);
      } else {
        console.warn("API did not return an array of counties", rawData);
      }
    } catch (err) {
      console.error("API Error fetching counties:", err);
      // fallback dummy data if API fails
      setCounties([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFetchAgentsForColumn = async (countyId) => {
    if (agentsCache[countyId]) return; // Already loaded or loading

    // Mark as loading
    setAgentsCache((prev) => ({ ...prev, [countyId]: "loading" }));

    try {
      const res = await getAgentsByCountyId(countyId);
      if (res.data?.isSuccess) {
        setAgentsCache((prev) => ({
          ...prev,
          [countyId]: res.data.data || [],
        }));
      } else {
        setAgentsCache((prev) => ({ ...prev, [countyId]: [] }));
      }
    } catch (error) {
      console.error("Error fetching agents for column:", error);
      setAgentsCache((prev) => ({ ...prev, [countyId]: [] })); // Error fallback
    }
  };

  useEffect(() => {
    if (showViewModal?.id) {
      fetchAgentsForCounty(showViewModal.id);
      loadAllAgents(); // Load all agents for the assignment dropdown
      setSelectedAgentId(""); // Reset selection
    } else {
      setCountyAgents([]);
    }
  }, [showViewModal]);

  const loadAllAgents = async () => {
    try {
      const res = await getAllRegisteredAgents();
      if (res.data?.isSuccess) {
        const rawAgents = res.data.data || [];
        // Normalize fields to ensure dropdown works correctly
        const normalized = rawAgents.map(a => ({
          ...a,
          id: a.Id || a.id || a.AgentId,
          firstName: a.FirstName || a.firstName || "Unknown",
          lastName: a.LastName || a.lastName || "",
          email: a.Email || a.email || "No Email"
        }));
        setAllAgents(normalized);
      }
    } catch (err) {
      console.error("Failed to load all agents", err);
    }
  };

  const handleAssignAgent = async () => {
    if (!selectedAgentId) {
      showAlert("Missing Agent", "Please select an agent to assign.", "warning");
      return;
    }

    setAssigningLoading(true);
    try {
      // Hardcoding assignedById as 6 based on screenshot/assumption, or fetch from user context if available
      const res = await assignCountyToAgent(selectedAgentId, showViewModal.id, 6);

      if (res.data?.isSuccess) {
        showAlert("Success", res.data.message || "County assigned successfully", "success");
        // Refresh the assigned agents list
        fetchAgentsForCounty(showViewModal.id);
        setSelectedAgentId("");
      } else {
        showAlert("Failed", "Assignment failed: " + (res.data?.message || "Unknown error"), "error");
      }
    } catch (err) {
      console.error("Error assigning agent:", err);
      showAlert("Error", "Error assigning agent.", "error");
    } finally {
      setAssigningLoading(false);
    }
  };

  const fetchAgentsForCounty = async (countyId) => {
    setLoadingAgents(true);
    try {
      const res = await getAgentsByCountyId(countyId);
      if (res.data?.isSuccess) {
        setCountyAgents(res.data.data || []);
      } else {
        setCountyAgents([]);
      }
    } catch (error) {
      console.error("Error fetching agents:", error);
      setCountyAgents([]);
    } finally {
      setLoadingAgents(false);
    }
  };

  /* ------------------------------------------
     SORTING FUNCTION
  -------------------------------------------*/
  const sortData = (key) => {
    let direction = "asc";

    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }

    const sorted = [...counties].sort((a, b) => {
      if (key === "price") {
        return direction === "asc" ? a.price - b.price : b.price - a.price;
      }

      if (typeof a[key] === "string") {
        return direction === "asc"
          ? a[key].localeCompare(b[key])
          : b[key].localeCompare(a[key]);
      }

      return direction === "asc" ? a[key] - b[key] : b[key] - a[key];
    });

    setCounties(sorted);
    setSortConfig({ key, direction });
  };

  /* ------------------------------------------
     ADD COUNTY
  -------------------------------------------*/
  const addCounty = async () => {
    if (!newCountyLabel.trim() || !newCountyPrice.trim()) {
      showAlert("Incomplete Form", "Please fill all fields before saving.", "warning");
      return;
    }

    try {
      await axios.post("https://yourapi.com/api/county/add", {
        name: newCountyLabel,
        price: newCountyPrice,
      });

      setShowAddModal(false);
      loadCounties();
    } catch {
      setCounties((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          label: newCountyLabel,
          value: newCountyLabel,
          price: Number(newCountyPrice),
          status: true,
        },
      ]);
      setShowAddModal(false);
    }
  };

  /* ------------------------------------------
     STATUS TOGGLE
  -------------------------------------------*/
  const toggleStatus = async (id) => {
    const updated = counties.map((c) =>
      c.id === id ? { ...c, status: !c.status } : c
    );
    setCounties(updated);

    try {
      await axios.put(`https://yourapi.com/api/county/status/${id}`);
    } catch {
      console.log("Local mode only");
    }
  };

  return (
    <div className="p-6">

      <div className="flex items-center justify-between mb-4">
        <div className="flex flex-col">
          <p className="text-[13px] font-medium text-[#154270]">
            County <span className="text-[#59AC78]">Management</span>
          </p>
          <div className="flex gap-4 mt-2 border-b border-gray-100">
            <button
              onClick={() => setActiveTab("all")}
              className={`pb-2 text-sm font-semibold transition-all relative ${activeTab === "all" ? "text-[#154270]" : "text-gray-400 hover:text-gray-600"}`}
            >
              All Counties
              {activeTab === "all" && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#154270]" />}
            </button>
            <button
              onClick={() => setActiveTab("unassigned")}
              className={`pb-2 text-sm font-semibold transition-all relative ${activeTab === "unassigned" ? "text-[#154270]" : "text-gray-400 hover:text-gray-600"}`}
            >
              UnPurchased Counties
              {activeTab === "unassigned" && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#154270]" />}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={activeTab === "all" ? loadCounties : loadUnassignedCounties}
            disabled={loading || unassignedLoading}
            className={`inline-flex items-center gap-2 border border-[#2A6EEA] text-[#2A6EEA] px-4 py-2 rounded-md text-sm hover:bg-blue-50 transition ${(loading || unassignedLoading) ? 'opacity-50' : ''}`}
          >
            <RotateCcw size={16} className={(loading || unassignedLoading) ? 'animate-spin' : ''} />
            {(loading || unassignedLoading) ? 'Fetching...' : 'Refresh'}
          </button>

          {/* <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 bg-[#2A6EEA] text-white px-4 py-2 rounded-md text-sm hover:bg-blue-600 transition"
          >
            <Plus size={16} /> Add County
          </button> */}
        </div>
      </div>

      {/* CARD */}
      <div className="bg-white border border-[#E3EDF7] rounded-xl shadow-sm">

        {/* TITLE */}
        <div className="px-5 py-4 border-b border-[#E3EDF7]">
          <h3 className="text-[15px] font-semibold text-[#1F2933]">County List</h3>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">

            {/* HEADER WITH SORT ICONS */}
            <thead className="bg-[#EDF6FF] text-[#6B7A8C] text-[12px]">
              <tr className="h-11">

                {/* S No. */}
                <th
                  className="px-6 text-left cursor-pointer select-none"
                  onClick={() => sortData("id")}
                >
                  <div className="flex items-center gap-2">
                    S No.
                    <img
                      src="https://img.icons8.com/ios-glyphs/16/9CA3AF/sort.png"
                      alt="sort"
                    />
                  </div>
                </th>

                {/* County Label */}
                <th
                  className="px-6 text-left cursor-pointer select-none"
                  onClick={() => sortData("label")}
                >
                  <div className="flex items-center gap-2">
                    County Label
                    <img
                      src="https://img.icons8.com/ios-glyphs/16/9CA3AF/sort.png"
                      alt="sort"
                    />
                  </div>
                </th>


                {/* Price */}
                {activeTab === "all" && (
                  <th
                    className="px-6 text-left cursor-pointer select-none"
                    onClick={() => sortData("price")}
                  >
                    <div className="flex items-center gap-2">
                      Price/Month
                      <img
                        src="https://img.icons8.com/ios-glyphs/16/9CA3AF/sort.png"
                        alt="sort"
                      />
                    </div>
                  </th>
                )}

                {/* Status */}
                {/* Agents */}



                {/* Status */}
                {activeTab === "unassigned" && (
                  <th
                    className="px-6 text-left cursor-pointer select-none"
                    onClick={() => sortData("status")}
                  >
                    <div className="flex items-center gap-2">
                      Status
                      <img
                        src="https://img.icons8.com/ios-glyphs/16/9CA3AF/sort.png"
                        alt="sort"
                      />
                    </div>
                  </th>
                )}

                {/* <th className="px-6 text-left">Actions</th> */}
              </tr>
            </thead>

            {/* BODY */}
            <tbody>
              {activeTab === "all" ? (
                loading ? (
                  <tr><td colSpan={5} className="py-8 text-center text-gray-400">Loading counties...</td></tr>
                ) : counties.length === 0 ? (
                  <tr><td colSpan={5} className="py-8 text-center text-gray-400">No counties found.</td></tr>
                ) : (
                  paginateData(counties).map((c, index) => (
                    <tr key={c.id} className="h-[64px] border-t border-[#EEF2F7] hover:bg-[#FAFCFF]">
                      <td className="px-6 text-[13px] text-[#4B5563]">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                      <td className="px-6 text-[13px] text-[#111827] font-medium">{c.label}</td>
                      <td className="px-6 text-[13px] text-[#59AC78] font-bold">${Number(c.price).toLocaleString()}</td>
                      {/* <td className="px-6">
                        <button
                          onClick={() => toggleStatus(c.id)}
                          className={`relative inline-flex h-5 w-10 rounded-full border transition ${c.status ? "bg-[#2A6EEA] border-[#2A6EEA]" : "bg-red-500 border-red-500"}`}
                        >
                          <span className={`absolute h-[14px] w-[14px] rounded-full bg-white shadow transform transition ${c.status ? "translate-x-5" : "translate-x-1"}`}></span>
                        </button>
                      </td> */}
                      {/* <td className="px-6">
                        <button onClick={() => setShowViewModal(c)} className="h-8 w-8 bg-[#E7F7EC] rounded-full flex items-center justify-center text-[#36A36A] hover:bg-[#DFF2E5]">
                          <Eye size={16} />
                        </button>
                      </td> */}
                    </tr>
                  ))
                )
              ) : (
                unassignedLoading ? (
                  <tr><td colSpan={4} className="py-8 text-center text-gray-400">Loading unassigned...</td></tr>
                ) : unassignedCounties.length === 0 ? (
                  <tr><td colSpan={4} className="py-8 text-center text-gray-400">No unassigned counties found.</td></tr>
                ) : (
                  paginateData(unassignedCounties).map((c, index) => (
                    <tr key={c.id} className="h-[64px] border-t border-[#EEF2F7] hover:bg-[#FAFCFF]">
                      <td className="px-6 text-[13px] text-[#4B5563]">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                      <td className="px-6 text-[13px] text-[#111827] font-medium">{c.label}</td>
                      <td className="px-6 text-gray-400">Unassigned</td>
                      {/* <td className="px-6">
                        <button onClick={() => setShowViewModal(c)} className="h-8 w-8 bg-[#E7F7EC] rounded-full flex items-center justify-center text-[#36A36A] hover:bg-[#DFF2E5]">
                          <Eye size={16} />
                        </button>
                      </td> */}
                    </tr>
                  ))
                )
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION UI */}
        {(activeTab === "all" ? counties.length : unassignedCounties.length) > itemsPerPage && (
          <PaginationUI
            current={currentPage}
            total={Math.ceil((activeTab === "all" ? counties.length : unassignedCounties.length) / itemsPerPage)}
            onPageChange={setCurrentPage}
            totalItems={activeTab === "all" ? counties.length : unassignedCounties.length}
            itemsPerPage={itemsPerPage}
          />
        )}
      </div>

      {/* ADD MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-8">
              <h2 className="text-2xl font-bold text-gray-800 text-center mb-8">Add County</h2>

              <div className="space-y-6">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">County Label</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    placeholder="e.g. Alachua County"
                    value={newCountyLabel}
                    onChange={(e) => setNewCountyLabel(e.target.value)}
                  />
                </div>

                {/* Price & Status */}
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Price / Month</label>
                    <input
                      type="number"
                      className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      placeholder="Amount"
                      value={newCountyPrice}
                      onChange={(e) => setNewCountyPrice(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
                    <div className="relative">
                      <select
                        className="w-full appearance-none px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      >
                        <option>Active</option>
                        <option>Inactive</option>
                      </select>
                      <img
                        src="https://img.icons8.com/ios-glyphs/16/9CA3AF/expand-arrow.png"
                        className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                        alt=""
                      />
                    </div>
                  </div>
                </div>

                {/* Stripe Product ID */}
                {/* <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Stripe Product ID</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    placeholder="prod_..."
                  />
                </div> */}

                {/* Stripe Price ID */}
                {/* <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Stripe Price ID</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    placeholder="price_..."
                  />
                </div> */}
              </div>

              {/* Actions */}
              <div className="flex gap-4 mt-10">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 px-4 border border-[#154270] rounded-xl text-sm font-semibold text-[#154270] hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={addCounty}
                  className="flex-1 py-3 px-4 bg-linear-to-r from-[#154270] to-[#59AC78] text-white rounded-xl text-sm font-semibold shadow-md hover:opacity-90 transition"
                >
                  Save County
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW/EDIT MODAL */}
      {showViewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-8">
              <h2 className="text-2xl font-bold text-gray-800 text-center mb-8">County Form</h2>

              <div className="space-y-6">
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">County Label</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    defaultValue={showViewModal.label}
                  />
                </div>

                {/* Price & Status */}
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Price / Month</label>
                    <input
                      type="text"
                      className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      defaultValue={`$ ${showViewModal.price}`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
                    <div className="relative">
                      <select
                        defaultValue={showViewModal.status ? "Active" : "Inactive"}
                        className="w-full appearance-none px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      >
                        <option>Active</option>
                        <option>Inactive</option>
                      </select>
                      <img
                        src="https://img.icons8.com/ios-glyphs/16/9CA3AF/expand-arrow.png"
                        className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                        alt=""
                      />
                    </div>
                  </div>
                </div>

                {/* Stripe Product ID */}
                {/* <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Stripe Product ID</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    defaultValue={showViewModal.stripeProductId || "prod_MiamiDade123"}
                  />
                </div> */}

                {/* Stripe Price ID */}
                {/* <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Stripe Price ID</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    defaultValue={showViewModal.stripePriceId || "price_MiamiDade001"}
                  />
                </div> */}

                {/* Assigned Agents Dropdown */}
                {/* <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Assigned Agents</label>
                  <div className="relative">
                    <select
                      className="w-full appearance-none px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      disabled={loadingAgents}
                    >
                      {loadingAgents ? (
                        <option>Loading agents...</option>
                      ) : countyAgents.length > 0 ? (
                        <>
                          <option value="">View Assigned Agents ({countyAgents.length})</option>
                          {countyAgents.map((agent) => (
                            <option key={agent.AgentId || agent.id} value={agent.AgentId || agent.id}>
                              {agent.FirstName} {agent.LastName}
                            </option>
                          ))}
                        </>
                      ) : (
                        <option>No agents assigned</option>
                      )}
                    </select>
                    <img
                      src="https://img.icons8.com/ios-glyphs/16/9CA3AF/expand-arrow.png"
                      className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                      alt=""
                    />
                  </div>
                </div> */}
              </div>

              {/* Assign New Agent Section */}
              {/* <div className="pt-4 border-t border-gray-100 mt-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Assign New Agent</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <select
                      className="w-full appearance-none px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      value={selectedAgentId}
                      onChange={(e) => setSelectedAgentId(e.target.value)}
                    >
                      <option value="">Select Agent to Assign</option>
                      {allAgents.map((agent) => (
                        <option key={agent.id} value={agent.id}>
                          {agent.firstName} {agent.lastName} ({agent.email})
                        </option>
                      ))}
                    </select>
                    <img
                      src="https://img.icons8.com/ios-glyphs/16/9CA3AF/expand-arrow.png"
                      className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                      alt=""
                    />
                  </div>
                  <button
                    onClick={handleAssignAgent}
                    disabled={assigningLoading}
                    className="px-4 py-2 bg-linear-to-r from-[#154270] to-[#59AC78] text-white rounded-xl text-sm font-semibold shadow-md hover:opacity-90 transition disabled:opacity-50"
                  >
                    {assigningLoading ? "Assigning..." : "Assign Agent"}
                  </button>
                </div>
              </div> */}

              {/* Actions */}
              <div className="flex gap-4 mt-10">
                <button
                  onClick={() => setShowViewModal(null)}
                  className="flex-1 py-3 px-4 border border-[#154270] rounded-xl text-sm font-semibold text-[#154270] hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowViewModal(null)}
                  className="flex-1 py-3 px-4 bg-linear-to-r from-[#154270] to-[#59AC78] text-white rounded-xl text-sm font-semibold shadow-md hover:opacity-90 transition"
                >
                  Save Changes
                </button>
              </div>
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
                {(modalConfig.type === 'error' || modalConfig.type === 'warning') ? <X size={32} /> :
                  modalConfig.type !== 'success' && <CheckCircle size={32} />}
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
                {modalConfig.showCancel ? 'Confirm' : 'OK'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
