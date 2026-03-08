"use client";

import { useEffect, useState } from "react";
import { useToast } from "../../../components/ToastProvider";

interface Ledger {
    id: number;
    name: string;
    type: string;
    balance: number;
}

interface BalanceSheetData {
    assets: Ledger[];
    liabilities: Ledger[];
    equity: Ledger[];
    total_assets: number;
    total_liabilities: number;
    total_equity: number;
}

export default function BalanceSheetPage() {
    const { showToast } = useToast();
    const [data, setData] = useState<BalanceSheetData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
                const res = await fetch(`${baseUrl}/reports/balance-sheet`);
                if (res.ok) {
                    const json = await res.json();
                    setData(json);
                } else {
                    console.error("Failed to fetch balance sheet data");
                    showToast("Failed to fetch balance sheet data.", "error");
                }
            } catch (error) {
                console.error("Error fetching balance sheet:", error);
                showToast("Network error. Could not connect to API.", "error");
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const formatCurrency = (amount: number) => {
        return "$" + (typeof amount === "number" ? amount.toFixed(2) : "0.00");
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
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Balance Sheet</h1>
                        <p className="text-slate-500 mt-1">Snapshot of assets, liabilities, and equity.</p>
                    </div>
                </header>

                {isLoading ? (
                    <div className="flex justify-center items-center h-64 bg-white rounded-xl shadow-sm border border-slate-200">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    </div>
                ) : !data ? (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center text-slate-500">
                        Failed to load balance sheet data. Ensure the API is running.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="flex flex-col h-full">
                            {renderSection("Assets", data.assets, data.total_assets, "text-emerald-700", "bg-emerald-50")}
                        </div>

                        <div className="flex flex-col h-full gap-8">
                            {renderSection("Liabilities", data.liabilities, data.total_liabilities, "text-rose-700", "bg-rose-50")}
                            {renderSection("Equity", data.equity, data.total_equity, "text-indigo-700", "bg-indigo-50")}

                            <div className="bg-slate-800 rounded-xl shadow-md overflow-hidden text-white p-6 flex justify-between items-center transform transition hover:scale-[1.01]">
                                <span className="text-lg font-medium text-slate-300">Total Liabilities + Equity</span>
                                <span className="text-2xl font-bold">{formatCurrency((data.total_liabilities || 0) + (data.total_equity || 0))}</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
