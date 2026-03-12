"use client";

import { useState, useEffect } from "react";

interface BreakTimeInputProps {
    value: number;
    onChange: (minutes: number) => void;
}

export default function BreakTimeInput({ value, onChange }: BreakTimeInputProps) {
    const [display, setDisplay] = useState(String(value));

    useEffect(() => {
        setDisplay(String(value));
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const raw = e.target.value;
        setDisplay(raw);
        const v = parseInt(raw, 10);
        if (!isNaN(v) && v >= 0) onChange(v);
        if (raw === "") onChange(0);
    };

    const handleBlur = () => {
        const v = parseInt(display, 10);
        const safe = isNaN(v) || v < 0 ? 0 : v;
        onChange(safe);
        setDisplay(String(safe));
    };

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <h2 className="text-lg font-bold text-white tracking-tight">休憩時間設定</h2>
            </div>

            <div className="flex items-center gap-3">
                <input
                    id="break-time-input"
                    type="number"
                    min={0}
                    value={display}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="w-28 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all duration-200 text-center"
                />
                <span className="text-white/50 text-sm">分（1勤務あたり一律で差し引き）</span>
            </div>
        </div>
    );
}
