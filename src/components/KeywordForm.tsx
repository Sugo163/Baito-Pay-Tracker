"use client";

import { useState } from "react";
import type { KeywordSetting } from "@/lib/storage";
import { generateId } from "@/lib/storage";

interface KeywordFormProps {
    keywords: KeywordSetting[];
    onChange: (keywords: KeywordSetting[]) => void;
}

export default function KeywordForm({ keywords, onChange }: KeywordFormProps) {
    const [keyword, setKeyword] = useState("");
    const [hourlyRate, setHourlyRate] = useState("");
    const [error, setError] = useState("");

    const handleAdd = () => {
        setError("");
        const trimmed = keyword.trim();

        if (!trimmed) {
            setError("キーワードを入力してください");
            return;
        }
        if (keywords.some((k) => k.keyword === trimmed)) {
            setError("このキーワードは既に登録されています");
            return;
        }
        const rate = Number(hourlyRate);
        if (!hourlyRate || isNaN(rate) || rate <= 0) {
            setError("時給は1円以上で入力してください");
            return;
        }

        onChange([...keywords, { id: generateId(), keyword: trimmed, hourlyRate: rate }]);
        setKeyword("");
        setHourlyRate("");
    };

    const handleDelete = (id: string) => {
        onChange(keywords.filter((k) => k.id !== id));
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleAdd();
        }
    };

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                </div>
                <h2 className="text-lg font-bold text-white tracking-tight">キーワード・時給設定</h2>
            </div>

            {/* Input row */}
            <div className="flex flex-col sm:flex-row gap-3">
                <input
                    id="keyword-input"
                    type="text"
                    placeholder="キーワード（例: A社）"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all duration-200"
                />
                <input
                    id="hourly-rate-input"
                    type="number"
                    placeholder="時給（円）"
                    min={1}
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="w-full sm:w-36 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all duration-200"
                />
                <button
                    id="add-keyword-btn"
                    onClick={handleAdd}
                    className="px-5 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-600/25 hover:shadow-violet-600/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
                >
                    追加
                </button>
            </div>

            {/* Error */}
            {error && (
                <p className="text-sm text-rose-400 flex items-center gap-1.5">
                    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {error}
                </p>
            )}

            {/* Keyword cards */}
            {keywords.length === 0 ? (
                <div className="text-center py-8 text-white/30 text-sm">
                    キーワードが登録されていません
                </div>
            ) : (
                <div className="grid gap-3">
                    {keywords.map((k) => (
                        <div
                            key={k.id}
                            className="group flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-white/[0.1] transition-all duration-200"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <span className="w-2 h-2 rounded-full bg-violet-400 shrink-0" />
                                <span className="text-white font-medium truncate">{k.keyword}</span>
                                <span className="text-white/40 text-sm">¥{k.hourlyRate.toLocaleString()}/h</span>
                            </div>
                            <button
                                onClick={() => handleDelete(k.id)}
                                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-white/30 hover:text-rose-400 hover:bg-rose-500/10 transition-all duration-200 cursor-pointer"
                                aria-label={`${k.keyword}を削除`}
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
