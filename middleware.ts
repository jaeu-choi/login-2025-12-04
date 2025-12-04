// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isPublicRoute } from "@/src/shared/config/routes";

const API_BASE = process.env.NEXT_PUBLIC_API_URL;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 쿠키 가져오기
  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  // 1. 이미 로그인 된 유저가 로그인 페이지 접근 시
  if (pathname === "/login" && (accessToken || refreshToken)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // 2. 공개 경로는 통과
  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  // 3. 보호된 경로 로직

  // Case A: 아무 토큰도 없음 -> 로그인으로 리다이렉트
  if (!accessToken && !refreshToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Case B: Access Token은 없지만(만료), Refresh Token은 있음 -> 재발급 시도
  if (!accessToken && refreshToken) {
    try {
      // 주의: Middleware는 Edge Runtime에서 동작할 수 있으므로
      // Server Action을 직접 import해서 쓰기보다 fetch로 처리하거나,
      // refresh 로직을 별도 함수로 분리해야 합니다.

      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        headers: { Authorization: `Bearer ${refreshToken}` },
      });

      if (res.ok) {
        const data = await res.json();
        const newAccessToken = data.access_token;
        const newRefreshToken = data.refresh_token || refreshToken;

        // 원래 가려던 곳으로 가되, 쿠키를 갱신해서 보냄
        const response = NextResponse.next();

        response.cookies.set("accessToken", newAccessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: 3600,
        });

        // Refresh Token Rotation이 있다면 함께 갱신
        if (data.refresh_token) {
          response.cookies.set("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: 604800,
          });
        }

        return response;
      } else {
        // 재발급 실패 시 로그아웃 처리
        throw new Error("Refresh failed");
      }
    } catch (e) {
      // 재발급 실패 -> 쿠키 삭제 및 로그인으로 이동
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.delete("accessToken");
      response.cookies.delete("refreshToken");
      return response;
    }
  }

  // Case C: Access Token 있음 -> 통과 (검증은 DAL이나 페이지 레벨에서)
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
