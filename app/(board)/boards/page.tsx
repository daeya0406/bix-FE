"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/shared/api/auth";
import { API_ENDPOINTS } from "@/shared/types/api";
import { Card } from "@/shared/ui/Card/Card";
import { Button } from "@/shared/ui/Button";
import { Post, type PostListResponse } from "@/entities/post";
import { formatDate } from "@/shared/utils/date";
import { LoadingOverlay } from "@/shared/ui/LoadingOverlay";

export default function PostListPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await apiRequest<PostListResponse | Post[]>(
          API_ENDPOINTS.board.list + "?page=0&size=10",
        );
        console.log("실제 서버 응답:", data);

        if (Array.isArray(data)) {
          setPosts(data);
        } else if (data && data.content) {
          setPosts(data.content);
        }
      } catch (err) {
        console.error("목록 로드 실패:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPosts();
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-6">
      {isLoading && (
        <LoadingOverlay type="absolute" text="게시글을 불러오고 있어요..." />
      )}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">게시글 목록</h1>
        <Button onClick={() => router.push("/boards/write")}>글쓰기</Button>
      </div>

      <div className="grid gap-4">
        {posts.length > 0 ? (
          posts.map((post) => (
            <Card
              key={post.id}
              className="p-4 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => router.push(API_ENDPOINTS.board.detail(post.id))}
            >
              <h2 className="text-xl font-semibold">{post.title}</h2>
              <p className="text-gray-600 line-clamp-2 mt-1">{post.content}</p>
              <div className="mt-4 flex justify-between text-sm text-gray-400 border-t pt-2">
                <span>작성자: {post.author}</span>
                <span>{formatDate(post.createdAt)}</span>
              </div>
            </Card>
          ))
        ) : (
          <div className="text-center py-20 text-gray-500">
            게시글이 없습니다. 첫 글을 작성해보세요!
          </div>
        )}
      </div>
    </div>
  );
}
