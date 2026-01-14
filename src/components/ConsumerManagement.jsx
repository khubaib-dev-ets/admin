import React, { useState, useEffect } from "react";
import { Eye, RotateCcw, CheckCircle, AlertCircle, X } from "lucide-react";
import ConsumerDetailed from "./ConsumerDetailed";
import { listConsumers, updateConsumerStatus } from "../services/adminapi";

export default function ConsumerManagement() {
  const [sortConfig, setSortConfig] = useState({ key: "joined", direction: "desc" });
  const [selectedConsumer, setSelectedConsumer] = useState(null);
  const [consumers, setConsumers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  // Custom Modal State
  const [modalConfig, setModalConfig] = useState({
    show: false,
    type: "info",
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

  useEffect(() => {
    fetchConsumers();
  }, []);

  const fetchConsumers = async () => {
    setLoading(true);
    try {
      const res = await listConsumers();
      if (res.data?.isSuccess) {
        const mapped = (res.data.data || []).map(c => {
          // Try multiple possible date fields
          const dateValue = c.CreatedAt || c.createdAt || c.CreatedDate || c.JoinedDate || c.RegisteredDate;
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
              console.error("Date parsing error for consumer:", c, err);
            }
          }

          // Flexible ID detection
          const findKey = (obj, keyPart) => Object.keys(obj).find(k => k.toLowerCase().includes(keyPart.toLowerCase()));
          const idKey = findKey(c, "id") || findKey(c, "user") || "Id";

          return {
            id: c[idKey] || c.Id || c.UserId || c.userId || c.id || "unknown",
            raw: c,
            name: `${c.FirstName || ""} ${c.LastName || ""}`.trim() || "Unknown",
            email: c.Email || "N/A",
            phone: c.PhoneNo || c.Phone || "N/A",
            status: c.IsActive === true || c.isActive === true ? "Active" : "Inactive",
            joined: formattedDate,
            joinedTimestamp: timestamp
          };
        });

        // Sort newest first by default
        const sortedMapped = mapped.sort((a, b) => b.joinedTimestamp - a.joinedTimestamp);

        setConsumers(sortedMapped);
      }
    } catch (err) {
      console.error("Failed to fetch consumers:", err);
      showAlert("Error", "Failed to load consumers. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (consumerId, newStatus) => {
    if (!consumerId || consumerId === "unknown") {
      showAlert("Error", "Cannot update: Consumer ID is missing.", "error");
      return;
    }

    try {
      const isActive = newStatus === "Active";
      const response = await updateConsumerStatus(consumerId, isActive);

      if (response.data?.isSuccess || response.status === 200) {
        setConsumers(prev =>
          prev.map(c =>
            c.id === consumerId ? { ...c, status: newStatus } : c
          )
        );
        showAlert("Success", `Status changed to ${newStatus}`, "success");
      } else {
        throw new Error(response.data?.message || "Update failed");
      }
    } catch (error) {
      console.error("Status update failed:", error);
      const msg = error.response?.data?.message || error.message || "Failed to update status";
      showAlert("Error", msg, "error");
    }
  };

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const filteredData = consumers.filter(item =>
    item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortConfig.key) return 0;

    let A = a[sortConfig.key];
    let B = b[sortConfig.key];

    // Special handling for date column
    if (sortConfig.key === "joined") {
      A = a.joinedTimestamp || 0;
      B = b.joinedTimestamp || 0;
    }

    if (sortConfig.direction === "asc") {
      return A > B ? 1 : A < B ? -1 : 0;
    } else {
      return A < B ? 1 : A > B ? -1 : 0;
    }
  });

  const totalItems = sortedData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = sortedData.slice(startIndex, startIndex + itemsPerPage);

  const SortIcon = ({ columnKey }) =>
    sortConfig.key !== columnKey
      ? <span className="ml-1 text-gray-300">▲▼</span>
      : <span className="ml-1 text-[#2A6EEA]">{sortConfig.direction === "asc" ? "▲" : "▼"}</span>;

  if (selectedConsumer) {
    return (
      <ConsumerDetailed
        consumer={selectedConsumer}
        onBack={() => setSelectedConsumer(null)}
      />
    );
  }

  return (
    <div className="bg-[#F5F7FB] min-h-full p-4">
      <h2 className="text-lg font-semibold text-[#154270] mb-6">
        Consumer <span className="text-[#59AC78]">Management</span>
      </h2>

      <div className="bg-white rounded-xl p-5 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-gray-800">Consumers</h3>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Search Consumer"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#2A6EEA] w-64"
            />
            <button
              onClick={fetchConsumers}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 text-sm border border-[#2A6EEA] text-[#2A6EEA] rounded-md hover:bg-blue-50"
            >
              <RotateCcw size={16} className={loading ? "animate-spin" : ""} />
              {loading ? "Fetching..." : "Refresh"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm border-collapse">
            <thead className="bg-[#EDF6FF] border-b text-gray-600">
              <tr>
                <th className="text-left font-medium py-2.5 px-3">S No.</th>
                <th className="text-left font-medium py-2.5 px-3 cursor-pointer" onClick={() => handleSort("name")}>
                  Consumer <SortIcon columnKey="name" />
                </th>
                <th className="text-left font-medium py-2.5 px-3 cursor-pointer" onClick={() => handleSort("email")}>
                  Email <SortIcon columnKey="email" />
                </th>
                <th className="text-left font-medium py-2.5 px-3 cursor-pointer" onClick={() => handleSort("phone")}>
                  Phone <SortIcon columnKey="phone" />
                </th>
                <th className="text-left font-medium py-2.5 px-3">Status</th>
                <th className="text-left font-medium py-2.5 px-3 cursor-pointer" onClick={() => handleSort("joined")}>
                  Joined On <SortIcon columnKey="joined" />
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {paginatedData.map((c, index) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="py-2.5 px-3 text-gray-700">{startIndex + index + 1}</td>
                  <td className="py-2.5 px-3 text-gray-700 font-medium">{c.name}</td>
                  <td className="py-2.5 px-3 text-gray-700">{c.email}</td>
                  <td className="py-2.5 px-3 text-gray-700">{c.phone}</td>

                  <td className="py-2.5 px-3">
                    <select
                      value={c.status}
                      onChange={(e) => handleStatusChange(c.id, e.target.value)}
                      className={`px-3 py-1 text-xs rounded-md border cursor-pointer
                        ${c.status === "Active"
                          ? "bg-[#E7F7EC] text-[#59AC78] border-[#C4EAD0]"
                          : "bg-red-50 text-red-600 border-red-200"
                        }`}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </td>

                  <td className="py-2.5 px-3 text-gray-700">{c.joined}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-6">
          <p className="text-sm text-gray-500">
            Showing {totalItems === 0 ? 0 : startIndex + 1} to{" "}
            {Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems}
          </p>

          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-md border text-sm font-medium transition-colors
                ${currentPage === 1 ? "border-gray-200 text-gray-300 cursor-not-allowed" : "border-[#84BC9C] text-[#84BC9C] hover:bg-[#E7F7EC]"}`}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-10 h-9 rounded-md text-sm font-bold transition-all border
                  ${currentPage === page
                    ? "bg-gradient-to-r from-[#154270] to-[#59AC78] text-white border-transparent shadow-md"
                    : "bg-white border-[#84BC9C] text-[#154270] hover:bg-[#E7F7EC]"}`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-md border text-sm font-medium transition-colors
                ${currentPage === totalPages ? "border-gray-200 text-gray-300 cursor-not-allowed" : "border-[#84BC9C] text-[#84BC9C] hover:bg-[#E7F7EC]"}`}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {modalConfig.show && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl animate-in fade-in zoom-in duration-300 overflow-hidden border border-white/20">
            <div className="p-8 text-center">
              <div className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg
                ${modalConfig.type === 'success' ? 'bg-green-50 text-green-500' :
                  modalConfig.type === 'error' ? 'bg-red-50 text-red-500' :
                  'bg-blue-50 text-blue-500'}`}>
                {modalConfig.type === 'success' && <CheckCircle size={32} />}
                {modalConfig.type === 'error' && <AlertCircle size={32} />}
                {modalConfig.type === 'info' && <AlertCircle size={32} />}
              </div>
              <h3 className="text-xl font-bold text-[#154270] mb-2">{modalConfig.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{modalConfig.message}</p>
            </div>
            <div className="p-6 bg-gray-50/50 flex gap-3">
              <button
                onClick={modalConfig.onConfirm}
                className={`flex-1 py-3 px-4 rounded-2xl text-sm font-bold text-white shadow-xl hover:opacity-90 transition-all
                  ${modalConfig.type === 'error' ? 'bg-red-500' : 'bg-[#154270]'}`}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}