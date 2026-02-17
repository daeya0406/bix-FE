"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiRequest } from "@/shared/api/auth";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input/Input";
import { toast } from "@/shared/ui/Toast";
import { Category, Post } from "@/entities/post";
import { Select } from "@/shared/ui/Select";

export default function PostEditPage() {
  const { id } = useParams();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoryData, postData] = await Promise.all([
          apiRequest<Record<string, string>>("/boards/categories"),
          apiRequest<Post>(`/boards/${id}`),
        ]);

        if (categoryData && typeof categoryData === "object") {
          const categoryArray = Object.entries(categoryData).map(
            ([key, value], index) => ({
              id: index,
              value: key,
              name: value,
            }),
          );
          setCategories(categoryArray);
        }

        // 3. 기존 글 데이터 채우기
        setTitle(postData.title);
        setContent(postData.content);
        setCategory(postData.category); // 기존 카테고리 설정
      } catch (err) {
        toast.error("데이터를 가져오는데 실패했습니다.");
        router.back();
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id, router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const formData = new FormData();
      const requestBlob = new Blob(
        [JSON.stringify({ title, content, category })],
        { type: "application/json" },
      );
      formData.append("request", requestBlob);

      await apiRequest(`/boards/${id}`, {
        method: "PATCH",
        body: formData,
      });

      toast.success("글이 성공적으로 수정되었습니다! ✨");
      router.push(`/boards/${id}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "수정에 실패했습니다.";
      toast.error(msg);
    }
  };

  if (isLoading) return <div className="p-20 text-center">로딩 중...</div>;

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold mb-6">게시글 수정</h1>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">카테고리</label>
          <Select
            value={category}
            onValueChange={setCategory}
            placeholder="카테고리 선택"
          >
            {categories.map((cat) => (
              <Select.Item key={cat.id} value={cat.value}>
                {cat.name}
              </Select.Item>
            ))}
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">제목</label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="제목을 입력하세요"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">내용</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full min-h-[300px] p-3 border rounded-md focus:ring-2 focus:ring-primary outline-none"
            placeholder="내용을 입력하세요"
            required
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            onClick={() => router.back()}
            className="bg-gray-200 text-gray-800 hover:bg-gray-300"
          >
            취소
          </Button>
          <Button type="submit" className="flex-1">
            수정 완료
          </Button>
        </div>
      </form>
    </div>
  );
}
