import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import { getOAuth2Client } from "@/lib/google";

export async function GET(request: NextRequest) {
    const accessToken = request.cookies.get("g_access_token")?.value;
    const refreshToken = request.cookies.get("g_refresh_token")?.value;

    if (!accessToken) {
        return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const url = new URL(request.url);
    const now = new Date();
    const year = parseInt(url.searchParams.get("year") || String(now.getFullYear()));
    const month = parseInt(url.searchParams.get("month") || String(now.getMonth() + 1));

    // Build time range for the requested month
    const timeMin = new Date(year, month - 1, 1);
    const timeMax = new Date(year, month, 1); // first day of next month

    try {
        const client = getOAuth2Client();
        client.setCredentials({
            access_token: accessToken,
            refresh_token: refreshToken || undefined,
        });

        const calendar = google.calendar({ version: "v3", auth: client });

        const response = await calendar.events.list({
            calendarId: "primary",
            timeMin: timeMin.toISOString(),
            timeMax: timeMax.toISOString(),
            singleEvents: true,
            orderBy: "startTime",
            maxResults: 500,
        });

        const events = (response.data.items || []).map((event) => ({
            id: event.id,
            summary: event.summary || "",
            start: event.start?.dateTime || event.start?.date || "",
            end: event.end?.dateTime || event.end?.date || "",
        }));

        return NextResponse.json({ events, year, month });
    } catch (error) {
        console.error("Calendar API error:", error);

        // If token expired, clear cookies
        const resp = NextResponse.json(
            { error: "Failed to fetch calendar events" },
            { status: 500 }
        );
        if (
            error instanceof Error &&
            error.message.includes("invalid_grant")
        ) {
            resp.cookies.delete("g_access_token");
            resp.cookies.delete("g_refresh_token");
        }
        return resp;
    }
}
