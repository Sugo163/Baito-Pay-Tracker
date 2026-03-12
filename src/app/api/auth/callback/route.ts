import { NextRequest, NextResponse } from "next/server";
import { getOAuth2Client } from "@/lib/google";

export async function GET(request: NextRequest) {
    const url = new URL(request.url);
    const code = url.searchParams.get("code");

    if (!code) {
        return NextResponse.json({ error: "No code provided" }, { status: 400 });
    }

    try {
        const client = getOAuth2Client();
        const { tokens } = await client.getToken(code);

        const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
        const response = NextResponse.redirect(baseUrl);

        // Store tokens in HttpOnly cookies
        if (tokens.access_token) {
            response.cookies.set("g_access_token", tokens.access_token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                maxAge: 60 * 60, // 1 hour
                path: "/",
            });
        }

        if (tokens.refresh_token) {
            response.cookies.set("g_refresh_token", tokens.refresh_token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                maxAge: 60 * 60 * 24 * 30, // 30 days
                path: "/",
            });
        }

        return response;
    } catch (error) {
        console.error("OAuth callback error:", error);
        return NextResponse.json(
            { error: "Failed to exchange code for tokens" },
            { status: 500 }
        );
    }
}
