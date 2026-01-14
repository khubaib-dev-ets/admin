import React, { useState, useEffect } from "react";
import { ArrowLeft, Eye } from "lucide-react";
import { getPurchasedCountiesByAgent, getLeadsByAgentId } from "../services/agentApi";
import { getAllPurchasedCountiesByAgent } from "../services/adminapi";

export default function AgentDetailed({ agent, onBack }) {
  const [purchasedCounties, setPurchasedCounties] = useState([]);
  const [loadingCounties, setLoadingCounties] = useState(false);

  const [leadsHistory, setLeadsHistory] = useState([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    if (agent?.id) {
      fetchCounties();
      fetchLeads();
    }
  }, [agent?.id]);

  const fetchCounties = async () => {
    if (!agent?.id) return;
    setLoadingCounties(true);
    try {
      // We use the admin API as requested via the Swagger screenshot
      const res = await getAllPurchasedCountiesByAgent(agent.id);
      if (res.data?.isSuccess) {
        const data = res.data.data || [];
        setPurchasedCounties(data);

        // Calculate total amount
        const total = data.reduce((sum, item) => {
          const price = parseFloat(item.CountyPrice) || 0;
          return sum + price;
        }, 0);
        setTotalAmount(total);
      }
    } catch (err) {
      console.error("Error fetching counties:", err);
    } finally {
      setLoadingCounties(false);
    }
  };

  const fetchLeads = async () => {
    if (!agent?.id) return;
    setLoadingLeads(true);
    try {
      const res = await getLeadsByAgentId(agent.id);
      // Backend is inconsistent with casing (issuccess vs isSuccess)
      const success = res.data?.issuccess || res.data?.isSuccess || res.data?.isSuccess === true;

      if (success) {
        const mapped = (res.data.data || res.data.Leads || []).map(item => ({
          id: item.LeadId,
          name: `${item.FirstName || ""} ${item.LastName || ""}`.trim() || "Unknown Lead",
          date: item.CreatedDate || "Recently",
          type: item.Calculation || "Policy",
          outcome: item.StatusValue || "Pending",
          notes: item.Notes || ""
        }));
        setLeadsHistory(mapped);
      }
    } catch (err) {
      console.error("Error fetching leads history:", err);
    } finally {
      setLoadingLeads(false);
    }
  };

  // Calculate statistics from the fetched leads
  const totalLeads = leadsHistory.length;
  const completedLeads = leadsHistory.filter(l =>
    l.outcome === "Converted" || l.outcome === "Completed" || l.outcome === "Won"
  ).length;
  const inProgressLeads = leadsHistory.filter(l =>
    l.outcome === "In Progress" || l.outcome === "Pending"
  ).length;
  const conversionRate = totalLeads > 0 ? Math.round((completedLeads / totalLeads) * 100) : 0;

  return (
    <div className="bg-[#F5F7FB] min-h-full p-4">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center text-[#2A6EEA] mb-4 hover:underline"
      >
        <ArrowLeft size={16} className="mr-1" /> back
      </button>

      {/* TOP STATS */}
      <h2 className="text-xl font-semibold text-[#154270] mb-5">
        Agent <span className="text-[#59AC78]">Management</span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <TopStat icon="/assets/images/agenticon.png" label="Assigned Leads" value={loadingLeads ? "..." : totalLeads.toString()} />
        <TopStat icon="/assets/images/agentcompleteleadsicon.png" label="Completed Leads" value={loadingLeads ? "..." : completedLeads.toString()} />
        <TopStat icon="/assets/images/agentleadprogressicon.png" label="In Progress Leads" value={loadingLeads ? "..." : inProgressLeads.toString()} />
        <TopStat
          icon="/assets/images/revenueicon.png"
          label="Total Amount"
          value={loadingCounties ? "..." : `$${totalAmount.toLocaleString()}`}
        />
      </div>

      {/* MAIN PROFILE SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Agent Profile */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 relative">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <img
                src={agent?.ProfileImage || `https://ui-avatars.com/api/?name=${agent?.name}`}
                alt=""
                className="h-16 w-16 rounded-xl object-cover border border-gray-100"
              />
              <div>
                <h3 className="text-lg font-bold text-gray-900">{agent?.name || "Agent Name"}</h3>
                <p className="text-sm text-gray-500">{agent?.email}</p>
                <p className="text-sm text-gray-500">{agent?.phone || "(305) 748-9126"}</p>
              </div>
            </div>
            <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${agent?.status === 'Paid' ? 'bg-[#E7F7EC] text-[#59AC78] border-[#C4EAD0]' : 'bg-red-50 text-red-600 border-red-200'}`}>
              {agent?.status || 'Pending'}
            </span>
          </div>

          <div className="mt-5 space-y-2">
            <p className="inline-block bg-gray-100 text-gray-500 text-[10px] px-2 py-0.5 rounded font-medium">
              Agent ID: {agent?.id}
            </p>
            {/* <p className="text-sm text-gray-600">
              <span className="font-semibold text-gray-900">License Number:</span> {agent?.license || "No license"}
            </p> */}
          </div>

          {/* <button className="mt-4 w-32 bg-[#F44336] hover:bg-red-600 text-white font-semibold py-2 rounded-lg text-xs transition-colors shadow-sm">
            Deactivate Profile
          </button> */}
        </div>

        {/* Overview */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 scrollbar-hide">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-[#EAF1FF] rounded-lg">
              <img src="/assets/images/agentoverviewicon.png" className="h-6 w-6" alt="Overview" />
            </div>
            <h3 className="text-[15px] font-bold text-gray-900">Overview</h3>
          </div>

          <div className="space-y-4">
            {/* <OverviewItem label="Agency Name" value={agent?.agency || "No agency"} /> */}

            <div>
              <p className="text-xs font-medium text-gray-700 mb-2">Counties Covered:</p>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                {loadingCounties ? (
                  <p className="text-xs text-gray-400 animate-pulse">Loading tags...</p>
                ) : purchasedCounties.length > 0 ? (
                  purchasedCounties.map((c, idx) => (
                    <span key={idx} className="px-2 py-1 text-[10px] font-semibold bg-[#E7F7EC] text-[#59AC78] border border-[#C4EAD0] rounded-md whitespace-nowrap">
                      {c.CountyName}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-gray-400 italic">No counties purchased</p>
                )}
              </div>
            </div>

            <OverviewItem label="Total Amount" value={loadingCounties ? "..." : `$${totalAmount.toLocaleString()}`} />
          </div>

          <div className="mt-4">
            <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${agent?.status === 'Paid' ? 'bg-[#E7F7EC] text-[#59AC78] border-[#C4EAD0]' : 'bg-red-50 text-red-600 border-red-200'}`}>
              {agent?.status || 'Pending'}
            </span>
          </div>
        </div>

        {/* Lead & Subscription */}
        {/* <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-[#EAF1FF] rounded-lg">
              <img src="/assets/images/leadicon.png" className="h-6 w-6" alt="Lead" />
            </div>
            <h3 className="text-[15px] font-bold text-gray-900">
              Lead & Subscription
            </h3>
          </div>

          <div className="space-y-2.5">
            <OverviewItem label="Lead Types" value={agent?.LeadTypes || "Not specified"} />
            <OverviewItem label="Leads Per Day (max)" value={agent?.MaxLeadsPerDay ? `${agent.MaxLeadsPerDay} leads` : "0 leads"} />
            <OverviewItem label="Renewals Date" value={agent?.RenewalDate || "None"} />
            <OverviewItem label="Monthly Budget" value={agent?.MonthlyBudget ? `$${agent.MonthlyBudget}` : "$0"} />
          </div>
        </div> */}
      </div>

      {/* LEADS HISTORY TABLE */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-base font-semibold text-gray-800 mb-4">
          Leads History
        </h3>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[#F9FBFC] border-b text-gray-600">
              <tr>
                <Th>S No.</Th>
                <Th>Lead Name</Th>
                <Th>Assigned On</Th>
                <Th>Type</Th>
                <Th>Lead Outcome</Th>
                <Th>Notes</Th>
                {/* <Th className="text-right pr-6">Actions</Th> */}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {loadingLeads ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center">
                    <div className="flex items-center justify-center gap-2 text-gray-400">
                      <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                      Loading leads...
                    </div>
                  </td>
                </tr>
              ) : leadsHistory.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-gray-400">
                    No leads history found for this agent.
                  </td>
                </tr>
              ) : (
                leadsHistory.map((l, i) => (
                  <tr key={l.id}>
                    <Td>{i + 1}</Td>
                    <Td className="font-medium text-gray-900">{l.name}</Td>
                    <Td>{l.date}</Td>
                    <Td>{l.type}</Td>
                    <Td>
                      <LeadOutcome outcome={l.outcome} />
                    </Td>
                    <Td className="text-gray-500 text-xs">{l.notes || "—"}</Td>
                    {/* <Td className="text-right pr-4">
                      <button className="p-2 rounded-md bg-gray-100 hover:bg-gray-200 transition">
                        <Eye size={16} className="text-gray-600" />
                      </button>
                    </Td> */}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Subcomponents --------------- */

const TopStat = ({ icon, label, value, sub }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col">
    <div className="flex items-center gap-2 mb-2">
      <img src={icon} className="h-14 w-13 opacity-90" />
      <p className="text-[13px] text-gray-500">{label}</p>
    </div>
    <p className="text-2xl font-semibold text-gray-900">{value}</p>
    {sub && <p className="text-xs text-[#2A6EEA] mt-1">{sub}</p>}
  </div>
);

const OverviewItem = ({ label, value }) => (
  <p className="text-xs text-gray-500 mb-1">
    <span className="font-medium text-gray-700">{label}:</span> {value}
  </p>
);

const LeadOutcome = ({ outcome }) => {
  if (outcome === "Converted")
    return (
      <span className="px-3 py-1 text-xs rounded-md bg-[#E7F7EC] text-[#59AC78] border border-[#C4EAD0]">
        Converted
      </span>
    );

  if (outcome === "Unconverted")
    return (
      <span className="px-3 py-1 text-xs rounded-md bg-[#FFEAEA] text-[#F44336] border border-[#F5C2C0]">
        Unconverted
      </span>
    );

  if (outcome === "In Progress")
    return (
      <span className="px-3 py-1 text-xs rounded-md bg-[#EAF1FF] text-[#2A6EEA] border border-[#C4D9F7]">
        In Progress
      </span>
    );

  return <span>—</span>;
};

const Th = ({ children, className = "" }) => (
  <th className={`text-left font-medium py-2.5 px-3 ${className}`}>
    {children}
  </th>
);

const Td = ({ children, className = "" }) => (
  <td className={`py-2.5 px-3 text-gray-700 ${className}`}>{children}</td>
);


