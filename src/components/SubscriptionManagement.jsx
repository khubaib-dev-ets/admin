import { Search, SlidersHorizontal, Edit2, Calendar, X } from "lucide-react";
import { useState, useEffect } from "react";

export default function SubscriptionManagement() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSub, setSelectedSub] = useState(null);

  useEffect(() => {
    setSubscriptions([
      { id: 1, agent: "Amanda Greene", img: "https://i.pravatar.cc/40?img=12", license: "FL-458721", county: "Miami-Dade", price: 1000, status: "Paid", lastPayment: "Nov 05' 2025", renewal: "Dec 05' 2025" },
      { id: 2, agent: "Amanda Greene", img: "https://i.pravatar.cc/40?img=14", license: "FL-458721", county: "Broward", price: 1000, status: "Paid", lastPayment: "Nov 05' 2025", renewal: "Dec 05' 2025" },
      { id: 3, agent: "Brian Douglas", img: "https://i.pravatar.cc/40?img=16", license: "FL-460387", county: "Palm Beach", price: 1000, status: "Pending", lastPayment: "Nov 01' 2025", renewal: "Dec 01' 2025" },
      { id: 4, agent: "John Carter", img: "https://i.pravatar.cc/40?img=18", license: "FL-462109", county: "Miami-Dade", price: 1000, status: "Paid", lastPayment: "Oct 28' 2025", renewal: "Nov 28' 2025" },
      { id: 5, agent: "John Carter", img: "https://i.pravatar.cc/40?img=20", license: "FL-462109", county: "Hillsborough", price: 1000, status: "Paid", lastPayment: "Oct 28' 2025", renewal: "Nov 28' 2025" },
      { id: 6, agent: "Sofia Martinez", img: "https://i.pravatar.cc/40?img=22", license: "FL-453382", county: "Broward", price: 1000, status: "Pending", lastPayment: "Nov 10' 2025", renewal: "Dec 10' 2025" },
    ]);
  }, []);

  const handleEditClick = (sub) => {
    setSelectedSub(sub);
    setIsModalOpen(true);
  };

  return (
    <div className="bg-white p-6">

      {/* PAGE TITLE */}
      <p className="text-[13px] font-medium text-[#154270] mb-4">
        Subscription <span className="text-[#59AC78]">Management</span>
      </p>

      {/* CARD */}
      <div className="bg-white border border-[#E3EDF7] rounded-[14px] shadow-sm">

        {/* CARD HEADER */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E3EDF7]">
          <h3 className="text-[15px] font-semibold text-[#1F2937]">
            Agent Subscriptions
          </h3>

          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search
                size={14}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-[#9AA6B2]"
              />
              <input
                placeholder="Search"
                className="h-8 w-40 pl-7 pr-2 text-xs border border-[#C8D2DF] rounded-[6px] focus:outline-none"
              />
            </div>

            {/* Filter */}
            <button className="h-8 w-8 rounded-[6px] bg-[#2A6EEA] flex items-center justify-center">
              <SlidersHorizontal size={14} className="text-white" />
            </button>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#EDF6FF] text-[12px] text-[#6B7A8C] h-11">
                <Th>S No.</Th>
                <Th>Agent</Th>
                <Th>County</Th>
                <Th>Price / Month</Th>
                <Th>Subscription Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>

            <tbody>
              {subscriptions.map((sub, index) => (
                <tr
                  key={sub.id}
                  className="h-[64px] border-b border-[#EEF2F7] hover:bg-[#FAFCFF]"
                >
                  {/* S NO */}
                  <Td className="text-center">{index + 1}</Td>

                  {/* AGENT */}
                  <Td>
                    <div className="flex items-center gap-3">
                      <img
                        src={sub.img}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                      <span className="text-[13px] text-[#1F2937]">
                        {sub.agent}
                      </span>
                    </div>
                  </Td>

                  {/* COUNTY */}
                  <Td>{sub.county}</Td>

                  {/* PRICE */}
                  <Td>$ {sub.price}</Td>

                  {/* STATUS */}
                  <Td>
                    {sub.status === "Paid" ? (
                      <span className="inline-flex items-center justify-center min-w-[80px] rounded-[6px] border border-[#B4E4C3] bg-[#E7F7EC] py-1 text-[11px] text-[#2F9E5B]">
                        Paid
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center min-w-[80px] rounded-[6px] border border-[#FFD9A0] bg-[#FFF4E5] py-1 text-[11px] text-[#D38B09]">
                        Pending
                      </span>
                    )}
                  </Td>

                  {/* ACTION */}
                  <Td>
                    <button
                      onClick={() => handleEditClick(sub)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#EAF3FF] text-[#2A6EEA] hover:bg-[#DCE9FF]"
                    >
                      <Edit2 size={14} />
                    </button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* SUBSCRIPTION FORM MODAL */}
      {isModalOpen && selectedSub && (
        <SubscriptionFormModal
          sub={selectedSub}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}

/* ---------------- SUBSCRIPTION FORM MODAL ---------------- */

const SubscriptionFormModal = ({ sub, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="p-8 relative">
          {/* Close Icon */}
          <button
            onClick={onClose}
            className="absolute right-6 top-6 p-1 rounded-full text-red-500 hover:bg-red-50 transition"
          >
            <X size={20} />
          </button>

          <h2 className="text-2xl font-bold text-gray-800 text-center mb-10">Subscription Form</h2>

          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              {/* Agent Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-500 mb-2">Agent Name</label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-400 text-sm focus:outline-none"
                  defaultValue={sub.agent}
                />
              </div>

              {/* License No. */}
              <div>
                <label className="block text-sm font-semibold text-gray-500 mb-2">License No.</label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-400 text-sm focus:outline-none"
                  defaultValue={sub.license || "FL-458721"}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {/* Price / Month */}
              <div>
                <label className="block text-sm font-semibold text-gray-500 mb-2">Price / Month</label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-400 text-sm focus:outline-none"
                  defaultValue={`$ ${sub.price}`}
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-semibold text-gray-500 mb-2">Subscription Status</label>
                <div className="relative">
                  <select
                    defaultValue={sub.status}
                    className="w-full appearance-none px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-600 text-sm focus:outline-none"
                  >
                    <option>Paid</option>
                    <option>Pending</option>
                    <option>Unpaid</option>
                  </select>
                  <img
                    src="https://img.icons8.com/ios-glyphs/16/9CA3AF/expand-arrow.png"
                    className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none w-4"
                    alt=""
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {/* Last Payment Date */}
              <div>
                <label className="block text-sm font-semibold text-gray-500 mb-2">Last Payment Date</label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-400 text-sm focus:outline-none"
                  defaultValue={sub.lastPayment || "Nov 05' 2025"}
                />
              </div>

              {/* Renewal Date */}
              <div>
                <label className="block text-sm font-semibold text-gray-500 mb-2">Renewal Date</label>
                <div className="relative">
                  <input
                    type="text"
                    className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-400 text-sm focus:outline-none"
                    defaultValue={sub.renewal || "Dec 05' 2025"}
                  />
                  <Calendar size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" />
                </div>
              </div>
            </div>

            {/* Stripe Product ID */}
            <div>
              <label className="block text-sm font-semibold text-gray-500 mb-2">Stripe Product ID</label>
              <input
                type="text"
                className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-400 text-sm focus:outline-none"
                defaultValue="prod_MiamiDade123"
              />
            </div>

            {/* Stripe Price ID */}
            <div>
              <label className="block text-sm font-semibold text-gray-500 mb-2">Stripe Price ID</label>
              <input
                type="text"
                className="w-full px-4 py-2.5 bg-white border border-blue-100 rounded-xl text-gray-400 text-sm focus:outline-none"
                defaultValue="price_MiamiDade001"
              />
            </div>

            {/* View Payment History Link */}
            {/* <div className="text-center">
              <button className="text-[#2A6EEA] text-xs font-semibold underline underline-offset-4 hover:text-[#1c4fb3] transition">
                View Payment History
              </button>
            </div> */}
          </div>

          {/* Actions */}
          {/* <div className="flex gap-4 mt-10">
            <button
              onClick={onClose}
              className="flex-1 py-3 px-4 border border-red-200 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 transition"
            >
              Cancel Subscription
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-3 px-4 bg-gradient-to-r from-[#154270] to-[#59AC78] text-white rounded-xl text-sm font-semibold shadow-md hover:opacity-90 transition"
            >
              Save Changes
            </button>
          </div> */}
        </div>
      </div>
    </div>
  );
};

/* ---------- TABLE CELLS ---------- */

const Th = ({ children }) => (
  <th className="px-5 text-left font-medium">
    <div className="flex items-center gap-1">
      {children}
      <img
        src="https://cdn-icons-png.flaticon.com/512/60/60995.png"
        className="w-2 opacity-40"
        alt="sort"
      />
    </div>
  </th>
);

const Td = ({ children, className = "" }) => (
  <td className={`px-5 text-[13px] text-[#4B5563] ${className}`}>
    {children}
  </td>
);
