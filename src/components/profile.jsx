import React, { useState } from "react";
import { adminUpdateProfile } from "../services/profileupdate";
import { adminChangePassword } from "../services/adminapi";
import { X, ChevronUp, ChevronDown, CheckCircle, AlertCircle } from "lucide-react";
import useBase64Image from "../hooks/useBase64Image";

export default function MyProfile({ onClose, onUpdate }) {
    const user = JSON.parse(localStorage.getItem("user"));

    const [firstName, setFirstName] = useState(user?.FirstName || "");
    const [lastName, setLastName] = useState(user?.LastName || "");
    const [email, setEmail] = useState(user?.Email || "");
    const [phone, setPhone] = useState(user?.PhoneNo || "");
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [imagePreview, setImagePreview] = useState(
        user?.PictureUrl || "/default-avatar.png"
    );

    const [imageFile, setImageFile] = useState(null);
    const [isPasswordChanging, setIsPasswordChanging] = useState(false);
    const [isPasswordSectionOpen, setIsPasswordSectionOpen] = useState(true);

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

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file size (6MB = 6 * 1024 * 1024 bytes)
            const maxSizeInBytes = 6 * 1024 * 1024; // 6MB

            if (file.size > maxSizeInBytes) {
                showAlert(
                    "Image Too Large",
                    "Please select an image smaller than 6MB.",
                    "warning"
                );
                return; // Exit the function if file is too large
            }

            // Validate file type
            const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
            if (!validImageTypes.includes(file.type)) {
                showAlert(
                    "Invalid File Type",
                    "Please select a valid image file (JPEG, PNG, GIF, or WebP).",
                    "warning"
                );
                return;
            }

            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSave = async () => {
        try {
            let pictureBase64 = user?.Picture || "";

            // 🔥 Convert new image if selected
            if (imageFile) {
                pictureBase64 = await fileToBase64(imageFile);
            }

            await adminUpdateProfile({
                firstName,
                lastName,
                email,
                phone,
                imageFile, // Send raw file for FormData
            });

            const updatedUser = {
                ...user,
                FirstName: firstName,
                LastName: lastName,
                Email: email,
                PhoneNo: phone,
                Picture: pictureBase64, // 🔥 STORE IMAGE
            };

            localStorage.setItem("user", JSON.stringify(updatedUser));
            if (onUpdate) onUpdate(updatedUser);

            showAlert("Success", "Profile updated successfully!", "success");
            // Delay closing to let user see success message
            setTimeout(() => {
                onClose();
            }, 1000);
        } catch (err) {
            console.error(err);
            showAlert("Error", "Profile update failed. Please try again.", "error");
        }
    };

    const handleChangePassword = async () => {
        if (!oldPassword || !newPassword) {
            showAlert("Validation Error", "Please fill both old and new password fields.", "warning");
            return;
        }

        setIsPasswordChanging(true);
        try {
            const res = await adminChangePassword(email, oldPassword, newPassword);
            if (res.data?.isSuccess) {
                showAlert("Success", "Password changed successfully!", "success");
                setOldPassword("");
                setNewPassword("");
            } else {
                showAlert("Error", res.data?.message || "Password change failed", "error");
            }
        } catch (err) {
            console.error(err);
            showAlert("Error", "An error occurred while changing password", "error");
        } finally {
            setIsPasswordChanging(false);
        }
    };

    const fileToBase64 = (file) =>
        new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 text-[#1F2937]">
            <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col animate-in fade-in zoom-in duration-200">

                {/* HEADER */}
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <h2 className="text-lg font-bold">My Profile</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-8 flex-1">
                    <div className="flex flex-col md:flex-row gap-8">

                        {/* AVATAR COLUMN */}
                        <div className="flex flex-col items-center gap-4 min-w-[160px]">
                            <div className="relative group">
                                <div className="w-[140px] h-[140px] rounded-full border-2 border-[#2A6EEA] p-1">
                                    <div className="w-full h-full rounded-full overflow-hidden">
                                        <img src={imagePreview || "/default-avatar.png"} className="w-full h-full object-cover" alt="Avatar" />
                                    </div>
                                </div>
                                <label className="absolute bottom-1 right-1 bg-white border border-gray-100 p-2 rounded-full cursor-pointer shadow-md hover:bg-gray-50 transition-all">
                                    <input type="file" hidden accept="image/*" onChange={handleImageChange} />
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2A6EEA" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
                                </label>
                            </div>
                            {/* <button className="text-[#2A6EEA] text-sm font-semibold hover:underline">Change Photo</button> */}
                        </div>

                        {/* FIELDS COLUMN */}
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                            <Field label="First Name" value={firstName} onChange={setFirstName} placeholder="" />
                            <Field label="Last Name" value={lastName} onChange={setLastName} placeholder="" />
                            <Field label="Email" value={email} disabled placeholder="" />
                            <Field label="Phone" value={phone} onChange={setPhone} placeholder="" />

                            {/* Dummy Fields to match image design layout if needed, but user said keep same fields */}
                            {/* We can just add spacing or keep it clean */}
                        </div>
                    </div>

                    {/* PASSWORD SECTION */}
                    <div className="mt-8 border border-gray-300 rounded-xl overflow-hidden">
                        <div
                            className="bg-[#F9FAFB] px-5 py-3 flex items-center justify-between cursor-pointer border-b border-gray-200"
                            onClick={() => setIsPasswordSectionOpen(!isPasswordSectionOpen)}
                        >
                            <span className="text-[#2A6EEA] font-bold text-sm">Change Password</span>
                            {isPasswordSectionOpen ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
                        </div>

                        {isPasswordSectionOpen && (
                            <div className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Field label="Old Password" type="password" value={oldPassword} onChange={setOldPassword} placeholder="••••••••" />
                                    <Field label="New Password" type="password" value={newPassword} onChange={setNewPassword} placeholder="••••••••" />
                                </div>
                                <div className="flex justify-end mt-4">
                                    <button
                                        onClick={handleChangePassword}
                                        disabled={isPasswordChanging}
                                        className="px-6 py-2 bg-gradient-to-r from-[#154270] to-[#2F9E5B] text-white rounded-lg text-sm font-semibold shadow-md active:scale-95 transition-all disabled:opacity-50"
                                    >
                                        {isPasswordChanging ? "Updating..." : "Update Password"}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* FOOTER */}
                <div className="px-8 py-4 border-t border-gray-200 flex justify-end gap-3 bg-white rounded-b-2xl">
                    <button
                        onClick={onClose}
                        className="px-8 py-2 border border-gray-400 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-8 py-2 bg-gradient-to-r from-[#154270] to-[#2F9E5B] text-white rounded-lg text-sm font-semibold shadow-md active:scale-95 transition-all"
                    >
                        Save Changes
                    </button>
                </div>
            </div>


            {/* CUSTOM ALERT/CONFIRM MODAL */}
            {
                modalConfig.show && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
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
                                    OK
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
}

const Field = ({ label, value, onChange, placeholder, disabled = false, type = "text" }) => (
    <div className="space-y-1">
        <label className="text-xs font-semibold text-gray-400 ml-1">{label}</label>
        <input
            type={type}
            value={value}
            onChange={onChange ? (e) => onChange(e.target.value) : undefined}
            disabled={disabled}
            placeholder={placeholder}
            className={`w-full px-4 py-2.5 rounded-lg border bg-white outline-none focus:ring-4 focus:ring-blue-500/5 transition-all
                ${disabled ? "bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed" : "border-[#A5D1FF] text-gray-700 focus:border-[#2A6EEA]"}`}
        />
    </div>
);