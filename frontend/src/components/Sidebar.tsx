"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Sidebar() {
    const pathname = usePathname();

    const navItems = [
        { name: "Dashboard", href: "/dashboard", icon: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10" },
        { name: "Ledgers", href: "/ledgers", icon: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z M22 6l-10 7L2 6" },
        { name: "Transactions", href: "/transactions", icon: "M12 2v20 M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" },
        { name: "AI Entry", href: "/ai-entry", icon: "M12 2l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" },
        { name: "Balance Sheet", href: "/reports/balance-sheet", icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8" },
        { name: "Profit & Loss", href: "/reports/profit-loss", icon: "M3 3v18h18 M18 17V9 M13 17V5 M8 17v-3" },
    ];

    return (
        <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col h-full border-r border-slate-800 shrink-0">
            <div className="h-16 flex items-center px-6 font-bold text-xl tracking-tight text-white border-b border-slate-800 shrink-0">
                <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white font-bold text-lg mr-2 shrink-0">
                    S
                </div>
                SmartLedger <span className="text-indigo-400 ml-1">AI</span>
            </div>

            <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== "/");
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${isActive
                                    ? "bg-indigo-600/10 text-indigo-400"
                                    : "hover:bg-slate-800 hover:text-white"
                                }`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                {item.icon.split(' M').map((d, i) => {
                                    const pathD = i === 0 ? d : `M${d}`;
                                    return <path key={i} d={pathD}></path>;
                                })}
                            </svg>
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center shrink-0">
                SmartLedger AI &copy; 2026
            </div>
        </aside>
    );
}
