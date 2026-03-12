import type { KeywordSetting } from "./storage";

export interface CalendarEvent {
    id: string;
    summary: string;
    start: string;
    end: string;
}

export interface WorkEntry {
    id: string;
    date: string;           // YYYY-MM-DD
    startTime: string;      // HH:mm
    endTime: string;        // HH:mm
    keyword: string;
    hourlyRate: number;
    grossMinutes: number;   // before break deduction
    workMinutes: number;    // after break deduction
    dailyPay: number;
}

export interface SalaryResult {
    entries: WorkEntry[];
    totalPay: number;
    totalHours: number;
    totalDays: number;
}

/**
 * Match calendar events against keywords, calculate work time and pay.
 */
export function calculateSalary(
    events: CalendarEvent[],
    keywords: KeywordSetting[],
    breakMinutes: number
): SalaryResult {
    const entries: WorkEntry[] = [];

    for (const event of events) {
        if (!event.start || !event.end || !event.summary) continue;

        // Skip all-day events (date-only, no dateTime)
        if (!event.start.includes("T")) continue;

        // Find matching keyword (first match wins)
        const matched = keywords.find((kw) =>
            event.summary.includes(kw.keyword)
        );
        if (!matched) continue;

        const start = new Date(event.start);
        const end = new Date(event.end);
        const grossMinutes = (end.getTime() - start.getTime()) / (1000 * 60);

        if (grossMinutes <= 0) continue;

        const workMinutes = Math.max(0, grossMinutes - breakMinutes);
        const dailyPay = Math.round((workMinutes / 60) * matched.hourlyRate);

        const dateStr = start.toLocaleDateString("ja-JP", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        });

        const pad = (n: number) => String(n).padStart(2, "0");
        const startTime = `${pad(start.getHours())}:${pad(start.getMinutes())}`;
        const endTime = `${pad(end.getHours())}:${pad(end.getMinutes())}`;

        entries.push({
            id: event.id || `${start.getTime()}`,
            date: dateStr,
            startTime,
            endTime,
            keyword: matched.keyword,
            hourlyRate: matched.hourlyRate,
            grossMinutes,
            workMinutes,
            dailyPay,
        });
    }

    const totalPay = entries.reduce((sum, e) => sum + e.dailyPay, 0);
    const totalHours = entries.reduce((sum, e) => sum + e.workMinutes, 0) / 60;
    const totalDays = entries.length;

    return { entries, totalPay, totalHours, totalDays };
}
