import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith("/admin")) return NextResponse.next();
  const token = request.cookies.get("olhi_session")?.value;
  if (!token) return NextResponse.redirect(new URL("/profile?next=/admin", request.url));
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret-change-me");
    const { payload } = await jwtVerify(token, secret);
    if (payload.role === "ADMIN") return NextResponse.next();
    const response = NextResponse.redirect(new URL("/", request.url));
    return response;
  } catch { return NextResponse.redirect(new URL("/profile?next=/admin", request.url)); }
}

export const config = { matcher: ["/admin/:path*"] };
