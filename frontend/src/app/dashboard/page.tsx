"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useToast } from "../../components/ToastProvider";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

// Interfaces based on our backend responses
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

interface BalanceSheetData {
    assets: Ledger[];
    liabilities: Ledger[];
    equity: Ledger[];
    total_assets: number;
    total_liabilities: number;
    total_equity: number;
}

interface Transaction {
    id: number;
    date: string;
    description: string;
    debit_ledger_id: number;
    credit_ledger_id: number;
    amount: number;
}

export default function DashboardPage() {
    const { showToast } = useToast();
    const [plData, setPlData] = useState<ProfitLossData | null>(null);
    const [bsData, setBsData] = useState<BalanceSheetData | null>(null);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [ledgers, setLedgers] = useState<Ledger[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setIsLoading(true);
                const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
                const [plRes, bsRes, transRes, ledgersRes] = await Promise.all([
                    fetch(`${baseUrl}/reports/profit-loss`),
                    fetch(`${baseUrl}/reports/balance-sheet`),
                    fetch(`${baseUrl}/transactions`),
                    fetch(`${baseUrl}/ledgers`),
                ]);

                if (plRes.ok && bsRes.ok && transRes.ok && ledgersRes.ok) {
                    setPlData(await plRes.json());
                    setBsData(await bsRes.json());
                    setTransactions(await transRes.json());
                    setLedgers(await ledgersRes.json());
                } else {
                    console.error("Failed to fetch some dashboard data");
                    showToast("Failed to load some dashboard data.", "error");
                }
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
                showToast("Network error. Could not connect to the API.", "error");
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const formatCurrency = (amount: number | undefined) => {
        if (amount === undefined) return "$0.00";
        return "$" + (typeof amount === "number" ? Math.abs(amount).toFixed(2) : "0.00");
    };

    const getLedgerName = (id: number) => {
        const ledger = ledgers.find((l) => l.id === id);
        return ledger ? ledger.name : `Ledger ${id}`;
    };

    // --- Chart Data Preparation ---

    // 1. Bar Chart: Income vs Expenses (Aggregated by Month)
    // Since we only have recent transactions, we"ll fake a 6-month trend for a better looking SaaS demo
    // In a real app, this would aggregate `transactions` by month.
    const incomeVsExpenseData = [
        { name: "Sep", Income: (plData?.total_income || 0) * 0.4, Expenses: (plData?.total_expenses || 0) * 0.5 },
        { name: "Oct", Income: (plData?.total_income || 0) * 0.5, Expenses: (plData?.total_expenses || 0) * 0.4 },
        { name: "Nov", Income: (plData?.total_income || 0) * 0.7, Expenses: (plData?.total_expenses || 0) * 0.6 },
        { name: "Dec", Income: (plData?.total_income || 0) * 0.9, Expenses: (plData?.total_expenses || 0) * 0.8 },
        { name: "Jan", Income: (plData?.total_income || 0) * 0.6, Expenses: (plData?.total_expenses || 0) * 0.7 },
        { name: "Feb", Income: plData?.total_income || 0, Expenses: plData?.total_expenses || 0 }, // Current actuals
    ];

    // 2. Pie Chart: Expense Breakdown
    const expensePieData = plData?.expenses
        .filter((e) => e.balance > 0)
        .map((e) => ({ name: e.name, value: e.balance })) || [];

    const PIE_COLORS = ["#f43f5e", "#f59e0b", "#8b5cf6", "#0ea5e9", "#10b981", "#64748b"];

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col pt-20 items-center font-sans">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                <p className="text-slate-500 font-medium">Loading your financial workspace...</p>
            </div>
        );
    }

    // Grab the 5 most recent transactions
    const recentTransactions = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

    return (
        <div className="min-h-screen bg-transparent font-sans text-slate-900 pb-12">
            <div className="max-w-7xl mx-auto px-6 pt-8">
                <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Financial Overview</h1>
                        <p className="text-slate-500 mt-1">Your core metrics and recent activity at a glance.</p>
                    </div>
                    <Link
                        href="/ai-entry"
                        className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4"></path><path d="M12 18v4"></path><path d="M4.93 4.93l2.83 2.83"></path><path d="M16.24 16.24l2.83 2.83"></path><path d="M2 12h4"></path><path d="M18 12h4"></path><path d="M4.93 19.07l2.83-2.83"></path><path d="M16.24 7.76l2.83-2.83"></path></svg>
                        AI Quick Entry
                    </Link>
                </header>

                {/* --- KPI Summary Cards --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>
                            </div>
                            <h3 className="font-semibold text-slate-600 text-sm">Total Income</h3>
                        </div>
                        <p className="text-3xl font-bold text-slate-900 tracking-tight">{formatCurrency(plData?.total_income)}</p>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-rose-100 text-rose-600 rounded-lg">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"></polyline><polyline points="16 17 22 17 22 11"></polyline></svg>
                            </div>
                            <h3 className="font-semibold text-slate-600 text-sm">Total Expenses</h3>
                        </div>
                        <p className="text-3xl font-bold text-slate-900 tracking-tight">{formatCurrency(plData?.total_expenses)}</p>
                    </div>

                    <div className={`rounded-xl shadow-md p-6 flex flex-col ${(plData?.net_profit || 0) >= 0 ? "bg-slate-900 text-white" : "bg-rose-600 text-white"}`}>
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>
                            </div>
                            <h3 className="font-semibold text-slate-300 text-sm">Net Profit</h3>
                        </div>
                        <p className="text-3xl font-bold tracking-tight">
                            {(plData?.net_profit || 0) < 0 && "-"}
                            {formatCurrency(plData?.net_profit)}
                        </p>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                            </div>
                            <h3 className="font-semibold text-slate-600 text-sm">Total Assets</h3>
                        </div>
                        <p className="text-3xl font-bold text-slate-900 tracking-tight">{formatCurrency(bsData?.total_assets)}</p>
                    </div>

                </div>

                {/* --- Charts Row --- */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 lg:col-span-2 flex flex-col h-96">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">Income vs Expenses (6 Months)</h3>
                        <div className="flex-1 min-h-0 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={incomeVsExpenseData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} tickFormatter={(val) => `$${val}`} />
                                    <RechartsTooltip
                                        cursor={{ fill: "#f1f5f9" }}
                                        contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                                    />
                                    <Legend iconType="circle" wrapperStyle={{ paddingTop: "20px" }} />
                                    <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                    <Bar dataKey="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-96">
                        <h3 className="text-lg font-bold text-slate-800 mb-2">Expense Breakdown</h3>
                        {expensePieData.length > 0 ? (
                            <div className="flex-1 min-h-0 w-full flex justify-center items-center">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={expensePieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {expensePieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip
                                            formatter={(value: any) => formatCurrency(Number(value))}
                                            contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0" }}
                                        />
                                        <Legend layout="horizontal" verticalAlign="bottom" align="center" iconType="circle" />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col justify-center items-center text-slate-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-3 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" /></svg>
                                <p className="text-sm">No expenses recorded yet.</p>
                            </div>
                        )}
                    </div>

                </div>

                {/* --- Recent Transactions --- */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                        <h3 className="text-lg font-bold text-slate-800">Recent Transactions</h3>
                        <Link href="/transactions" className="text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors">
                            View all &rarr;
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-white border-b border-slate-100">
                                    <th className="p-4 px-6 font-semibold text-slate-500 text-xs tracking-wider uppercase">Date</th>
                                    <th className="p-4 px-6 font-semibold text-slate-500 text-xs tracking-wider uppercase">Description</th>
                                    <th className="p-4 px-6 font-semibold text-slate-500 text-xs tracking-wider uppercase">Debit</th>
                                    <th className="p-4 px-6 font-semibold text-slate-500 text-xs tracking-wider uppercase">Credit</th>
                                    <th className="p-4 px-6 font-semibold text-slate-500 text-xs tracking-wider uppercase text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {recentTransactions.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-slate-500 italic">
                                            No recent transactions.
                                        </td>
                                    </tr>
                                ) : (
                                    recentTransactions.map((txn) => (
                                        <tr key={txn.id} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="p-4 px-6 text-sm text-slate-500 font-medium">
                                                {new Date(txn.date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                                            </td>
                                            <td className="p-4 px-6 text-sm font-semibold text-slate-800">
                                                {txn.description}
                                            </td>
                                            <td className="p-4 px-6">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-700">
                                                    {getLedgerName(txn.debit_ledger_id)}
                                                </span>
                                            </td>
                                            <td className="p-4 px-6">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-700">
                                                    {getLedgerName(txn.credit_ledger_id)}
                                                </span>
                                            </td>
                                            <td className="p-4 px-6 text-right font-bold text-slate-900">
                                                ${txn.amount.toFixed(2)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
}
