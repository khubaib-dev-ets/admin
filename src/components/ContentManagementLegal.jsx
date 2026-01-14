import React, { useState, useEffect } from "react";
import { Plus, Minus, Edit2, Save, X, Trash2 } from "lucide-react";
import { getLegalAndDisclaimer, updateLegalAndDisclaimer, getFAQManagement, upsertFAQManagement } from "../services/adminapi";
import PremiumModal from "./common/PremiumModal";

export default function ContentManagementLegal() {
  const [tab, setTab] = useState("legal");

  // collapse states
  const [openTerms, setOpenTerms] = useState(true);
  const [openPrivacy, setOpenPrivacy] = useState(false);
  const [openDisclaimer, setOpenDisclaimer] = useState(false);

  // backend state
  const [legalId, setLegalId] = useState(0);
  const [termsContent, setTermsContent] = useState("");
  const [privacyContent, setPrivacyContent] = useState("");
  const [disclaimerContent, setDisclaimerContent] = useState("");
  const [loading, setLoading] = useState(false);

  // Modal State
  const [modal, setModal] = useState({ show: false, title: "", message: "", type: "info" });

  const showModal = (title, message, type = "info") => {
    setModal({ show: true, title, message, type });
  };

  const closeModal = () => {
    setModal({ ...modal, show: false });
  };

  /* ---------------- LOAD FROM API ---------------- */
  useEffect(() => {
    if (tab === "legal") {
      fetchLegalData();
    } else if (tab === "faq") {
      fetchFAQData();
    }
  }, [tab]);

  const fetchLegalData = async () => {
    setLoading(true);
    try {
      const res = await getLegalAndDisclaimer();
      if (res.data?.isSuccess && res.data.data && res.data.data.length > 0) {
        const item = res.data.data[0];
        setLegalId(item.Id);
        setTermsContent(item.TermsAndConditions || "");
        setPrivacyContent(item.PrivacyPolicy || "");
        setDisclaimerContent(item.Disclaimer || "");
      }
    } catch (err) {
      console.error("Error loading legal data", err);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- FAQ LOGIC ---------------- */
  const [faqList, setFaqList] = useState([]);
  const [editingFaq, setEditingFaq] = useState(null); // null = add mode, object = edit mode
  const [showFaqModal, setShowFaqModal] = useState(false);
  const [faqForm, setFaqForm] = useState({ title: "", details: "" });

  const fetchFAQData = async () => {
    setLoading(true);
    try {
      const res = await getFAQManagement();
      if (res.data?.isSuccess) {
        setFaqList(res.data.data || []);
      }
    } catch (err) {
      console.error("Error loading FAQs", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenFaqModal = (faq = null) => {
    if (faq) {
      setEditingFaq(faq);
      setFaqForm({ title: faq.Title, details: faq.Details });
    } else {
      setEditingFaq(null);
      setFaqForm({ title: "", details: "" });
    }
    setShowFaqModal(true);
  };

  const handleSaveFaq = async (e) => {
    e.preventDefault();
    try {
      // Get userId from localStorage or default to 6
      let userId = 6;
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          userId = parsedUser.Id || parsedUser.id || 6;
        }
      } catch (err) { }

      const id = editingFaq ? editingFaq.Id : 0;
      const res = await upsertFAQManagement(id, faqForm.title, faqForm.details, userId);

      if (res.data?.isSuccess) {
        showModal("Success", editingFaq ? "FAQ updated successfully!" : "FAQ added successfully!", "success");
        setShowFaqModal(false);
        fetchFAQData();
      } else {
        showModal("Error", "Failed to save FAQ.", "error");
      }
    } catch (err) {
      console.error(err);
      showModal("Error", "Error saving FAQ.", "error");
    }
  };

  const handleUpdate = async (type, newValue) => {
    // Construct new values based on what was edited
    let newTerms = termsContent;
    let newPrivacy = privacyContent;
    let newDisclaimer = disclaimerContent;

    if (type === "terms") newTerms = newValue;
    if (type === "privacy") newPrivacy = newValue;
    if (type === "disclaimer") newDisclaimer = newValue;

    try {
      // Get userId from localStorage or default to 6
      let userId = 6;
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          userId = parsedUser.Id || parsedUser.id || 6;
        }
      } catch (e) {
        console.warn("Could not parse user from local storage", e);
      }

      const res = await updateLegalAndDisclaimer(
        legalId,
        userId,
        newTerms,
        newPrivacy,
        newDisclaimer
      );

      if (res.data?.isSuccess) {
        // Update local state on success
        setTermsContent(newTerms);
        setPrivacyContent(newPrivacy);
        setDisclaimerContent(newDisclaimer);
        showModal("Success", "Updated successfully!", "success");
        return true;
      } else {
        showModal("Error", "Failed to update.", "error");
        return false;
      }
    } catch (err) {
      console.error("Update error", err);
      showModal("Error", "An unexpected error occurred while updating.", "error");
      return false;
    }
  };

  /* -------------------------------------------------
     SECTION BLOCK COMPONENT
  ------------------------------------------------- */
  const SectionBlock = ({ title, isOpen, toggle, content, onSave }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(content);
    const [saving, setSaving] = useState(false);

    // Sync editValue when content changes (fetched from API)
    useEffect(() => {
      setEditValue(content);
    }, [content]);

    const handleSaveClick = async () => {
      setSaving(true);
      const success = await onSave(editValue);
      setSaving(false);
      if (success) setIsEditing(false);
    };

    const handleCancel = () => {
      setEditValue(content);
      setIsEditing(false);
    };

    // Helper to render content lines if not editing
    const renderContentLines = (text) => {
      if (!text) return <p className="text-sm text-gray-500 italic">No content available.</p>;
      return text.split("\n").map((line, i) => (
        line.trim() ? (
          <div key={i} className="flex items-start gap-3 mb-3">
            <p className="text-sm text-gray-700">{line}</p>
          </div>
        ) : null
      ));
    };

    return (
      <section className="bg-white border border-[#E5E7EB] rounded-xl px-6 py-5 mb-5 shadow-sm transition-all">
        <div
          className="flex justify-between items-center cursor-pointer select-none"
          onClick={toggle}
        >
          <h3 className="text-base font-semibold text-gray-800">{title}</h3>
          {isOpen ? <Minus size={18} /> : <Plus size={18} />}
        </div>

        {isOpen && (
          <div className="mt-4 pl-1 animate-in fade-in slide-in-from-top-2 duration-200">
            {isEditing ? (
              <div className="space-y-4">
                <textarea
                  className="w-full p-3 border border-gray-300 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#2A6EEA]/20 focus:border-[#2A6EEA] min-h-[150px]"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                />
                <div className="flex justify-end gap-3">
                  <button
                    onClick={handleCancel}
                    className="flex items-center gap-2 px-4 py-2 border rounded-md text-sm text-gray-600 hover:bg-gray-50 transition"
                  >
                    <X size={14} /> Cancel
                  </button>
                  <button
                    onClick={handleSaveClick}
                    disabled={saving}
                    className="flex items-center gap-2 px-5 py-2 bg-[#2A6EEA] text-white rounded-md text-sm hover:bg-blue-600 transition disabled:opacity-50"
                  >
                    {saving ? "Saving..." : <><Save size={14} /> Save Changes</>}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-4">
                  {renderContentLines(content)}
                </div>

                <div className="flex justify-end gap-3 mt-4">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-5 py-1.5 border rounded-md text-sm text-[#2A6EEA] hover:bg-blue-50 transition"
                  >
                    <Edit2 size={14} /> Edit
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </section>
    );
  };

  /* ---------------------- FAQ TAB ---------------------- */
  const FAQSection = () => {
    const [openIndex, setOpenIndex] = useState(0);

    return (
      <section className="bg-white border border-[#E5E7EB] rounded-xl px-6 py-6 shadow-sm">

        {/* Title */}
        <h3 className="text-[16px] font-semibold text-[#1A1A1A] mb-5">
          Frequently Asked Questions
        </h3>

        {/* Divider */}
        <div className="border-b mb-5" />

        <div className="space-y-3">
          {loading ? (
            <div className="flex justify-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#154270]"></div>
            </div>
          ) : faqList.length === 0 ? (
            <p className="text-center text-gray-500 py-4">No FAQs found.</p>
          ) : (
            faqList.map((item, i) => (
              <div key={item.Id} className="border rounded-lg group">

                {/* Question row */}
                <button
                  onClick={() => setOpenIndex(openIndex === i ? -1 : i)}
                  className="w-full flex justify-between items-center px-5 py-4 text-left"
                >
                  <span className="text-sm text-[#1A1A1A] font-medium pr-4">
                    {item.Title}
                  </span>

                  {openIndex === i ? (
                    <Minus size={18} className="text-gray-600 shrink-0" />
                  ) : (
                    <Plus size={18} className="text-gray-600 shrink-0" />
                  )}
                </button>

                {/* Answer */}
                {openIndex === i && (
                  <div className="px-5 pb-4 text-[13px] text-gray-600 leading-relaxed border-t border-gray-50 pt-3 relative">
                    <p>{item.Details}</p>
                    <div className="flex justify-end mt-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleOpenFaqModal(item); }}
                        className="flex items-center gap-1 text-xs text-[#2A6EEA] hover:underline"
                      >
                        <Edit2 size={12} /> Edit
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Buttons bottom right */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={() => handleOpenFaqModal(null)}
            className="px-5 py-2 bg-[#2A6EEA] text-white rounded-md text-sm hover:bg-blue-600 flex items-center gap-2"
          >
            <Plus size={16} /> Add New FAQ
          </button>
        </div>
      </section>
    );
  };

  return (
    <div className="p-5 bg-[#F5F7FB] min-h-screen">

      <PremiumModal
        show={modal.show}
        onClose={closeModal}
        title={modal.title}
        message={modal.message}
        type={modal.type}
      />

      {/* Page Header */}
      <h2 className="text-lg font-semibold text-[#154270] mb-3">
        Content <span className="text-[#59AC78]">Management</span>
      </h2>

      {/* Top Tabs EXACTLY LIKE DESIGN */}
      <div className="flex items-center gap-6 border-b pb-3 mb-6 text-sm">

        <button
          onClick={() => setTab("legal")}
          className={`px-4 py-1.5 rounded-md ${tab === "legal"
            ? "text-white bg-gradient-to-r from-[#154270] to-[#59AC78]"
            : "text-gray-600 hover:bg-gray-100"
            }`}
        >
          Legal & Disclaimer
        </button>

        <button
          onClick={() => setTab("faq")}
          className={`px-4 py-1.5 rounded-md ${tab === "faq"
            ? "text-white bg-gradient-to-r from-[#154270] to-[#59AC78]"
            : "text-gray-600 hover:bg-gray-100"
            }`}
        >
          FAQ Management
        </button>
      </div>

      {/* CONTENT AREA */}
      {tab === "legal" && (
        <>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#154270]"></div>
            </div>
          ) : (
            <>
              <SectionBlock
                title="Terms & Conditions"
                isOpen={openTerms}
                toggle={() => setOpenTerms(!openTerms)}
                content={termsContent}
                onSave={(val) => handleUpdate("terms", val)}
              />

              <SectionBlock
                title="Privacy Policy"
                isOpen={openPrivacy}
                toggle={() => setOpenPrivacy(!openPrivacy)}
                content={privacyContent}
                onSave={(val) => handleUpdate("privacy", val)}
              />

              <SectionBlock
                title="Disclaimer"
                isOpen={openDisclaimer}
                toggle={() => setOpenDisclaimer(!openDisclaimer)}
                content={disclaimerContent}
                onSave={(val) => handleUpdate("disclaimer", val)}
              />
            </>
          )}
        </>
      )}

      {tab === "faq" && <FAQSection />}

      {/* FAQ Modal */}
      {showFaqModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-[#154270]">
                {editingFaq ? "Edit FAQ" : "Add New FAQ"}
              </h3>
              <button onClick={() => setShowFaqModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSaveFaq} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Question</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Is this service free?"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                  value={faqForm.title}
                  onChange={(e) => setFaqForm({ ...faqForm, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Answer (Details)</label>
                <textarea
                  required
                  placeholder="Enter the answer here..."
                  rows={5}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300 resize-none"
                  value={faqForm.details}
                  onChange={(e) => setFaqForm({ ...faqForm, details: e.target.value })}
                />
              </div>
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowFaqModal(false)}
                  className="flex-1 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-[#154270] to-[#59AC78] text-white font-bold shadow-lg shadow-[#154270]/20 hover:shadow-[#154270]/30 hover:-translate-y-0.5 transition-all"
                >
                  Save FAQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {tab === "rate" && (
        <div className="text-center text-gray-500 mt-20">
          <p>Rate Factors module coming soon…</p>
        </div>
      )}
    </div>
  );
}
