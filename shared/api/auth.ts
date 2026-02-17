const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export const getCookie = (name: string) => {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[2]) : null;
};

// 토큰 삭제 유틸리티 추가 (리다이렉트 시 사용)
export const clearTokens = () => {
  if (typeof document !== "undefined") {
    document.cookie = "accessToken=; path=/; max-age=0;";
    document.cookie = "refreshToken=; path=/; max-age=0;";
  }
};

export const setTokens = (accessToken: string, refreshToken?: string) => {
  if (typeof document !== "undefined") {
    document.cookie = `accessToken=${accessToken}; path=/; max-age=3600; SameSite=Lax;`;
    if (refreshToken) {
      document.cookie = `refreshToken=${refreshToken}; path=/; max-age=604800; SameSite=Lax;`;
    }
  }
};

export const apiRequest = async <T>(
  url: string,
  options: RequestInit = {},
): Promise<T> => {
  const isAuthRequest = url.includes("/auth/");
  const token = getCookie("accessToken");

  const headers = new Headers(options.headers);

  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (token && !isAuthRequest) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response = await fetch(`${BASE_URL}${url}`, { ...options, headers });

  if (response.status === 401 && !isAuthRequest) {
    const refreshToken = getCookie("refreshToken");

    // 리프레시 토큰 자체가 없으면 즉시 로그인으로 이동
    if (!refreshToken) {
      console.error("인증 정보 없음. 로그인 페이지로 이동합니다.");
      clearTokens();
      window.location.href = "/login";
      throw new Error("인증 정보가 없습니다.");
    }

    console.log("🔄 토큰 만료 감지, 재발급 시도 중...");

    const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (refreshRes.ok) {
      const data = await refreshRes.json();
      setTokens(data.accessToken, data.refreshToken);

      headers.set("Authorization", `Bearer ${data.accessToken}`);
      response = await fetch(`${BASE_URL}${url}`, { ...options, headers });
    } else {
      // 리프레시 실패 시 토큰 삭제 후 로그인 페이지로 강제 이동
      console.error("세션 만료. 다시 로그인 필요.");
      clearTokens();
      window.location.href = "/login";
      throw new Error("세션이 만료되었습니다.");
    }
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "요청에 실패했습니다.");
  }

  const contentType = response.headers.get("content-type");

  if (
    response.status === 204 ||
    !contentType ||
    !contentType.includes("application/json")
  ) {
    return null as T;
  }

  return response.json();
};
