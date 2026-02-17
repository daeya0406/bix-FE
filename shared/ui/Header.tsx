"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCookie, clearTokens } from "@/shared/api/auth";
import { Button } from "@/shared/ui/Button";
import { useEffect, useState } from "react";

export function Header() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = getCookie("accessToken");
    setIsLoggedIn(!!token);
  }, []);

  const handleLogout = () => {
    if (confirm("로그아웃 하시겠습니까?")) {
      clearTokens();
      setIsLoggedIn(false);
      router.push("/login");
      router.refresh();
    }
  };

  return (
    <header className="border-b bg-white sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* 로고 영역 */}
        <Link href="/boards" className="text-xl font-bold text-primary">
          KIM JEONGDAE
        </Link>

        {/* 네비게이션 영역 */}
        <nav className="flex items-center gap-4">
          {isLoggedIn ? (
            <>
              <Link href="/boards/write">
                <Button variant="outline" size="sm">
                  새 글 작성
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-gray-500"
              >
                로그아웃
              </Button>
            </>
          ) : (
            <Link href="/login">
              <Button size="sm">로그인</Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
