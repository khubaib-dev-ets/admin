import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, User, Settings, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ProfileDropdown({ user, onProfileClick }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    const navigate = useNavigate();
    const avatar = user?.PictureUrl || "https://ui-avatars.com/api/?name=" + encodeURIComponent(user?.FirstName || "A");

    // close on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        localStorage.clear();
        navigate("/");
    };

    return (
        <div className="relative" ref={ref}>
            {/* Profile Button */}
            <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 transition-all"
            >
                <img
                    src={avatar}
                    alt="profile"
                    className="h-8 w-8 rounded-full object-cover border-2 border-gray-200"
                />
                <div className="text-left hidden md:block">
                    <p className="text-sm font-semibold text-gray-800">
                        {user?.FirstName} {user?.LastName}
                    </p>
                    <p className="text-xs text-gray-500">Administrator</p>
                </div>
                <ChevronDown
                    size={16}
                    className={`text-gray-500 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                />
            </button>

            {/* Dropdown Menu */}
            {open && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-4 border-b border-gray-100 bg-gradient-to-br from-[#154270]/5 to-[#59AC78]/5">
                        <div className="flex items-center gap-3">
                            <img
                                src={avatar}
                                alt="profile"
                                className="h-12 w-12 rounded-full object-cover border-2 border-white shadow-sm"
                            />
                            <div>
                                <p className="text-sm font-bold text-gray-800">
                                    {user?.FirstName} {user?.LastName}
                                </p>
                                <p className="text-xs text-gray-500">{user?.Email || "admin@fie.com"}</p>
                            </div>
                        </div>
                    </div>

                    <div className="py-2">
                        <button
                            onClick={() => {
                                setOpen(false);
                                if (onProfileClick) onProfileClick();
                            }}
                            className="w-full px-4 py-2.5 hover:bg-gray-50 transition-colors flex items-center gap-3 text-left group"
                        >
                            <div className="p-1.5 rounded-lg bg-blue-50 group-hover:bg-blue-100 transition-colors">
                                <User size={16} className="text-[#154270]" />
                            </div>
                            <span className="text-sm font-medium text-gray-700">My Profile</span>
                        </button>

                        {/* <button
                            className="w-full px-4 py-2.5 hover:bg-gray-50 transition-colors flex items-center gap-3 text-left group"
                        >
                            <div className="p-1.5 rounded-lg bg-gray-50 group-hover:bg-gray-100 transition-colors">
                                <Settings size={16} className="text-gray-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-700">Settings</span>
                        </button> */}
                    </div>

                    <div className="border-t border-gray-100 ">
                        <button
                            onClick={handleLogout}
                            className="w-full px-4 py-2.5 hover:bg-red-50 transition-colors flex items-center gap-3 text-left group"
                        >
                            <div className="p-1.5 rounded-lg bg-red-50 group-hover:bg-red-100 transition-colors">
                                <LogOut size={16} className="text-red-500" />
                            </div>
                            <span className="text-sm font-medium text-red-600">Logout</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
