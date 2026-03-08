"use client";

import { useEffect, useState } from "react";
import { useToast } from "../../components/ToastProvider";

interface Ledger {
    id: number;
    name: string;
    type: string;
    balance: number;
}

export default function LedgersPage() {
    const { showToast } = useToast();
    const [ledgers, setLedgers] = useState<Ledger[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [formData, setFormData] = useState({ name: "", type: "Asset" });

    const fetchLedgers = async () => {
        try {
            setIsLoading(true);
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            const res = await fetch(`${baseUrl}/ledgers`);
            if (res.ok) {
                const data = await res.json();
                setLedgers(data);
            } else {
                console.error("Failed to fetch ledgers");
                showToast("Failed to fetch ledgers.", "error");
            }
        } catch (error) {
            console.error("Error fetching ledgers:", error);
            showToast("Network error. Could not connect to API.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchLedgers();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            const res = await fetch(`${baseUrl}/ledgers`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            if (res.ok) {
                setIsModalOpen(false);
                setFormData({ name: "", type: "Asset" });
                showToast("Ledger created successfully!", "success");
                fetchLedgers();
            } else {
                const errorData = await res.json();
                showToast(`Failed to create ledger: ${JSON.stringify(errorData)}`, "error");
            }
        } catch (error) {
            console.error("Error creating ledger:", error);
            showToast("Network error. Make sure your backend API is running.", "error");
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Are you sure you want to delete this ledger?")) return;
        try {
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            const res = await fetch(`${baseUrl}/ledgers/${id}`, {
                method: "DELETE",
            });
            if (res.ok) {
                showToast("Ledger deleted successfully.", "success");
                fetchLedgers();
            } else {
                showToast("Failed to delete ledger.", "error");
            }
        } catch (error) {
            console.error("Error deleting ledger:", error);
            showToast("Network error. Could not delete ledger.", "error");
        }
    };

    const ledgerTypes = ["Asset", "Liability", "Income", "Expense", "Equity"];

    return (
        <div className="min-h-screen bg-transparent p-6 font-sans text-slate-900 pb-12">
            <div className="max-w-6xl mx-auto pt-2">
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Ledger Accounts</h1>
                        <p className="text-slate-500 mt-1">Manage and view your company's chart of accounts.</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium transition-all shadow-sm active:scale-95"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <line x1="12" y1="5" x2="12" y2="19"></line>
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                        Add Ledger
                    </button>
                </header>

                {isLoading ? (
                    <div className="flex justify-center items-center h-48 bg-white rounded-xl shadow-sm border border-slate-200">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200">
                                        <th className="p-4 font-semibold text-slate-600 text-sm tracking-wide">
                                            Ledger Name
                                        </th>
                                        <th className="p-4 font-semibold text-slate-600 text-sm tracking-wide">
                                            Type
                                        </th>
                                        <th className="p-4 font-semibold text-slate-600 text-sm tracking-wide text-right">
                                            Balance
                                        </th>
                                        <th className="p-4 font-semibold text-slate-600 text-sm tracking-wide text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {ledgers.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="px-6 py-12 text-center text-slate-500 bg-slate-50/50"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    className="h-12 w-12 mx-auto text-slate-300 mb-3"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="2"
                                                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                                    />
                                                </svg>
                                                <p className="text-lg font-medium text-slate-900">No ledgers found</p>
                                                <p className="text-sm">Get started by creating a new ledger account.</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        ledgers.map((ledger) => (
                                            <tr
                                                key={ledger.id}
                                                className="hover:bg-slate-50/80 transition-colors group"
                                            >
                                                <td className="p-4 font-medium text-slate-900 border-l-[3px] border-transparent group-hover:border-indigo-500">
                                                    {ledger.name}
                                                </td>
                                                <td className="p-4">
                                                    <span
                                                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold
                              ${ledger.type === "Asset"
                                                                ? "bg-emerald-100 text-emerald-800"
                                                                : ledger.type === "Liability"
                                                                    ? "bg-rose-100 text-rose-800"
                                                                    : ledger.type === "Income"
                                                                        ? "bg-blue-100 text-blue-800"
                                                                        : ledger.type === "Expense"
                                                                            ? "bg-amber-100 text-amber-800"
                                                                            : "bg-purple-100 text-purple-800"
                                                            }
                            `}
                                                    >
                                                        {ledger.type}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-right font-medium text-slate-900">
                                                    ${typeof ledger.balance === "number" ? ledger.balance.toFixed(2) : "0.00"}
                                                </td>
                                                <td className="p-4 text-right">
                                                    <button
                                                        className="text-indigo-600 hover:text-indigo-800 font-medium px-3 py-1 rounded-md hover:bg-indigo-50 transition-colors mr-2 opacity-0 group-hover:opacity-100 focus:opacity-100 text-sm"
                                                        onClick={() => alert("Edit functionality coming soon")}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(ledger.id)}
                                                        className="text-red-600 hover:text-red-800 font-medium px-3 py-1 rounded-md hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 text-sm"
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Modal */}
                {isModalOpen && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all animate-in zoom-in-95 duration-200">
                            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                <h3 className="text-xl font-semibold text-slate-900">Create New Ledger</h3>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-200 transition-colors"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="24"
                                        height="24"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <line x1="18" y1="6" x2="6" y2="18"></line>
                                        <line x1="6" y1="6" x2="18" y2="18"></line>
                                    </svg>
                                </button>
                            </div>

                            <form onSubmit={handleCreate} className="p-6">
                                <div className="space-y-5">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            Ledger Name
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-colors"
                                            placeholder="e.g., Main Checking Account"
                                            autoFocus
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            Account Type
                                        </label>
                                        <select
                                            value={formData.type}
                                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-colors appearance-none"
                                        >
                                            {ledgerTypes.map((type) => (
                                                <option key={type} value={type}>
                                                    {type}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="mt-8 flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="px-5 py-2.5 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium transition-all shadow-sm active:scale-95"
                                    >
                                        Create Ledger
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
