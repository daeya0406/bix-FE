"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/shared/api/auth";
import { Post, Category } from "@/entities/post";
import { Button } from "@/shared/ui/Button";
import { formatDate } from "@/shared/utils/date";
import { toast } from "@/shared/ui/Toast";

export default function PostDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [categories, setCategories] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postData, categoryData] = await Promise.all([
          apiRequest<Post>(`/boards/${id}`),
          apiRequest<Record<string, string>>("/boards/categories"),
        ]);

        setPost(postData);
        setCategories(categoryData);
      } catch (err) {
        toast.error("데이터를 불러오지 못했습니다.");
        router.push("/boards");
      }
    };
    if (id) fetchData();
  }, [id, router]);

  const handleDelete = async () => {
    if (!confirm("정말 삭제하시겠습니까?")) return;
    try {
      await apiRequest(`/boards/${id}`, { method: "DELETE" });
      alert("삭제되었습니다.");
      router.push("/boards");
    } catch (err) {
      alert("삭제 권한이 없거나 실패했습니다.");
    }
  };

  if (!post) return <div className="p-10 text-center">불러오는 중...</div>;

  const categoryName =
    categories[post.category] || post.category || "카테고리 없음";

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 space-y-4">
      <article className="bg-white border rounded-lg p-8 shadow-sm">
        <header className="border-b pb-4 mb-6">
          {/* ✅ 한글 카테고리 이름 표시 */}
          <p className="text-xs text-primary font-bold mb-1">{categoryName}</p>
          <h1 className="text-3xl font-bold">{post.title}</h1>
          <div className="flex justify-end mt-4 text-sm text-gray-500">
            <span>{formatDate(post.createdAt)}</span>
          </div>
        </header>
        <div className="text-lg leading-relaxed min-h-[200px] whitespace-pre-wrap text-gray-800">
          {post.content}
        </div>
      </article>

      <div className="flex justify-between">
        <Button onClick={() => router.push("/boards")} variant="outline">
          목록으로
        </Button>
        <div className="flex gap-2">
          <Button onClick={() => router.push(`/boards/${id}/edit`)}>
            수정
          </Button>
          <Button
            onClick={handleDelete}
            className="bg-red-500 hover:bg-red-600 text-white"
          >
            삭제
          </Button>
        </div>
      </div>
    </div>
  );
}
