"use client";

import { useEffect, useState } from "react";
import { useToast } from "../../components/ToastProvider";

interface Ledger {
    id: number;
    name: string;
    type: string;
}

interface Transaction {
    id: number;
    date: string;
    description: string;
    debit_ledger_id: number;
    credit_ledger_id: number;
    amount: number;
}

export default function TransactionsPage() {
    const { showToast } = useToast();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [ledgers, setLedgers] = useState<Ledger[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Default to today's date formatted as YYYY-MM-DD
    const today = new Date().toISOString().split("T")[0];

    const [formData, setFormData] = useState({
        date: today,
        description: "",
        debit_ledger_id: "",
        credit_ledger_id: "",
        amount: "",
    });

    const fetchData = async () => {
        setIsLoading(true);
        try {
            // Fetch both transactions and ledgers in parallel
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            const [transRes, ledgersRes] = await Promise.all([
                fetch(`${baseUrl}/transactions`),
                fetch(`${baseUrl}/ledgers`),
            ]);

            if (transRes.ok && ledgersRes.ok) {
                const transData = await transRes.json();
                const ledgersData = await ledgersRes.json();
                setTransactions(transData);
                setLedgers(ledgersData);
            } else {
                console.error("Failed to fetch data");
                showToast("Failed to fetch transactions and ledgers.", "error");
            }
        } catch (error) {
            console.error("Error fetching data:", error);
            showToast("Network error. Could not connect to API.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.debit_ledger_id === formData.credit_ledger_id) {
            showToast("Debit and Credit ledgers cannot be the same.", "warning");
            return;
        }

        try {
            const payload = {
                ...formData,
                debit_ledger_id: parseInt(formData.debit_ledger_id),
                credit_ledger_id: parseInt(formData.credit_ledger_id),
                amount: parseFloat(formData.amount),
            };

            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
            const res = await fetch(`${baseUrl}/transactions`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                setIsModalOpen(false);
                setFormData({
                    date: today,
                    description: "",
                    debit_ledger_id: "",
                    credit_ledger_id: "",
                    amount: "",
                });
                showToast("Transaction recorded successfully!", "success");
                fetchData(); // Refresh the list
            } else {
                const errorData = await res.json();
                showToast(`Failed to create transaction: ${JSON.stringify(errorData)}`, "error");
            }
        } catch (error) {
            console.error("Error creating transaction:", error);
            showToast("Network error. Make sure your backend API is running.", "error");
        }
    };

    // Helper to get ledger name from ID
    const getLedgerName = (id: number) => {
        const ledger = ledgers.find((l) => l.id === id);
        return ledger ? ledger.name : `Unknown (${id})`;
    };

    return (
        <div className="min-h-screen bg-transparent p-6 font-sans text-slate-900 pb-12">
            <div className="max-w-6xl mx-auto pt-2">
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
                        <p className="text-slate-500 mt-1">Record and monitor your accounting entries.</p>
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
                        Add Transaction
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
                                            Date
                                        </th>
                                        <th className="p-4 font-semibold text-slate-600 text-sm tracking-wide">
                                            Description
                                        </th>
                                        <th className="p-4 font-semibold text-slate-600 text-sm tracking-wide">
                                            Debit Ledger
                                        </th>
                                        <th className="p-4 font-semibold text-slate-600 text-sm tracking-wide">
                                            Credit Ledger
                                        </th>
                                        <th className="p-4 font-semibold text-slate-600 text-sm tracking-wide text-right">
                                            Amount
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {transactions.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={5}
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
                                                <p className="text-lg font-medium text-slate-900">No transactions found</p>
                                                <p className="text-sm">Record your first accounting entry.</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        transactions.map((txn) => (
                                            <tr
                                                key={txn.id}
                                                className="hover:bg-slate-50/80 transition-colors group"
                                            >
                                                <td className="p-4 text-sm text-slate-600 border-l-[3px] border-transparent group-hover:border-indigo-500">
                                                    {new Date(txn.date).toLocaleDateString()}
                                                </td>
                                                <td className="p-4 font-medium text-slate-900">
                                                    {txn.description}
                                                </td>
                                                <td className="p-4 text-slate-700">
                                                    <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                                                        {getLedgerName(txn.debit_ledger_id)}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-slate-700">
                                                    <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                                                        {getLedgerName(txn.credit_ledger_id)}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-right font-semibold text-slate-900">
                                                    ${typeof txn.amount === "number" ? txn.amount.toFixed(2) : "0.00"}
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
                        <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden transform transition-all animate-in zoom-in-95 duration-200">
                            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                <h3 className="text-xl font-semibold text-slate-900">Record Transaction</h3>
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
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                                Date
                                            </label>
                                            <input
                                                type="date"
                                                required
                                                value={formData.date}
                                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-colors text-slate-900"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                                Amount ($)
                                            </label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0.01"
                                                required
                                                value={formData.amount}
                                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-colors"
                                                placeholder="0.00"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                            Description
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-colors"
                                            placeholder="e.g., Office Supplies, Client Payment"
                                            autoFocus
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 pt-2">
                                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                            <label className="block text-sm font-semibold text-slate-800 mb-2 flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                                                Debit Account
                                            </label>
                                            <select
                                                required
                                                value={formData.debit_ledger_id}
                                                onChange={(e) => setFormData({ ...formData, debit_ledger_id: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                                            >
                                                <option value="" disabled>Select Ledger...</option>
                                                {ledgers.map((l) => (
                                                    <option key={l.id} value={l.id}>
                                                        {l.name} ({l.type})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                            <label className="block text-sm font-semibold text-slate-800 mb-2 flex items-center gap-1.5">
                                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                                Credit Account
                                            </label>
                                            <select
                                                required
                                                value={formData.credit_ledger_id}
                                                onChange={(e) => setFormData({ ...formData, credit_ledger_id: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
                                            >
                                                <option value="" disabled>Select Ledger...</option>
                                                {ledgers.map((l) => (
                                                    <option key={l.id} value={l.id}>
                                                        {l.name} ({l.type})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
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
                                        Save Transaction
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
