import React from "react";
import { X, Info } from "lucide-react";

export default function FinalEstimationPopup({ lead, onClose }) {
    if (!lead) return null;

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0,
        }).format(Number(val) || 0);
    };

    const breakdownData = [
        { label: "Dwelling Coverage", value: lead.dwellingCoverage },
        { label: "Personal Property", value: lead.personalProperty },
        { label: "Liability Protection", value: lead.liability },
        { label: "Medical Payments", value: lead.medicalPayments },
        { label: "Loss of Use", value: lead.lossOfUse },
    ];

    const rateFactors = [
        { label: "Location Factor", value: lead.locationFactor },
        { label: "Construction Factor", value: lead.constructionFactor },
        { label: "Age Factor", value: lead.ageFactor },
        { label: "Credit Factor", value: lead.creditFactor },
        { label: "Roof Factor", value: lead.roofFactor },
        { label: "Hurricane Factor", value: lead.hurricaneFactor },
        { label: "Coastal Factor", value: lead.coastalFactor },
        { label: "Deductible Factor", value: lead.deductibleFactor },
        { label: "SqFt Factor", value: lead.sqFtFactor },
    ];

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-[32px] w-full max-w-[500px] overflow-hidden shadow-2xl relative animate-in fade-in zoom-in duration-300 font-['DM_Sans',sans-serif]">

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-600 transition-colors z-20 bg-white/50 backdrop-blur-md rounded-full shadow-sm"
                >
                    <X size={20} />
                </button>

                <div className="p-8 max-h-[90vh] overflow-y-auto custom-scrollbar">
                    <h2 className="text-2xl font-bold text-center text-[#154270] mb-8">Estimated Cost</h2>

                    {/* Pricing Card */}
                    <div className="bg-gradient-to-br from-[#4194F2] via-[#5AC3B1] to-[#6FF184] rounded-[24px] p-6 text-white shadow-xl relative overflow-hidden mb-8 group">
                        {/* Background elements - Glassy circles */}
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl group-hover:scale-110 transition-transform duration-700" />
                        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-2xl group-hover:scale-110 transition-transform duration-700" />

                        <div className="absolute top-0 right-0 p-4 opacity-20 transform translate-x-4 -translate-y-4 pointer-events-none">
                            <svg width="120" height="120" viewBox="0 0 100 100" fill="none">
                                <path d="M0 0L100 100M100 0L0 100" stroke="white" strokeWidth="2" />
                            </svg>
                        </div>

                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30 shadow-inner">
                                <img src="https://img.icons8.com/ios-filled/32/ffffff/home.png" alt="Home" className="w-7 h-7" />
                            </div>
                            <div>
                                <p className="text-white/80 text-sm font-medium tracking-wide">Basic Plan</p>
                                <div className="flex items-baseline">
                                    <span className="text-4xl font-extrabold tracking-tight">{formatCurrency(lead.annualPremium)}</span>
                                    <span className="text-white/90 text-lg ml-1 font-medium">/year</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4 pt-5 border-t border-white/20">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-white/80 font-medium">Policy Duration</span>
                                <span className="font-bold bg-white/10 px-3 py-1 rounded-full backdrop-blur-md border border-white/10">12 months</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-white/80 font-medium">Payment Options</span>
                                <span className="font-bold">
                                    Pay annually or <span className="bg-white text-[#56B69E] px-2 py-0.5 rounded-md shadow-sm mx-1">${lead.monthlyPremium}</span>/month
                                </span>
                            </div>
                            <div className="flex justify-between items-start text-sm">
                                <span className="text-white/80 font-medium">Coverage</span>
                                <span className="font-bold text-right max-w-[220px] leading-snug">Structure, belongings, hurricane damage</span>
                            </div>
                        </div>
                    </div>

                    {/* Summary Text */}
                    {/* <p className="text-gray-500 text-[13.5px] leading-relaxed mb-8 px-1">
                        This plan typically includes coverage for home's structure, personal belongings, liability protection, & hurricane related damages, subject to your selected deductible. <span className="text-[#2A6EEA] cursor-pointer font-bold hover:underline">See more</span>
                    </p> */}

                    {/* Coverage Breakdown */}
                    <div className="mb-8">
                        <h3 className="text-xl font-bold text-[#154270] mb-1">Coverage Breakdown</h3>
                        <p className="text-gray-400 text-xs mb-6 font-medium">Here's how your {formatCurrency(lead.annualPremium)}/year premium breaks down</p>

                        <div className="space-y-4 bg-gray-50/50 rounded-[20px] p-5 border border-gray-100">
                            {breakdownData.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center group/item hover:translate-x-1 transition-transform">
                                    <span className="text-gray-600 text-sm font-medium group-hover/item:text-[#154270] transition-colors">{item.label}</span>
                                    <div className="flex-1 mx-4 border-b border-dashed border-gray-300 h-0.5 mt-1" />
                                    <span className="text-[#154270] font-extrabold text-[15px]">{formatCurrency(item.value)}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Rate Factors */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-[#154270]">Rate Factors</h3>
                            <div className="p-1.5 bg-blue-50 text-blue-400 rounded-lg">
                                <Info size={16} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-x-10 gap-y-4 px-1">
                            {rateFactors.map((factor, idx) => (
                                <div key={idx} className="flex justify-between items-center group/factor">
                                    <span className="text-gray-500 text-[13px] font-medium group-hover/factor:text-gray-700 transition-colors truncate pr-2">{factor.label}</span>
                                    <span className="text-[#59AC78] font-bold text-sm bg-[#E7F7ED] px-2 py-0.5 rounded-lg whitespace-nowrap min-w-[40px] text-center">{factor.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Best Time to Connect */}
                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <div className="flex items-center gap-2 mb-2">
                            {/* <img src="https://img.icons8.com/ios/20/154270/clock--v1.png" alt="Clock" className="w-4 h-4" /> */}
                            <h3 className="text-sm font-bold text-[#154270]">Best Time to Connect</h3>
                        </div>
                        <div className="bg-blue-50/50 rounded-xl px-4 py-3 border border-blue-100/50">
                            <p className="text-[#154270] font-semibold text-sm">
                                {lead.bestTime || "Not Specified"}
                            </p>
                        </div>
                    </div>

                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: #e5e7eb;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
            `}} />
        </div>
    );
}
