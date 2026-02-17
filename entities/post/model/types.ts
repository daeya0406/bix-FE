import { z } from "zod";

// 1. 스키마 (Validation용)
export const postSchema = z.object({
  title: z.string().min(1, "제목을 입력해주세요."),
  content: z.string().min(1, "내용을 입력해주세요."),
  category: z.string().min(1, "카테고리를 선택해주세요."),
});

// 2. 입력 타입 (Form 데이터용)
export type PostInput = z.infer<typeof postSchema>;

// 3. 단일 게시글 타입 (상세 보기용)
export interface Post {
  id: number;
  title: string;
  content: string;
  author: string;
  category: string;
  createdAt: string;
}

// 4. 게시글 목록 응답 타입 (페이지네이션 포함)
// 💡 여기에 추가해두면 목록 페이지 코드가 훨씬 간결해집니다!
export interface PostListResponse {
  content: Post[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface Category {
  id: number;
  name: string; // 예: "공지사항"
  value: string; // 예: "NOTICE"
}
