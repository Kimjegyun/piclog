-- ============================================================
--  PicLog — Supabase SQL Schema
--  작성일: 2026-04-16
-- ============================================================

-- ── 1. posts 테이블 ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS posts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 100),
  content     TEXT NOT NULL CHECK (char_length(content) >= 1),
  image_url   TEXT,                       -- NULL 허용 (이미지 없는 글)
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 2. updated_at 자동 갱신 트리거 ─────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── 3. 인덱스 ──────────────────────────────────────────────
-- 최신글 조회 성능
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts (created_at DESC);

-- ── 4. Row Level Security (RLS) ────────────────────────────
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- 누구나 게시글 조회 가능 (비로그인 포함)
CREATE POLICY "Anyone can read posts"
  ON posts FOR SELECT
  USING (true);

-- 누구나 게시글 작성 가능 (MVP: 인증 없음)
CREATE POLICY "Anyone can insert posts"
  ON posts FOR INSERT
  WITH CHECK (true);

-- (옵션) 추후 본인 글만 수정/삭제 가능하도록 바꾸려면:
-- CREATE POLICY "Author can update post"
--   ON posts FOR UPDATE
--   USING (auth.uid() = author_id);
-- CREATE POLICY "Author can delete post"
--   ON posts FOR DELETE
--   USING (auth.uid() = author_id);


-- ============================================================
--  Supabase Storage — 이미지 업로드 버킷 설정
--  (SQL이 아닌 Supabase 대시보드 또는 JS SDK로 설정)
-- ============================================================
-- 버킷 이름: piclog-images
-- 공개 접근: true (public)
-- 허용 MIME type: image/jpeg, image/png, image/gif, image/webp
-- 최대 파일 크기: 5MB


-- ============================================================
--  샘플 데이터 (개발 테스트용)
-- ============================================================
INSERT INTO posts (title, content, image_url) VALUES
  (
    '봄날의 산책',
    '오늘 오후, 오랜만에 공원을 걸었다. 벚꽃이 절반쯤 졌는데 오히려 그 모습이 더 좋았다. 분홍빛 꽃잎이 바람에 날리는 걸 보며 잠깐 서 있었다.',
    NULL
  ),
  (
    '오늘의 아침',
    '커피 한 잔과 함께 시작하는 아침. 창밖으로 보이는 하늘이 유독 파랗다. 이런 날은 하루가 잘 풀릴 것 같은 예감이 든다.',
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80'
  ),
  (
    '비 오는 날 생각들',
    '비 소리를 들으며 오늘 하루를 정리해본다. 별것 아닌 것들이 사실은 전부였다는 것을 자꾸 잊는다.',
    NULL
  );
