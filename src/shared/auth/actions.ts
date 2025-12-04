// src/shared/lib/auth/actions.ts
"use server";

import { setSession, deleteSession } from "./session";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export async function loginAction(formData: FormData) {
  const username = formData.get("username");
  const password = formData.get("password");

  // Backend 로그인 요청
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  if (!res.ok) {
    return { error: "로그인 실패" };
  }

  const data = await res.json();

  // Backend가 access_token 뿐만 아니라 refresh_token도 준다고 가정
  await setSession(data.access_token, data.refresh_token || "dummy_refresh");

  redirect("/");
}

export async function logoutAction() {
  await deleteSession();
  redirect("/login");
}

/**
 * 토큰 재발급 액션
 * 미들웨어 또는 API 클라이언트(Interceptor)에서 호출
 */
export async function refreshAccessTokenAction() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refreshToken")?.value;

  if (!refreshToken) return null;

  try {
    // Backend 재발급 엔드포인트 (가정)
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${refreshToken}`, // 혹은 body로 전송
      },
    });

    if (!res.ok) throw new Error("Refresh failed");

    const data = await res.json();
    await setSession(data.access_token, data.refresh_token ?? refreshToken);

    return data.access_token;
  } catch (error) {
    await deleteSession(); // 재발급 실패 시 로그아웃 처리
    return null;
  }
}
