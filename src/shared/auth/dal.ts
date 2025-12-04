// src/shared/lib/auth/dal.ts
import { cookies } from "next/headers";
import { cache } from "react";
import { redirect } from "next/navigation";
import { User } from "./types";

// cache를 사용하여 한 요청 내에서 중복 호출 방지 (Request Memoization)
export const verifySession = cache(async () => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  const refreshToken = cookieStore.get("refreshToken")?.value;

  if (!accessToken && !refreshToken) {
    return null;
  }

  // 1. Access Token이 있으면 백엔드 검증 (혹은 jose로 verify)
  if (accessToken) {
    try {
      // Backend: /auth/me 엔드포인트 호출
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      });

      if (res.ok) {
        const user = await res.json();
        return { isAuth: true, user: user as User };
      }
    } catch (error) {
      console.error("Access token verification failed:", error);
    }
  }

  // 2. Access Token 만료 시 -> Refresh Token 로직은
  //    Server Action이나 Middleware에서 처리하는 것이 일반적이지만,
  //    여기서 null을 반환하면 상위에서 재로그인으로 유도됨.

  return null;
});

export const getUser = cache(async () => {
  const session = await verifySession();
  if (!session) return null;
  return session.user;
});
