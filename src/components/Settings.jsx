import React, { useState, useEffect } from "react";
import { Settings as SettingsIcon, Plus, Edit2, RotateCcw, AlertCircle, Save, X, CloudCog, CheckCircle, Mail, Trash2, Send } from "lucide-react";
import { getEstimationDropdownForAdmin, getBestTimeToContactDropdownForAdmin, insertUpdateConstructionType, insertUpdateBestTimeToContact, insertUpdateCounty, insertUpdateCreditScoreRange, insertUpdateDistanceFromCoast, insertUpdateHurricaneDeductible, insertUpdateHurricaneProtection, insertUpdateRoofType, getSocialMedia, insertUpdateSocialMedia, deleteBestTimeToContact, deleteCounty } from "../services/adminapi";
import { Clock, MapPin } from "lucide-react";
export default function Settings() {
    const [activeSubTab, setActiveSubTab] = useState("construction");
    const [constructionTypes, setConstructionTypes] = useState([]);
    const [bestTimeSlots, setBestTimeSlots] = useState([]);
    const [counties, setCounties] = useState([]);
    const [creditScoreRanges, setCreditScoreRanges] = useState([]);
    const [distanceFromCoast, setDistanceFromCoast] = useState([]);
    const [hurricaneDeductibles, setHurricaneDeductibles] = useState([]);
    const [hurricaneProtections, setHurricaneProtections] = useState([]);
    const [roofTypes, setRoofTypes] = useState([]);
    const [socialMedias, setSocialMedias] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [timeModalOpen, setTimeModalOpen] = useState(false);
    const [countyModalOpen, setCountyModalOpen] = useState(false);
    const [creditScoreModalOpen, setCreditScoreModalOpen] = useState(false);
    const [distanceModalOpen, setDistanceModalOpen] = useState(false);
    const [deductibleModalOpen, setDeductibleModalOpen] = useState(false);
    const [protectionModalOpen, setProtectionModalOpen] = useState(false);
    const [roofModalOpen, setRoofModalOpen] = useState(false);
    const [socialModalOpen, setSocialModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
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
    // Form State
    const [formData, setFormData] = useState({ id: 0, value: "", label: "", calculationValue: "" });
    const [timeSlotData, setTimeSlotData] = useState("");
    const [countyFormData, setCountyFormData] = useState({ id: 0, value: "", label: "", price: "", calculationValue: "" });
    const [saving, setSaving] = useState(false);

    // Pagination State
    const [currentCountyPage, setCurrentCountyPage] = useState(1);
    const [itemsPerPage] = useState(10);

    useEffect(() => {
        setCurrentCountyPage(1);
    }, [activeSubTab]);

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
                                    ? "bg-gradient-to-r from-[#154270] to-[#59AC78] text-white border-transparent shadow-lg scale-105"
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
    useEffect(() => {
        if (activeSubTab === "construction" || activeSubTab === "time" || activeSubTab === "counties" || activeSubTab === "credit" || activeSubTab === "distance" || activeSubTab === "deductible" || activeSubTab === "protection" || activeSubTab === "roof" || activeSubTab === "social") {
            fetchSettings();
        }
    }, [activeSubTab]);
    // Separate fetchers with safety checks to prevent clearing state if API returns partial data
    const fetchEstimationSettings = async () => {
        setLoading(true);
        setError("");
        try {
            const bust = `?_cb=${new Date().getTime()}`;
            const res = await getEstimationDropdownForAdmin(bust).catch(e => ({ error: true, data: null }));
            if (res && !res.error) {
                const root = res.data || res;
                // Helper to update state ONLY if array is found
                const updateIfFound = (setter, keys) => {
                    const arr = findArrayInObject(root, keys);
                    if (arr && Array.isArray(arr)) {
                        setter(mapItems(arr));
                    }
                };
                updateIfFound(setConstructionTypes, ['ConstructionType', 'ConstructionTypes']);
                // Sort counties by ID descending (newest first)
                updateIfFound((data) => {
                    const sorted = [...data].sort((a, b) => b.Id - a.Id);
                    setCounties(sorted);
                }, ['Counties', 'County', 'CountiesList', 'getUpdatedCounties']);
                updateIfFound(setCreditScoreRanges, ['CreditScoreRange', 'CreditScoreRanges']);
                updateIfFound(setDistanceFromCoast, ['DistanceFromCoast', 'Distances', 'Distance']);
                updateIfFound(setHurricaneDeductibles, ['HurricaneDeductible', 'Deductibles']);
                updateIfFound(setHurricaneProtections, ['HurricaneProtection', 'Protections']);
                updateIfFound(setRoofTypes, ['RoofType', 'RoofTypes']);
            }
        } catch (err) {
            console.error("Estimation fetch error:", err);
            setError("Failed to load settings.");
        } finally {
            setLoading(false);
        }
    };
    const fetchTimeSettings = async () => {
        setLoading(true);
        setError("");
        try {
            const bust = `?_cb=${new Date().getTime()}`;
            const res = await getBestTimeToContactDropdownForAdmin(bust).catch(e => ({ error: true, data: null }));
            if (res && !res.error) {
                const root = res.data?.data || res.data || res;
                const timeArray = findArrayInObject(root, ['BestTime', 'TimeSlots', 'TimeSlotDetails', 'bestTimeSlots', 'data']) ||
                    (Array.isArray(root) ? root : []);
                if (timeArray) setBestTimeSlots(mapItems(timeArray));
            }
        } catch (err) {
            console.error("Time fetch error:", err);
            setError("Failed to load time slots.");
        } finally {
            setLoading(false);
        }
    };
    const fetchSocialSettings = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await getSocialMedia();
            if (res.data) { // Assuming direct list or wrapped
                const list = Array.isArray(res.data) ? res.data : (res.data.data || []);
                // Map Social Media (Id, SocialMediaName, Link)
                const mapped = list.map(item => ({
                    Id: item.Id,
                    Label: item.SocialMediaName,
                    Value: item.Link
                }));
                setSocialMedias(mapped);
            }
        } catch (err) {
            console.error("Social media fetch error:", err);
            setError("Failed to load social media.");
        } finally {
            setLoading(false);
        }
    };
    const fetchSettings = () => {
        if (activeSubTab === "time") {
            fetchTimeSettings();
        } else if (activeSubTab === "social") {
            fetchSocialSettings();
        } else {
            fetchEstimationSettings();
        }
    };
    const getVal = (obj, keys) => {
        if (!obj || typeof obj !== 'object') return null;
        for (const k of keys) {
            const foundKey = Object.keys(obj).find(key => key.toLowerCase() === k.toLowerCase());
            if (foundKey !== undefined) return obj[foundKey];
        }
        return null;
    };
    const mapItems = (list) => (list || []).map((item, index) => {
        if (typeof item === 'string') return { Id: index + 1, Label: item, Value: item, Price: 0, CalculationValue: 0 };
        const label = getVal(item, ['Label', 'Name', 'Text', 'TimeSlotDetails', 'value', 'label']) ||
            Object.values(item).find(v => typeof v === 'string') || "";
        const id = getVal(item, ['Id', 'id', 'ConstructionTypeId', 'CountyId', 'BestTimeId', 'CreditScoreRangeId', 'DistanceFromCoastId', 'HurricaneDeductibleId', 'HurricaneProtectionId', 'RoofTypeId']) ||
            index + 1;
        return {
            Id: id,
            Label: String(label),
            Value: String(getVal(item, ['Value', 'Key']) || label),
            Price: getVal(item, ['Price', 'LeadPrice']) || 0,
            CalculationValue: getVal(item, ['CalculationValue', 'calculationValue']) || 0
        };
    });
    // Recursive key search to find the specific list we want deep in the object tree
    const findArrayInObject = (obj, targetKeys) => {
        if (!obj || typeof obj !== 'object') return null;
        // 0. If the object itself is an array, check if we were passed a "root" key concept?
        // No, usually we look for a property. But if response IS the array, handle in mapItems caller.
        // 1. DFS Search for matching keys
        for (const key of Object.keys(obj)) {
            // Check if this key matches one of our targets
            if (targetKeys.some(tk => tk.toLowerCase() === key.toLowerCase())) {
                if (Array.isArray(obj[key])) return obj[key];
            }
        }
        // 2. If not found, dig deeper into children
        for (const key of Object.keys(obj)) {
            // Avoid string/number/null and circular refs (basic check)
            if (obj[key] && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
                const result = findArrayInObject(obj[key], targetKeys);
                if (result) return result;
            }
        }
        return null;
    };
    const handleOpenModal = (item = null) => {
        if (item) {
            setEditingItem(item);
            setFormData({ id: item.Id, value: item.Value, label: item.Label, calculationValue: item.CalculationValue || "" });
        } else {
            setEditingItem(null);
            setFormData({ id: 0, value: "", label: "", calculationValue: "" });
        }
        setModalOpen(true);
    };
    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await insertUpdateConstructionType(formData.id, formData.value, formData.label, formData.calculationValue);
            if (res.status === 200 || res.data?.isSuccess) {
                fetchSettings();
                setModalOpen(false);
                showAlert("Success", formData.id === 0 ? "Added successfully!" : "Updated successfully!", "success");
            } else {
                showAlert("Error", "Failed to save changes.", "error");
            }
        } catch (err) {
            console.error("Error saving:", err);
            showAlert("Error", "Failed to save changes.", "error");
        } finally {
            setSaving(false);
        }
    };
    const handleOpenTimeModal = (item = null) => {
        if (item) {
            setEditingItem(item);
            setFormData({ id: item.Id, value: item.Value, label: item.Label });
        } else {
            setEditingItem(null);
            setFormData({ id: 0, value: "", label: "" });
        }
        setTimeModalOpen(true);
    };
    const handleSaveTime = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const labelValue = formData.label;
            const res = await insertUpdateBestTimeToContact(formData.id, labelValue, labelValue);
            if (res.data?.isSuccess || res.status === 200) {
                fetchSettings();
                setTimeModalOpen(false);
                showAlert("Success", formData.id === 0 ? "New time slot added!" : "Time slot updated successfully!", "success");
            } else {
                showAlert("Error", "Failed to save time slot.", "error");
            }
        } catch (err) {
            console.error("Error saving time slot:", err);
            showAlert("Error", "Error saving time slot. Please try again.", "error");
        } finally {
            setSaving(false);
        }
    };
    const handleDeleteTime = (id) => {
        showConfirm(
            "Delete Time Slot",
            "Are you sure you want to delete this time slot?",
            async () => {
                try {
                    const res = await deleteBestTimeToContact(id);
                    if (res.data?.isSuccess || res.status === 200) {
                        fetchSettings();
                        showAlert("Deleted", "Time slot removed successfully.", "success");
                    } else {
                        showAlert("Error", "Failed to delete time slot.", "error");
                    }
                } catch (err) {
                    console.error("Error deleting time slot:", err);
                    showAlert("Error", "Error deleting time slot.", "error");
                }
            }
        );
    };
    const handleOpenCountyModal = (item = null) => {
        if (item) {
            setEditingItem(item);
            setCountyFormData({ id: item.Id, value: item.Value, label: item.Label, price: item.Price || "", calculationValue: item.CalculationValue || "" });
        } else {
            setEditingItem(null);
            setCountyFormData({ id: 0, value: "", label: "", price: "", calculationValue: "" });
        }
        setCountyModalOpen(true);
    };
    const handleSaveCounty = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await insertUpdateCounty(countyFormData.id, countyFormData.value, countyFormData.label, countyFormData.price, countyFormData.calculationValue);
            if (res.data?.isSuccess || res.status === 200) {
                fetchSettings();
                setCountyModalOpen(false);
                showAlert("Success", countyFormData.id === 0 ? "County added!" : "County updated!", "success");
            } else {
                showAlert("Error", "Failed to save county.", "error");
            }
        } catch (err) {
            console.error("Error saving county:", err);
            showAlert("Error", "Failed to save changes.", "error");
        } finally {
            setSaving(false);
        }
    };
    const handleDeleteCounty = (id) => {
        showConfirm(
            "Delete County",
            "Are you sure you want to delete this county? This action will remove it from the estimation system.",
            async () => {
                try {
                    const res = await deleteCounty(id);
                    if (res.data?.isSuccess || res.status === 200) {
                        fetchSettings();
                        showAlert("Deleted", "County removed successfully.", "success");
                    } else {
                        showAlert("Error", "Failed to delete county.", "error");
                    }
                } catch (err) {
                    console.error("Error deleting county:", err);
                    showAlert("Error", "Error deleting county.", "error");
                }
            }
        );
    };
    const handleOpenCreditModal = (item = null) => {
        if (item) {
            setEditingItem(item);
            setFormData({ id: item.Id, value: item.Value, label: item.Label, calculationValue: item.CalculationValue || "" });
        } else {
            setEditingItem(null);
            setFormData({ id: 0, value: "", label: "", calculationValue: "" });
        }
        setCreditScoreModalOpen(true);
    };
    const handleSaveCreditScore = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await insertUpdateCreditScoreRange(formData.id, formData.value, formData.label, formData.calculationValue);
            if (res.status === 200 || res.data?.isSuccess) {
                fetchSettings();
                setCreditScoreModalOpen(false);
                showAlert("Success", formData.id === 0 ? "Credit Score Range Added!" : "Credit Score Range Updated!", "success");
            }
        } catch (err) {
            console.error("Error saving credit score:", err);
            showAlert("Error", "Failed to save changes.", "error");
        } finally {
            setSaving(false);
        }
    };
    const handleOpenDistanceModal = (item = null) => {
        if (item) {
            setEditingItem(item);
            setFormData({ id: item.Id, value: item.Value, label: item.Label, calculationValue: item.CalculationValue || "" });
        } else {
            setEditingItem(null);
            setFormData({ id: 0, value: "", label: "", calculationValue: "" });
        }
        setDistanceModalOpen(true);
    };
    const handleSaveDistance = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await insertUpdateDistanceFromCoast(formData.id, formData.value, formData.label, formData.calculationValue);
            if (res.data?.isSuccess || res.status === 200) {
                fetchSettings();
                setDistanceModalOpen(false);
                showAlert("Success", formData.id === 0 ? "Distance Added!" : "Distance Updated!", "success");
            } else {
                showAlert("Error", "Failed to save distance.", "error");
            }
        } catch (err) {
            console.error("Error saving distance:", err);
            showAlert("Error", "Failed to save changes.", "error");
        } finally {
            setSaving(false);
        }
    };
    // Generic handler creators to avoid repetition (Wait, strict mode prefers explicit)
    // Deductible Handlers
    const handleOpenDeductibleModal = (item = null) => {
        if (item) {
            setEditingItem(item);
            setFormData({ id: item.Id, value: item.Value, label: item.Label, calculationValue: item.CalculationValue || "" });
        } else {
            setEditingItem(null);
            setFormData({ id: 0, value: "", label: "", calculationValue: "" });
        }
        setDeductibleModalOpen(true);
    };
    const handleSaveDeductible = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await insertUpdateHurricaneDeductible(formData.id, formData.value, formData.label, formData.calculationValue);
            if (res.status === 200 || res.data?.isSuccess) {
                fetchSettings();
                setDeductibleModalOpen(false);
                showAlert("Success", formData.id === 0 ? "Deductible Added!" : "Deductible Updated!", "success");
            }
        } catch (err) {
            showAlert("Error", "Failed to save.", "error");
        } finally {
            setSaving(false);
        }
    };
    // Protection Handlers
    const handleOpenProtectionModal = (item = null) => {
        if (item) {
            setEditingItem(item);
            setFormData({ id: item.Id, value: item.Value, label: item.Label, calculationValue: item.CalculationValue || "" });
        } else {
            setEditingItem(null);
            setFormData({ id: 0, value: "", label: "", calculationValue: "" });
        }
        setProtectionModalOpen(true);
    };
    const handleSaveProtection = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await insertUpdateHurricaneProtection(formData.id, formData.value, formData.label, formData.calculationValue);
            if (res.status === 200 || res.data?.isSuccess) {
                fetchSettings();
                setProtectionModalOpen(false);
                showAlert("Success", formData.id === 0 ? "Protection Added!" : "Protection Updated!", "success");
            }
        } catch (err) {
            showAlert("Error", "Failed to save.", "error");
        } finally {
            setSaving(false);
        }
    };
    // Roof Handlers
    const handleOpenRoofModal = (item = null) => {
        if (item) {
            setEditingItem(item);
            setFormData({ id: item.Id, value: item.Value, label: item.Label, calculationValue: item.CalculationValue || "" });
        } else {
            setEditingItem(null);
            setFormData({ id: 0, value: "", label: "", calculationValue: "" });
        }
        setRoofModalOpen(true);
    };
    const handleSaveRoof = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await insertUpdateRoofType(formData.id, formData.value, formData.label, formData.calculationValue);
            if (res.status === 200 || res.data?.isSuccess) {
                fetchSettings();
                setRoofModalOpen(false);
                showAlert("Success", formData.id === 0 ? "Roof Type Added!" : "Roof Type Updated!", "success");
            }
        } catch (err) {
            showAlert("Error", "Failed to save.", "error");
        } finally {
            setSaving(false);
        }
    };
    // Social Media Handlers
    const handleOpenSocialModal = (item = null) => {
        if (item) {
            setEditingItem(item);
            setFormData({ id: item.Id, value: item.Value, label: item.Label });
        } else {
            setEditingItem(null);
            setFormData({ id: 0, value: "", label: "" });
        }
        setSocialModalOpen(true);
    };
    const handleSaveSocial = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            // Label = Name, Value = Link
            const res = await insertUpdateSocialMedia(formData.id, formData.label, formData.value);
            if (res.status === 200 || res.data?.isSuccess) {
                fetchSettings();
                setSocialModalOpen(false);
                showAlert("Success", formData.id === 0 ? "Social Media Added!" : "Social Media Updated!", "success");
            } else {
                showAlert("Error", "Failed to save.", "error");
            }
        } catch (err) {
            showAlert("Error", "Failed to save.", "error");
        } finally {
            setSaving(false);
        }
    };
    console.log("bestTimeSlots", bestTimeSlots);
    return (
        <div className="bg-[#F5F7FB] min-h-full p-6">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                    <SettingsIcon size={24} className="text-[#154270]" />
                </div>
                <h2 className="text-2xl font-bold text-[#154270]">
                    System <span className="text-[#59AC78]">Settings</span>
                </h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Sidebar Tabs */}
                <div className="lg:col-span-1 space-y-2">
                    <TabButton
                        active={activeSubTab === "construction"}
                        onClick={() => setActiveSubTab("construction")}
                        label="Construction Types"
                    />
                    <TabButton
                        active={activeSubTab === "time"}
                        onClick={() => setActiveSubTab("time")}
                        label="Best Time to Contact"
                    />
                    <TabButton
                        active={activeSubTab === "counties"}
                        onClick={() => setActiveSubTab("counties")}
                        label="Counties & Pricing"
                    />
                    <TabButton
                        active={activeSubTab === "credit"}
                        onClick={() => setActiveSubTab("credit")}
                        label="Credit Score Range"
                    />
                    <TabButton
                        active={activeSubTab === "distance"}
                        onClick={() => setActiveSubTab("distance")}
                        label="Distance From Coast"
                    />
                    <TabButton
                        active={activeSubTab === "deductible"}
                        onClick={() => setActiveSubTab("deductible")}
                        label="Hurricane Deductible"
                    />
                    <TabButton
                        active={activeSubTab === "protection"}
                        onClick={() => setActiveSubTab("protection")}
                        label="Hurricane Protection"
                    />
                    <TabButton
                        active={activeSubTab === "roof"}
                        onClick={() => setActiveSubTab("roof")}
                        label="Roof Type"
                    />
                    <TabButton
                        active={activeSubTab === "social"}
                        onClick={() => setActiveSubTab("social")}
                        label="Social Media"
                    />
                    {/* <TabButton
                        active={activeSubTab === "general"}
                        onClick={() => setActiveSubTab("general")}
                        label="General Settings"
                    /> */}
                    {/* <TabButton
                        active={activeSubTab === "security"}
                        onClick={() => setActiveSubTab("security")}
                        label="Security & Access"
                    /> */}
                </div>
                {/* Main Content Area */}
                <div className="lg:col-span-3">
                    {activeSubTab === "construction" && (
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-white to-gray-50">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">Construction Types</h3>
                                    <p className="text-sm text-gray-500 mt-1">Manage the types of construction available for estimations.</p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={fetchSettings}
                                        disabled={loading}
                                        className="p-2 text-gray-400 hover:text-[#2A6EEA] hover:bg-blue-50 rounded-lg transition-colors border border-gray-200"
                                    >
                                        <RotateCcw size={18} className={loading ? "animate-spin" : ""} />
                                    </button>
                                    <button
                                        onClick={() => handleOpenModal()}
                                        className="flex items-center gap-2 bg-[#154270] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#0d2b4a] transition-all shadow-md active:scale-95"
                                    >
                                        <Plus size={18} /> Add Construction Type
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                {loading && (
                                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                                        <div className="w-10 h-10 border-4 border-[#59AC78]/20 border-t-[#59AC78] rounded-full animate-spin"></div>
                                        <p className="text-gray-500 text-sm animate-pulse">Fetching latest data...</p>
                                    </div>
                                )}
                                {error && (
                                    <div className="mx-6 my-4 bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-3 text-red-600 font-medium">
                                        <AlertCircle size={20} />
                                        {error}
                                    </div>
                                )}
                                {!loading && !error && (
                                    <table className="w-full divide-y divide-gray-100 text-sm">
                                        <thead className="bg-gray-50/50">
                                            <tr>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Label</th>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Value (Internal)</th>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Calculation Value</th>
                                                <th className="px-6 py-3 text-right font-semibold text-gray-600 w-32">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 bg-white">
                                            {constructionTypes.length === 0 ? (
                                                <tr>
                                                    <td colSpan="4" className="px-6 py-10 text-center text-gray-400">
                                                        No construction types found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                constructionTypes.map((item) => (
                                                    <tr key={item.Id} className="hover:bg-gray-50/80 transition-colors group">
                                                        <td className="px-6 py-3">
                                                            <span className="font-medium text-gray-800">{item.Label}</span>
                                                        </td>
                                                        <td className="px-6 py-3">
                                                            <span className="text-gray-500 font-mono text-xs">{item.Value}</span>
                                                        </td>
                                                        <td className="px-6 py-3">
                                                            <span className="text-gray-500">{item.CalculationValue}</span>
                                                        </td>
                                                        <td className="px-6 py-3 text-right">
                                                            <button
                                                                onClick={() => handleOpenModal(item)}
                                                                className="p-2 text-gray-400 hover:text-[#154270] hover:bg-white rounded-lg transition-all hover:shadow-sm"
                                                            >
                                                                <Edit2 size={16} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}
                    {activeSubTab === "time" && (
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-white to-gray-50">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">Best Time to Contact</h3>
                                    <p className="text-sm text-gray-500 mt-1">Define available time slots for contacting consumers.</p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={fetchSettings}
                                        disabled={loading}
                                        className="p-2 text-gray-400 hover:text-[#2A6EEA] hover:bg-blue-50 rounded-lg transition-colors border border-gray-200"
                                    >
                                        <RotateCcw size={18} className={loading ? "animate-spin" : ""} />
                                    </button>
                                    <button
                                        onClick={() => handleOpenTimeModal()}
                                        className="flex items-center gap-2 bg-[#154270] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#0d2b4a] transition-all shadow-md active:scale-95"
                                    >
                                        <Plus size={18} /> Add New Slot
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                {loading && (
                                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                                        <div className="w-10 h-10 border-4 border-[#59AC78]/20 border-t-[#59AC78] rounded-full animate-spin"></div>
                                        <p className="text-gray-500 text-sm animate-pulse">Fetching latest data...</p>
                                    </div>
                                )}
                                {!loading && (
                                    <table className="w-full divide-y divide-gray-100 text-sm">
                                        <thead className="bg-gray-50/50">
                                            <tr>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Time Slot Details</th>
                                                <th className="px-6 py-3 text-right font-semibold text-gray-600 w-32">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 bg-white">
                                            {bestTimeSlots.length === 0 ? (
                                                <tr>
                                                    <td colSpan="2" className="px-6 py-10 text-center text-gray-400">
                                                        No time slots found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                bestTimeSlots.map((item) => (
                                                    <tr key={item.Id} className="hover:bg-gray-50/80 transition-colors group">
                                                        <td className="px-6 py-3">
                                                            <span className="font-medium text-gray-800">{item.Label}</span>
                                                        </td>
                                                        <td className="px-6 py-3 text-right">
                                                            <div className="flex justify-end gap-2">
                                                                <button
                                                                    onClick={() => handleOpenTimeModal(item)}
                                                                    className="p-2 text-gray-400 hover:text-[#154270] hover:bg-white rounded-lg transition-all hover:shadow-sm"
                                                                    title="Edit Slot"
                                                                >
                                                                    <Edit2 size={16} />
                                                                </button>
                                                                {/* <button
                                                                    onClick={() => handleDeleteTime(item.Id)}
                                                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-white rounded-lg transition-all hover:shadow-sm"
                                                                    title="Delete Slot"
                                                                >
                                                                    <Trash2 size={16} />
                                                                </button> */}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}
                    {activeSubTab === "counties" && (
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-white to-gray-50">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">Counties & Pricing</h3>
                                    <p className="text-sm text-gray-500 mt-1">Manage counties and their associated lead pricing.</p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={fetchSettings}
                                        disabled={loading}
                                        className="p-2 text-gray-400 hover:text-[#2A6EEA] hover:bg-blue-50 rounded-lg transition-colors border border-gray-200"
                                    >
                                        <RotateCcw size={18} className={loading ? "animate-spin" : ""} />
                                    </button>
                                    <button
                                        onClick={() => handleOpenCountyModal()}
                                        className="flex items-center gap-2 bg-[#154270] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#0d2b4a] transition-all shadow-md active:scale-95"
                                    >
                                        <Plus size={18} /> Add New County
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                {loading && (
                                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                                        <div className="w-10 h-10 border-4 border-[#59AC78]/20 border-t-[#59AC78] rounded-full animate-spin"></div>
                                        <p className="text-gray-500 text-sm animate-pulse">Fetching latest data...</p>
                                    </div>
                                )}
                                {!loading && (
                                    <>
                                        <table className="w-full divide-y divide-gray-100 text-sm">
                                            <thead className="bg-gray-50/50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left font-semibold text-gray-600">County Name</th>
                                                    <th className="px-6 py-3 text-left font-semibold text-gray-600">Price</th>
                                                    <th className="px-6 py-3 text-left font-semibold text-gray-600">Calculation Value</th>
                                                    <th className="px-6 py-3 text-right font-semibold text-gray-600 w-32">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 bg-white">
                                                {counties.length === 0 ? (
                                                    <tr>
                                                        <td colSpan="4" className="px-6 py-10 text-center text-gray-400">
                                                            No counties found.
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    counties
                                                        .slice((currentCountyPage - 1) * itemsPerPage, currentCountyPage * itemsPerPage)
                                                        .map((item) => (
                                                            <tr key={item.Id} className="hover:bg-gray-50/80 transition-colors group">
                                                                <td className="px-6 py-3">
                                                                    <span className="font-medium text-gray-800">{item.Label}</span>
                                                                </td>
                                                                <td className="px-6 py-3">
                                                                    <span className="text-[#59AC78] font-bold">${item.Price || '0'}</span>
                                                                </td>
                                                                <td className="px-6 py-3">
                                                                    <span className="text-gray-500">{item.CalculationValue}</span>
                                                                </td>
                                                                <td className="px-6 py-3 text-right">
                                                                    <div className="flex justify-end gap-2">
                                                                        <button
                                                                            onClick={() => handleOpenCountyModal(item)}
                                                                            className="p-2 text-gray-400 hover:text-[#154270] hover:bg-white rounded-lg transition-all hover:shadow-sm"
                                                                            title="Edit County"
                                                                        >
                                                                            <Edit2 size={16} />
                                                                        </button>
                                                                        {/* <button
                                                                        onClick={() => handleDeleteCounty(item.Id)}
                                                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-white rounded-lg transition-all hover:shadow-sm"
                                                                        title="Delete County"
                                                                    >
                                                                        <Trash2 size={16} />
                                                                    </button> */}
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))
                                                )}
                                            </tbody>
                                        </table>
                                        {counties.length > itemsPerPage && (
                                            <PaginationUI
                                                current={currentCountyPage}
                                                total={Math.ceil(counties.length / itemsPerPage)}
                                                onPageChange={setCurrentCountyPage}
                                                totalItems={counties.length}
                                                itemsPerPage={itemsPerPage}
                                            />
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                    {activeSubTab === "credit" && (
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-white to-gray-50">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">Credit Score Range</h3>
                                    <p className="text-sm text-gray-500 mt-1">Manage credit score ranges for estimations.</p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={fetchSettings}
                                        disabled={loading}
                                        className="p-2 text-gray-400 hover:text-[#2A6EEA] hover:bg-blue-50 rounded-lg transition-colors border border-gray-200"
                                    >
                                        <RotateCcw size={18} className={loading ? "animate-spin" : ""} />
                                    </button>
                                    <button
                                        onClick={() => handleOpenCreditModal()}
                                        className="flex items-center gap-2 bg-[#154270] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#0d2b4a] transition-all shadow-md active:scale-95"
                                    >
                                        <Plus size={18} /> Add New Range
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                {loading && (
                                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                                        <div className="w-10 h-10 border-4 border-[#59AC78]/20 border-t-[#59AC78] rounded-full animate-spin"></div>
                                        <p className="text-gray-500 text-sm animate-pulse">Fetching latest data...</p>
                                    </div>
                                )}
                                {!loading && (
                                    <table className="w-full divide-y divide-gray-100 text-sm">
                                        <thead className="bg-gray-50/50">
                                            <tr>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Label</th>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Value (Internal)</th>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Calculation Value</th>
                                                <th className="px-6 py-3 text-right font-semibold text-gray-600 w-32">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 bg-white">
                                            {creditScoreRanges.length === 0 ? (
                                                <tr>
                                                    <td colSpan="4" className="px-6 py-10 text-center text-gray-400">
                                                        No credit score ranges found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                creditScoreRanges.map((item) => (
                                                    <tr key={item.Id} className="hover:bg-gray-50/80 transition-colors group">
                                                        <td className="px-6 py-3">
                                                            <span className="font-medium text-gray-800">{item.Label}</span>
                                                        </td>
                                                        <td className="px-6 py-3">
                                                            <span className="text-gray-500 font-mono text-xs">{item.Value}</span>
                                                        </td>
                                                        <td className="px-6 py-3">
                                                            <span className="text-gray-500">{item.CalculationValue}</span>
                                                        </td>
                                                        <td className="px-6 py-3 text-right">
                                                            <button
                                                                onClick={() => handleOpenCreditModal(item)}
                                                                className="p-2 text-gray-400 hover:text-[#154270] hover:bg-white rounded-lg transition-all hover:shadow-sm"
                                                            >
                                                                <Edit2 size={16} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}
                    {activeSubTab === "distance" && (
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-white to-gray-50">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">Distance From Coast</h3>
                                    <p className="text-sm text-gray-500 mt-1">Manage distance from coast categories.</p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={fetchSettings}
                                        disabled={loading}
                                        className="p-2 text-gray-400 hover:text-[#2A6EEA] hover:bg-blue-50 rounded-lg transition-colors border border-gray-200"
                                    >
                                        <RotateCcw size={18} className={loading ? "animate-spin" : ""} />
                                    </button>
                                    <button
                                        onClick={() => handleOpenDistanceModal()}
                                        className="flex items-center gap-2 bg-[#154270] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#0d2b4a] transition-all shadow-md active:scale-95"
                                    >
                                        <Plus size={18} /> Add New Distance
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                {loading && (
                                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                                        <div className="w-10 h-10 border-4 border-[#59AC78]/20 border-t-[#59AC78] rounded-full animate-spin"></div>
                                        <p className="text-gray-500 text-sm animate-pulse">Fetching latest data...</p>
                                    </div>
                                )}
                                {!loading && (
                                    <table className="w-full divide-y divide-gray-100 text-sm">
                                        <thead className="bg-gray-50/50">
                                            <tr>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Distance Category</th>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Value (Internal)</th>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Calculation Value</th>
                                                <th className="px-6 py-3 text-right font-semibold text-gray-600 w-32">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 bg-white">
                                            {distanceFromCoast.length === 0 ? (
                                                <tr>
                                                    <td colSpan="4" className="px-6 py-10 text-center text-gray-400">
                                                        No distance records found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                distanceFromCoast.map((item) => (
                                                    <tr key={item.Id} className="hover:bg-gray-50/80 transition-colors group">
                                                        <td className="px-6 py-3">
                                                            <span className="font-medium text-gray-800">{item.Label}</span>
                                                        </td>
                                                        <td className="px-6 py-3">
                                                            <span className="text-gray-500 font-mono text-xs">{item.Value}</span>
                                                        </td>
                                                        <td className="px-6 py-3">
                                                            <span className="text-gray-500">{item.CalculationValue}</span>
                                                        </td>
                                                        <td className="px-6 py-3 text-right">
                                                            <button
                                                                onClick={() => handleOpenDistanceModal(item)}
                                                                className="p-2 text-gray-400 hover:text-[#154270] hover:bg-white rounded-lg transition-all hover:shadow-sm"
                                                            >
                                                                <Edit2 size={16} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}
                    {activeSubTab === "deductible" && (
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-white to-gray-50">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">Hurricane Deductible</h3>
                                    <p className="text-sm text-gray-500 mt-1">Manage available hurricane deductible options for property insurance.</p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={fetchSettings}
                                        className="p-2 text-gray-400 hover:text-[#2A6EEA] hover:bg-blue-50 rounded-lg transition-colors border border-gray-200"
                                    >
                                        <RotateCcw size={18} className={loading ? "animate-spin" : ""} />
                                    </button>
                                    <button
                                        onClick={() => handleOpenDeductibleModal()}
                                        className="flex items-center gap-2 bg-[#154270] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#0d2b4a] transition-all shadow-md active:scale-95"
                                    >
                                        <Plus size={18} /> Add New Deductible
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                {loading && (
                                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                                        <div className="w-10 h-10 border-4 border-[#59AC78]/20 border-t-[#59AC78] rounded-full animate-spin"></div>
                                        <p className="text-gray-500 text-sm animate-pulse">Fetching latest data...</p>
                                    </div>
                                )}
                                {!loading && (
                                    <table className="w-full divide-y divide-gray-100 text-sm">
                                        <thead className="bg-gray-50/50">
                                            <tr>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Deductible Percentage</th>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Value (Internal)</th>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Calculation Value</th>
                                                <th className="px-6 py-3 text-right font-semibold text-gray-600 w-32">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 bg-white">
                                            {hurricaneDeductibles.length === 0 ? (
                                                <tr>
                                                    <td colSpan="4" className="px-6 py-10 text-center text-gray-400">
                                                        No deductible records found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                hurricaneDeductibles.map((item) => (
                                                    <tr key={item.Id} className="hover:bg-gray-50/80 transition-colors group">
                                                        <td className="px-6 py-3">
                                                            <span className="font-medium text-gray-800">{item.Label}</span>
                                                        </td>
                                                        <td className="px-6 py-3">
                                                            <span className="text-gray-500 font-mono text-xs">{item.Value}</span>
                                                        </td>
                                                        <td className="px-6 py-3">
                                                            <span className="text-gray-500">{item.CalculationValue}</span>
                                                        </td>
                                                        <td className="px-6 py-3 text-right">
                                                            <button
                                                                onClick={() => handleOpenDeductibleModal(item)}
                                                                className="p-2 text-gray-400 hover:text-[#154270] hover:bg-white rounded-lg transition-all hover:shadow-sm"
                                                            >
                                                                <Edit2 size={16} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}
                    {activeSubTab === "protection" && (
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-white to-gray-50">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">Hurricane Protection</h3>
                                    <p className="text-sm text-gray-500 mt-1">Define types of hurricane protection modules for assessment.</p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={fetchSettings}
                                        className="p-2 text-gray-400 hover:text-[#2A6EEA] hover:bg-blue-50 rounded-lg transition-colors border border-gray-200"
                                    >
                                        <RotateCcw size={18} className={loading ? "animate-spin" : ""} />
                                    </button>
                                    <button
                                        onClick={() => handleOpenProtectionModal()}
                                        className="flex items-center gap-2 bg-[#154270] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#0d2b4a] transition-all shadow-md active:scale-95"
                                    >
                                        <Plus size={18} /> Add New Protection
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                {loading && (
                                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                                        <div className="w-10 h-10 border-4 border-[#59AC78]/20 border-t-[#59AC78] rounded-full animate-spin"></div>
                                        <p className="text-gray-500 text-sm animate-pulse">Fetching latest data...</p>
                                    </div>
                                )}
                                {!loading && (
                                    <table className="w-full divide-y divide-gray-100 text-sm">
                                        <thead className="bg-gray-50/50">
                                            <tr>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Label</th>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Value (Internal)</th>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Calculation Value</th>
                                                <th className="px-6 py-3 text-right font-semibold text-gray-600 w-32">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 bg-white">
                                            {hurricaneProtections.length === 0 ? (
                                                <tr>
                                                    <td colSpan="4" className="px-6 py-10 text-center text-gray-400">
                                                        No protection records found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                hurricaneProtections.map((item) => (
                                                    <tr key={item.Id} className="hover:bg-gray-50/80 transition-colors group">
                                                        <td className="px-6 py-3">
                                                            <span className="font-medium text-gray-800">{item.Label}</span>
                                                        </td>
                                                        <td className="px-6 py-3">
                                                            <span className="text-gray-500 font-mono text-xs">{item.Value}</span>
                                                        </td>
                                                        <td className="px-6 py-3">
                                                            <span className="text-gray-500">{item.CalculationValue}</span>
                                                        </td>
                                                        <td className="px-6 py-3 text-right">
                                                            <button
                                                                onClick={() => handleOpenProtectionModal(item)}
                                                                className="p-2 text-gray-400 hover:text-[#154270] hover:bg-white rounded-lg transition-all hover:shadow-sm"
                                                            >
                                                                <Edit2 size={16} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}
                    {activeSubTab === "roof" && (
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-white to-gray-50">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">Roof Type</h3>
                                    <p className="text-sm text-gray-500 mt-1">Manage roof construction types and materials.</p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={fetchSettings}
                                        className="p-2 text-gray-400 hover:text-[#2A6EEA] hover:bg-blue-50 rounded-lg transition-colors border border-gray-200"
                                    >
                                        <RotateCcw size={18} className={loading ? "animate-spin" : ""} />
                                    </button>
                                    <button
                                        onClick={() => handleOpenRoofModal()}
                                        className="flex items-center gap-2 bg-[#154270] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#0d2b4a] transition-all shadow-md active:scale-95"
                                    >
                                        <Plus size={18} /> Add New Roof Type
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                {loading && (
                                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                                        <div className="w-10 h-10 border-4 border-[#59AC78]/20 border-t-[#59AC78] rounded-full animate-spin"></div>
                                        <p className="text-gray-500 text-sm animate-pulse">Fetching latest data...</p>
                                    </div>
                                )}
                                {!loading && (
                                    <table className="w-full divide-y divide-gray-100 text-sm">
                                        <thead className="bg-gray-50/50">
                                            <tr>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Label</th>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Value (Internal)</th>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Calculation Value</th>
                                                <th className="px-6 py-3 text-right font-semibold text-gray-600 w-32">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 bg-white">
                                            {roofTypes.length === 0 ? (
                                                <tr>
                                                    <td colSpan="4" className="px-6 py-10 text-center text-gray-400">
                                                        No roof types found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                roofTypes.map((item) => (
                                                    <tr key={item.Id} className="hover:bg-gray-50/80 transition-colors group">
                                                        <td className="px-6 py-3">
                                                            <span className="font-medium text-gray-800">{item.Label}</span>
                                                        </td>
                                                        <td className="px-6 py-3">
                                                            <span className="text-gray-500 font-mono text-xs">{item.Value}</span>
                                                        </td>
                                                        <td className="px-6 py-3">
                                                            <span className="text-gray-500">{item.CalculationValue}</span>
                                                        </td>
                                                        <td className="px-6 py-3 text-right">
                                                            <button
                                                                onClick={() => handleOpenRoofModal(item)}
                                                                className="p-2 text-gray-400 hover:text-[#154270] hover:bg-white rounded-lg transition-all hover:shadow-sm"
                                                            >
                                                                <Edit2 size={16} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}
                    {activeSubTab === "social" && (
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-white to-gray-50">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">Social Media</h3>
                                    <p className="text-sm text-gray-500 mt-1">Manage social media links.</p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={fetchSettings}
                                        className="p-2 text-gray-400 hover:text-[#2A6EEA] hover:bg-blue-50 rounded-lg transition-colors border border-gray-200"
                                    >
                                        <RotateCcw size={18} className={loading ? "animate-spin" : ""} />
                                    </button>
                                    <button
                                        onClick={() => handleOpenSocialModal()}
                                        className="flex items-center gap-2 bg-[#154270] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#0d2b4a] transition-all shadow-md active:scale-95"
                                    >
                                        <Plus size={18} /> Add New
                                    </button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                {!loading && (
                                    <table className="w-full divide-y divide-gray-100 text-sm">
                                        <thead className="bg-gray-50/50">
                                            <tr>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Platform Name</th>
                                                <th className="px-6 py-3 text-left font-semibold text-gray-600">Link URL</th>
                                                <th className="px-6 py-3 text-right font-semibold text-gray-600 w-32">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 bg-white">
                                            {socialMedias.length === 0 ? (
                                                <tr>
                                                    <td colSpan="3" className="px-6 py-10 text-center text-gray-400">
                                                        No social media found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                socialMedias.map((item) => (
                                                    <tr key={item.Id} className="hover:bg-gray-50/80 transition-colors group">
                                                        <td className="px-6 py-3">
                                                            <span className="font-medium text-gray-800">{item.Label}</span>
                                                        </td>
                                                        <td className="px-6 py-3">
                                                            <a href={item.Value} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline text-xs max-w-xs truncate block">{item.Value}</a>
                                                        </td>
                                                        <td className="px-6 py-3 text-right">
                                                            <button
                                                                onClick={() => handleOpenSocialModal(item)}
                                                                className="p-2 text-gray-400 hover:text-[#154270] hover:bg-white rounded-lg transition-all hover:shadow-sm"
                                                            >
                                                                <Edit2 size={16} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}
                    {(activeSubTab === "general" || activeSubTab === "security") && (
                        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center shadow-sm">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                                <SettingsIcon size={32} className="text-gray-300" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-800">Coming Soon</h3>
                            <p className="text-gray-500 max-w-xs mx-auto mt-2">
                                This settings module is currently under development and will be available in the next update.
                            </p>
                        </div>
                    )}
                </div>
            </div >
            {/* Modal Overlay */}
            {
                modalOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-[#154270]">
                                    {editingItem ? "Edit Type" : "Add New Type"}
                                </h3>
                                <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSave} className="p-6 space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Value</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Value"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.value}
                                            onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Label</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Label"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.label}
                                            onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Calculation Value</label>
                                    <input
                                        required
                                        type="number"
                                        placeholder="Calculation Value"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                        value={formData.calculationValue}
                                        onChange={(e) => setFormData({ ...formData, calculationValue: e.target.value })}
                                    />
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setModalOpen(false)}
                                        className="flex-1 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        disabled={saving}
                                        type="submit"
                                        className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-[#154270] to-[#59AC78] text-white font-bold shadow-lg shadow-[#154270]/20 hover:shadow-[#154270]/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {saving ? <RotateCcw size={18} className="animate-spin" /> : <Save size={18} />}
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
            {/* Best Time to Contact Modal */}
            {
                timeModalOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-[#154270]">
                                    {editingItem ? "Edit Time Slot" : "Add Time Slot"}
                                </h3>
                                <button onClick={() => setTimeModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSaveTime} className="p-6 space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Time Slot Details</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="e.g. Afternoon (12 PM - 5 PM)"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                        value={formData.label}
                                        onChange={(e) => setFormData({ ...formData, label: e.target.value, value: e.target.value })}
                                    />
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setTimeModalOpen(false)}
                                        className="flex-1 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        disabled={saving}
                                        type="submit"
                                        className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-[#154270] to-[#59AC78] text-white font-bold shadow-lg shadow-[#154270]/20 hover:shadow-[#154270]/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {saving ? <RotateCcw size={18} className="animate-spin" /> : <Save size={18} />}
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
            {/* County Modal */}
            {
                countyModalOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-[#154270]">
                                    {editingItem ? "Edit County" : "Add New County"}
                                </h3>
                                <button onClick={() => setCountyModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSaveCounty} className="p-6 space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Value</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Value"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={countyFormData.value}
                                            onChange={(e) => setCountyFormData({ ...countyFormData, value: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Label</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Label"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={countyFormData.label}
                                            onChange={(e) => setCountyFormData({ ...countyFormData, label: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Price ($)</label>
                                        <input
                                            required
                                            type="number"
                                            placeholder="Price"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={countyFormData.price}
                                            onChange={(e) => setCountyFormData({ ...countyFormData, price: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Calculation Value</label>
                                        <input
                                            required
                                            type="number"
                                            placeholder="Calculation Value"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={countyFormData.calculationValue}
                                            onChange={(e) => setCountyFormData({ ...countyFormData, calculationValue: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setCountyModalOpen(false)}
                                        className="flex-1 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        disabled={saving}
                                        type="submit"
                                        className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-[#154270] to-[#59AC78] text-white font-bold shadow-lg shadow-[#154270]/20 hover:shadow-[#154270]/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {saving ? <RotateCcw size={18} className="animate-spin" /> : <Save size={18} />}
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
            {/* Credit Score Modal */}
            {
                creditScoreModalOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-[#154270]">
                                    {editingItem ? "Edit Range" : "Add Credit Score Range"}
                                </h3>
                                <button onClick={() => setCreditScoreModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSaveCreditScore} className="p-6 space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Value</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Value"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.value}
                                            onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Label</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Label"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.label}
                                            onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Calculation Value</label>
                                    <input
                                        required
                                        type="number"
                                        placeholder="Calculation Value"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                        value={formData.calculationValue}
                                        onChange={(e) => setFormData({ ...formData, calculationValue: e.target.value })}
                                    />
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setCreditScoreModalOpen(false)}
                                        className="flex-1 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        disabled={saving}
                                        type="submit"
                                        className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-[#154270] to-[#59AC78] text-white font-bold shadow-lg shadow-[#154270]/20 hover:shadow-[#154270]/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {saving ? <RotateCcw size={18} className="animate-spin" /> : <Save size={18} />}
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
            {/* Distance From Coast Modal */}
            {
                distanceModalOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-[#154270]">
                                    {editingItem ? "Edit Distance" : "Add Distance From Coast"}
                                </h3>
                                <button onClick={() => setDistanceModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSaveDistance} className="p-6 space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Value</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Value"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.value}
                                            onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Label</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Label"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.label}
                                            onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Calculation Value</label>
                                    <input
                                        required
                                        type="number"
                                        placeholder="Calculation Value"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                        value={formData.calculationValue}
                                        onChange={(e) => setFormData({ ...formData, calculationValue: e.target.value })}
                                    />
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setDistanceModalOpen(false)}
                                        className="flex-1 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        disabled={saving}
                                        type="submit"
                                        className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-[#154270] to-[#59AC78] text-white font-bold shadow-lg shadow-[#154270]/20 hover:shadow-[#154270]/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {saving ? <RotateCcw size={18} className="animate-spin" /> : <Save size={18} />}
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
            {/* Deductible Modal */}
            {
                deductibleModalOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-[#154270]">
                                    {editingItem ? "Edit Deductible" : "Add Hurricane Deductible"}
                                </h3>
                                <button onClick={() => setDeductibleModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSaveDeductible} className="p-6 space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Value</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Value"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.value}
                                            onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Label</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Label"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.label}
                                            onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Calculation Value</label>
                                    <input
                                        required
                                        type="number"
                                        placeholder="Calculation Value"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                        value={formData.calculationValue}
                                        onChange={(e) => setFormData({ ...formData, calculationValue: e.target.value })}
                                    />
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setDeductibleModalOpen(false)}
                                        className="flex-1 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        disabled={saving}
                                        type="submit"
                                        className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-[#154270] to-[#59AC78] text-white font-bold shadow-lg shadow-[#154270]/20 hover:shadow-[#154270]/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {saving ? <RotateCcw size={18} className="animate-spin" /> : <Save size={18} />}
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
            {/* Protection Modal */}
            {
                protectionModalOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-[#154270]">
                                    {editingItem ? "Edit Protection" : "Add Hurricane Protection"}
                                </h3>
                                <button onClick={() => setProtectionModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSaveProtection} className="p-6 space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Value</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Value"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.value}
                                            onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Label</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Label"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.label}
                                            onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Calculation Value</label>
                                    <input
                                        required
                                        type="number"
                                        placeholder="Calculation Value"
                                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                        value={formData.calculationValue}
                                        onChange={(e) => setFormData({ ...formData, calculationValue: e.target.value })}
                                    />
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setProtectionModalOpen(false)}
                                        className="flex-1 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        disabled={saving}
                                        type="submit"
                                        className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-[#154270] to-[#59AC78] text-white font-bold shadow-lg shadow-[#154270]/20 hover:shadow-[#154270]/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {saving ? <RotateCcw size={18} className="animate-spin" /> : <Save size={18} />}
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
            {/* Roof Modal */}
            {
                roofModalOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-[#154270]">
                                    {editingItem ? "Edit Roof Type" : "Add Roof Type"}
                                </h3>
                                <button onClick={() => setRoofModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSaveRoof} className="p-6 space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Value</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Value"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.value}
                                            onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Label</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Label"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.label}
                                            onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Calculation Value</label>
                                        <input
                                            required
                                            type="number"
                                            placeholder="Calculation Value"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.calculationValue}
                                            onChange={(e) => setFormData({ ...formData, calculationValue: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setRoofModalOpen(false)}
                                        className="flex-1 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        disabled={saving}
                                        type="submit"
                                        className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-[#154270] to-[#59AC78] text-white font-bold shadow-lg shadow-[#154270]/20 hover:shadow-[#154270]/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {saving ? <RotateCcw size={18} className="animate-spin" /> : <Save size={18} />}
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
            {/* Social Media Modal */}
            {
                socialModalOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-[#154270]">
                                    {editingItem ? "Edit Social Media" : "Add Social Media"}
                                </h3>
                                <button onClick={() => setSocialModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSaveSocial} className="p-6 space-y-5">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Platform Name</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="e.g. Facebook"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.label} // Mapped to name
                                            onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Link URL</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="https://..."
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#59AC78]/30 focus:border-[#59AC78] outline-none transition-all placeholder:text-gray-300"
                                            value={formData.value} // Mapped to link
                                            onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button type="button" onClick={() => setSocialModalOpen(false)} className="flex-1 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50">Cancel</button>
                                    <button type="submit" disabled={saving} className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-[#154270] to-[#59AC78] text-white font-bold shadow-lg shadow-[#154270]/20 hover:shadow-[#154270]/30 hover:-translate-y-0.5 transition-all disabled:opacity-50">{saving ? "Saving..." : "Save"}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
            {/* CUSTOM ALERT/CONFIRM MODAL */}
            {
                modalConfig.show && (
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
                                    {modalConfig.type === 'error' && <Trash2 size={32} />}
                                    {modalConfig.type === 'warning' && <AlertCircle size={32} />}
                                    {modalConfig.type === 'info' && <Mail size={32} />}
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
                )
            }
        </div >
    );
}
const TabButton = ({ active, onClick, label }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center px-5 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 ${active
            ? "bg-white text-[#154270] shadow-sm border-l-4 border-l-[#59AC78]"
            : "text-gray-500 hover:bg-white/50 hover:text-gray-700"
            }`}
    >
        {label}
    </button>
);