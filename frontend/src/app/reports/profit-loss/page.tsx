"use client";

import { useEffect, useState } from "react";
import { useToast } from "../../../components/ToastProvider";

interface Ledger {
    id: number;
    name: string;
    type: string;
    balance: number;
}

interface ProfitLossData {
    income: Ledger[];
    expenses: Ledger[];
    total_income: number;
    total_expenses: number;
    net_profit: number;
}

export default function ProfitLossPage() {
    const { showToast } = useToast();
    const [data, setData] = useState<ProfitLossData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
                const res = await fetch(`${baseUrl}/reports/profit-loss`);
                if (res.ok) {
                    const json = await res.json();
                    setData(json);
                } else {
                    console.error("Failed to fetch profit and loss data");
                    showToast("Failed to fetch profit and loss data.", "error");
                }
            } catch (error) {
                console.error("Error fetching profit and loss:", error);
                showToast("Network error. Could not connect to API.", "error");
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const formatCurrency = (amount: number) => {
        return "$" + (typeof amount === "number" ? Math.abs(amount).toFixed(2) : "0.00");
    };

    const renderSection = (title: string, items: Ledger[], total: number, colorClass: string, bgClass: string) => (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6 flex flex-col">
            <div className={`px-6 py-4 flex justify-between items-center border-b border-slate-100 ${bgClass}`}>
                <h2 className={`text-lg font-bold tracking-tight ${colorClass}`}>{title}</h2>
            </div>

            <div className="p-0 flex-1">
                <table className="w-full text-left border-collapse">
                    <tbody className="divide-y divide-slate-100">
                        {items.length === 0 ? (
                            <tr>
                                <td className="p-4 text-center text-sm text-slate-500 italic py-8">No accounts found</td>
                            </tr>
                        ) : (
                            items.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="p-4 font-medium text-slate-700">{item.name}</td>
                                    <td className="p-4 text-right text-slate-900 font-medium">{formatCurrency(item.balance)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center mt-auto">
                <span className="font-semibold text-slate-700">Total {title}</span>
                <span className={`font-bold text-lg ${colorClass}`}>{formatCurrency(total)}</span>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-transparent p-6 font-sans text-slate-900 pb-12">
            <div className="max-w-6xl mx-auto pt-2">
                <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Profit & Loss</h1>
                        <p className="text-slate-500 mt-1">Summary of revenues, costs, and expenses.</p>
                    </div>
                </header>

                {isLoading ? (
                    <div className="flex justify-center items-center h-64 bg-white rounded-xl shadow-sm border border-slate-200">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    </div>
                ) : !data ? (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center text-slate-500">
                        Failed to load profit and loss data. Ensure the API is running.
                    </div>
                ) : (
                    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
                        {renderSection("Income", data.income, data.total_income, "text-emerald-700", "bg-emerald-50")}
                        {renderSection("Expenses", data.expenses, data.total_expenses, "text-rose-700", "bg-rose-50")}

                        <div className={`mt-2 rounded-xl shadow-md overflow-hidden p-8 flex justify-between items-center transform transition hover:scale-[1.01] ${data.net_profit >= 0 ? "bg-slate-800 text-white" : "bg-rose-600 text-white"}`}>
                            <div>
                                <h3 className="text-xl font-bold text-slate-100">Net Profit</h3>
                                <p className="text-sm text-slate-300 mt-1">Total Income minus Total Expenses</p>
                            </div>
                            <span className="text-4xl font-black tracking-tight flex items-center gap-2">
                                {data.net_profit < 0 && <span className="text-rose-300">-</span>}
                                {formatCurrency(data.net_profit)}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
