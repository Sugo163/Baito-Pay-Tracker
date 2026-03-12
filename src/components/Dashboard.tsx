"use client";

import { useEffect, useState, useCallback } from "react";
import { loadSettings } from "@/lib/storage";
import { calculateSalary } from "@/lib/calculator";
import type { CalendarEvent } from "@/lib/calculator";
import type { SalaryResult } from "@/lib/calculator";

type AuthState = "loading" | "unauthenticated" | "authenticated";

function getToday() {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export default function Dashboard() {
    const [authState, setAuthState] = useState<AuthState>("loading");
    const [salary, setSalary] = useState<SalaryResult | null>(null);
    const [fetching, setFetching] = useState(false);
    const [error, setError] = useState("");

    // Month selection state
    const today = getToday();
    const [year, setYear] = useState(today.year);
    const [month, setMonth] = useState(today.month);

    const isCurrentMonth = year === today.year && month === today.month;

    const goPrev = () => {
        if (month === 1) { setYear((y) => y - 1); setMonth(12); }
        else { setMonth((m) => m - 1); }
    };
    const goNext = () => {
        if (month === 12) { setYear((y) => y + 1); setMonth(1); }
        else { setMonth((m) => m + 1); }
    };
    const goToday = () => { setYear(today.year); setMonth(today.month); };

    // Check auth status
    useEffect(() => {
        fetch("/api/auth/status")
            .then((r) => r.json())
            .then((data) => setAuthState(data.authenticated ? "authenticated" : "unauthenticated"))
            .catch(() => setAuthState("unauthenticated"));
    }, []);

    // Fetch events and calculate salary
    const fetchAndCalculate = useCallback(async (y: number, m: number) => {
        setFetching(true);
        setError("");
        try {
            const res = await fetch(`/api/calendar/events?year=${y}&month=${m}`);
            if (!res.ok) {
                if (res.status === 401) {
                    setAuthState("unauthenticated");
                    return;
                }
                throw new Error("カレンダーの取得に失敗しました");
            }
            const data = await res.json();
            const events: CalendarEvent[] = data.events;
            const settings = loadSettings();
            const result = calculateSalary(events, settings.keywords, settings.breakMinutes);
            setSalary(result);
        } catch (e) {
            setError(e instanceof Error ? e.message : "エラーが発生しました");
        } finally {
            setFetching(false);
        }
    }, []);

    // Re-fetch when month changes or when authenticated
    useEffect(() => {
        if (authState === "authenticated") {
            fetchAndCalculate(year, month);
        }
    }, [authState, year, month, fetchAndCalculate]);

    // --- Loading ---
    if (authState === "loading") {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="w-6 h-6 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    // --- Unauthenticated ---
    if (authState === "unauthenticated") {
        return (
            <div className="space-y-6">
                <section className="p-8 rounded-2xl bg-white/[0.04] border border-white/[0.08] backdrop-blur-xl shadow-2xl text-center space-y-6">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-lg shadow-blue-500/20">
                        <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                        </svg>
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-xl font-bold text-white">Googleカレンダーを連携</h2>
                        <p className="text-sm text-white/40 leading-relaxed max-w-xs mx-auto">
                            カレンダーの予定を読み取り、勤務時間と給与を自動計算します
                        </p>
                    </div>
                    <a
                        id="google-auth-btn"
                        href="/api/auth"
                        className="inline-flex items-center gap-3 px-6 py-3.5 rounded-2xl font-semibold text-sm bg-white text-gray-800 shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                        Googleアカウントで連携
                    </a>
                </section>

                <div className="text-center">
                    <p className="text-xs text-white/20">
                        ⚙️ 先に「設定」タブでキーワードと時給を登録してください
                    </p>
                </div>
            </div>
        );
    }

    // --- Authenticated: Dashboard ---
    return (
        <div className="space-y-6">
            {/* Month selector */}
            <div className="flex items-center justify-between px-1">
                <button
                    id="month-prev-btn"
                    onClick={goPrev}
                    className="p-2.5 rounded-xl hover:bg-white/[0.06] active:bg-white/[0.1] text-white/50 hover:text-white transition-all duration-150 cursor-pointer"
                    aria-label="前月"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                </button>

                <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-white tabular-nums">
                        {year}年{month}月
                    </span>
                    {!isCurrentMonth && (
                        <button
                            id="month-today-btn"
                            onClick={goToday}
                            className="px-3 py-1 rounded-lg text-xs font-semibold bg-violet-500/15 text-violet-300 hover:bg-violet-500/25 transition-all duration-150 cursor-pointer"
                        >
                            今月
                        </button>
                    )}
                </div>

                <button
                    id="month-next-btn"
                    onClick={goNext}
                    className="p-2.5 rounded-xl hover:bg-white/[0.06] active:bg-white/[0.1] text-white/50 hover:text-white transition-all duration-150 cursor-pointer"
                    aria-label="翌月"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center gap-2">
                    <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {error}
                </div>
            )}

            {fetching ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                    <div className="w-8 h-8 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm text-white/40">カレンダーを取得中...</p>
                </div>
            ) : salary ? (
                <>
                    {/* Total salary card */}
                    <section className="p-8 rounded-2xl bg-gradient-to-br from-violet-600/20 to-indigo-600/20 border border-violet-500/20 backdrop-blur-xl shadow-2xl text-center space-y-2">
                        <p className="text-sm text-white/50 font-medium">
                            {isCurrentMonth ? "今月" : `${year}年${month}月`}の合計給与
                        </p>
                        <p className="text-5xl sm:text-6xl font-extrabold bg-gradient-to-r from-violet-300 via-white to-indigo-300 bg-clip-text text-transparent">
                            ¥{salary.totalPay.toLocaleString()}
                        </p>
                        <div className="flex items-center justify-center gap-4 pt-2 text-xs text-white/40">
                            <span className="flex items-center gap-1">
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                {salary.totalDays}日勤務
                            </span>
                            <span className="flex items-center gap-1">
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {salary.totalHours.toFixed(1)}時間
                            </span>
                        </div>
                    </section>

                    {/* Refresh button */}
                    <button
                        onClick={() => fetchAndCalculate(year, month)}
                        className="w-full py-2.5 rounded-xl text-xs font-medium text-white/40 hover:text-white/70 hover:bg-white/[0.04] border border-transparent hover:border-white/[0.06] transition-all duration-200 cursor-pointer"
                    >
                        ↻ データを再取得
                    </button>

                    {/* Work entries */}
                    {salary.entries.length === 0 ? (
                        <div className="text-center py-8 text-white/30 text-sm">
                            {isCurrentMonth ? "今月" : `${year}年${month}月`}の対象予定はありません
                        </div>
                    ) : (
                        <section className="rounded-2xl bg-white/[0.04] border border-white/[0.08] backdrop-blur-xl shadow-2xl overflow-hidden">
                            <div className="px-5 py-4 border-b border-white/[0.06]">
                                <h3 className="text-sm font-bold text-white/70 flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                    勤務明細
                                </h3>
                            </div>
                            <div className="divide-y divide-white/[0.04]">
                                {salary.entries.map((entry) => (
                                    <div
                                        key={entry.id}
                                        className="px-5 py-3.5 flex items-center justify-between hover:bg-white/[0.02] transition-colors duration-150"
                                    >
                                        <div className="space-y-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium text-white">{entry.date}</span>
                                                <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 font-medium">
                                                    {entry.keyword}
                                                </span>
                                            </div>
                                            <div className="text-xs text-white/35">
                                                {entry.startTime} ~ {entry.endTime}
                                                <span className="ml-2 text-white/25">
                                                    ({entry.workMinutes >= 60
                                                        ? `${Math.floor(entry.workMinutes / 60)}h${entry.workMinutes % 60 > 0 ? ` ${entry.workMinutes % 60}m` : ""}`
                                                        : `${entry.workMinutes}m`})
                                                </span>
                                            </div>
                                        </div>
                                        <span className="text-sm font-bold text-white/80 tabular-nums">
                                            ¥{entry.dailyPay.toLocaleString()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </>
            ) : null}
        </div>
    );
}
