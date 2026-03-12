"use client";

import { useEffect, useState } from "react";
import { loadSettings, saveSettings } from "@/lib/storage";
import type { KeywordSetting } from "@/lib/storage";
import KeywordForm from "./KeywordForm";
import BreakTimeInput from "./BreakTimeInput";

export default function SettingsPanel() {
    const [keywords, setKeywords] = useState<KeywordSetting[]>([]);
    const [breakMinutes, setBreakMinutes] = useState(0);
    const [saved, setSaved] = useState(false);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const settings = loadSettings();
        setKeywords(settings.keywords);
        setBreakMinutes(settings.breakMinutes);
        setLoaded(true);
    }, []);

    const handleSave = () => {
        saveSettings({ keywords, breakMinutes });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    if (!loaded) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="w-6 h-6 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Keyword + hourly rate */}
            <section className="p-6 rounded-2xl bg-white/[0.04] border border-white/[0.08] backdrop-blur-xl shadow-2xl">
                <KeywordForm keywords={keywords} onChange={setKeywords} />
            </section>

            {/* Break time */}
            <section className="p-6 rounded-2xl bg-white/[0.04] border border-white/[0.08] backdrop-blur-xl shadow-2xl">
                <BreakTimeInput value={breakMinutes} onChange={setBreakMinutes} />
            </section>

            {/* Save button */}
            <button
                id="save-settings-btn"
                onClick={handleSave}
                className={`w-full py-3.5 rounded-2xl font-bold text-sm tracking-wide transition-all duration-300 cursor-pointer ${saved
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-xl shadow-violet-600/20 hover:shadow-violet-600/40 hover:scale-[1.01] active:scale-[0.99]"
                    }`}
            >
                {saved ? (
                    <span className="flex items-center justify-center gap-2">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        保存しました
                    </span>
                ) : (
                    "設定を保存"
                )}
            </button>
        </div>
    );
}
