import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

export async function proxy(req: NextRequest) {
    const { pathname } = req.nextUrl;
    const publicRoutes = ["/login", "/register", "/api/auth"];
    if (publicRoutes.includes(pathname)) {
        return NextResponse.next();
    }

    const token = await getToken({ req, secret: process.env.AUTH_SECRET });
    if (!token) {
        const loginrUrl = new URL("/login", req.url);
        loginrUrl.searchParams.set("callbackUrl", req.url);
        return NextResponse.redirect(loginrUrl);
    }

    const role = token.role;
    if (pathname.startsWith("/user") && role !== "user") {
        return NextResponse.redirect(new URL("/unauthorized", req.url));
    }
    if (pathname.startsWith("/delivery") && role !== "deliveryBoy") {
        return NextResponse.redirect(new URL("/unauthorized", req.url));
    }
    if (pathname.startsWith("/admin") && role !== "admin") {
        return NextResponse.redirect(new URL("/unauthorized", req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: "/((?!api|_next/static|_next/image|_vercel|.*\\..*).*)",
};
