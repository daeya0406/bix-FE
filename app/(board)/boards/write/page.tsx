"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { postSchema, type PostInput } from "@/entities/post";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/shared/api/auth";
import { Input } from "@/shared/ui/Input/Input";
import { Textarea } from "@/shared/ui/Textarea/Textarea";
import { Button } from "@/shared/ui/Button";
import { Card } from "@/shared/ui/Card/Card";
import { toast } from "@/shared/ui/Toast";
import { Category } from "@/entities/post";
import { useEffect, useState } from "react";
import { Select } from "@/shared/ui/Select";
import { Title } from "@/shared/ui/Title";

export default function PostWritePage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<PostInput>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: "",
      content: "",
      category: "FREE", // 기본 카테고리 설정 (서버 명세 확인 필요)
    },
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data =
          await apiRequest<Record<string, string>>("/boards/categories");
        console.log("서버 응답 데이터:", data);

        if (data && typeof data === "object" && !Array.isArray(data)) {
          const categoryArray = Object.entries(data).map(
            ([key, value], index) => ({
              id: index,
              value: key,
              name: value,
            }),
          );
          setCategories(categoryArray);
        } else if (Array.isArray(data)) {
          setCategories(data);
        }
      } catch (err) {
        console.error("카테고리 로드 실패:", err);
        setCategories([]);
      }
    };
    fetchCategories();
  }, []);

  const onSubmit = async (data: PostInput) => {
    try {
      const formData = new FormData();

      const requestBlob = new Blob(
        [
          JSON.stringify({
            title: data.title,
            content: data.content,
            category: data.category || "NOTICE",
          }),
        ],
        { type: "application/json" },
      );

      formData.append("request", requestBlob);

      await apiRequest("/boards", {
        method: "POST",
        body: formData,
      });

      alert("글쓰기 성공!");
      router.push("/boards");
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "글쓰기 중 오류가 발생했습니다.";

      toast.error(errorMessage);

      console.error("Signup Error:", err);
    }
  };

  return (
    <main className="max-w-2xl mx-auto py-10 px-4">
      <Card className="p-6">
        <h1 className="text-2xl font-bold mb-6">새 게시글 작성</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-3">
            <Title.Label required>카테고리</Title.Label>

            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <Select
                  placeholder="카테고리 선택"
                  value={field.value}
                  onValueChange={field.onChange} // Select의 값이 바뀌면 form에 알려줌
                >
                  {categories.map((cat) => (
                    <Select.Item key={cat.id} value={cat.value}>
                      {cat.name}
                    </Select.Item>
                  ))}
                </Select>
              )}
            />

            {errors.category && (
              <p className="text-xs text-red-500">{errors.category.message}</p>
            )}
          </div>

          <Input
            label="제목"
            placeholder="제목을 입력하세요"
            error={errors.title?.message}
            {...register("title")}
          />

          <Textarea
            label="내용"
            placeholder="내용을 입력하세요"
            rows={10}
            error={errors.content?.message}
            {...register("content")}
          />

          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              취소
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              등록하기
            </Button>
          </div>
        </form>
      </Card>
    </main>
  );
}
