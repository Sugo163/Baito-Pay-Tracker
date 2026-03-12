export interface KeywordSetting {
    id: string;
    keyword: string;
    hourlyRate: number;
}

export interface AppSettings {
    keywords: KeywordSetting[];
    breakMinutes: number;
}

const STORAGE_KEY = "calendar_salary_settings";

const DEFAULT_SETTINGS: AppSettings = {
    keywords: [],
    breakMinutes: 0,
};

export function generateId(): string {
    return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}

export function loadSettings(): AppSettings {
    if (typeof window === "undefined") return DEFAULT_SETTINGS;

    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return DEFAULT_SETTINGS;
        const parsed = JSON.parse(raw) as AppSettings;

        // basic shape validation
        if (!Array.isArray(parsed.keywords) || typeof parsed.breakMinutes !== "number") {
            return DEFAULT_SETTINGS;
        }
        return parsed;
    } catch {
        return DEFAULT_SETTINGS;
    }
}

export function saveSettings(settings: AppSettings): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}
