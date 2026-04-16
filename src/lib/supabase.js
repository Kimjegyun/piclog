import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// ── Posts API ──────────────────────────────────────────────

/** 전체 게시글 조회 (최신순) */
export async function fetchPosts() {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

/** 단일 게시글 조회 */
export async function fetchPost(id) {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

/** 게시글 등록 */
export async function createPost({ title, content, image_url = null }) {
  const { data, error } = await supabase
    .from('posts')
    .insert([{ title, content, image_url }])
    .select()
    .single()
  if (error) throw error
  return data
}

/** 게시글 삭제 (스토리지 이미지도 함께 삭제) */
export async function deletePost(post) {
  // 스토리지 이미지 삭제 (image_url이 있을 때만)
  if (post.image_url) {
    try {
      const fileName = extractStorageFileName(post.image_url)
      if (fileName) {
        await supabase.storage.from('piclog-images').remove([fileName])
      }
    } catch (e) {
      console.warn('스토리지 이미지 삭제 실패 (무시):', e.message)
    }
  }

  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', post.id)
  if (error) throw error
}

/** Supabase Storage URL에서 파일명 추출 */
function extractStorageFileName(url) {
  try {
    const marker = '/object/public/piclog-images/'
    const idx = url.indexOf(marker)
    if (idx === -1) return null
    return decodeURIComponent(url.slice(idx + marker.length))
  } catch {
    return null
  }
}

// ── Image Compression ──────────────────────────────────────

const COMPRESS_CONFIG = {
  maxPx:       1920,  // 긴 변 최대 픽셀 (Full-HD + Retina 대응)
  targetKB:    200,   // 목표 용량 (KB) — 이 이하가 되는 최저 품질을 탐색
  qualityMin:  0.60,  // 품질 하한 — 이 이하로는 내려가지 않아 픽셀 깨짐 방지
  qualityMax:  0.92,  // 품질 상한
  binarySteps: 8,     // 이진 탐색 반복 횟수 (256단계 정밀도)
}

function toBlob(canvas, mime, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, quality))
}

/** WebP 지원 여부 (한 번만 감지) */
const supportsWebP = (() => {
  try {
    const c = document.createElement('canvas')
    return c.toDataURL('image/webp').startsWith('data:image/webp')
  } catch {
    return false
  }
})()

/**
 * 화면이 깨지지 않는 범위 내 최대 압축
 *
 * 1) 긴 변을 maxPx 이하로 리사이즈 (비율 유지)
 * 2) WebP(지원 시) 또는 JPEG 포맷 선택
 * 3) 이진 탐색으로 targetKB 이하가 되는 최저 품질 자동 탐색
 *    → qualityMin 이하로는 내려가지 않아 화질 보호
 */
export async function compressImage(file) {
  const { maxPx, targetKB, qualityMin, qualityMax, binarySteps } = COMPRESS_CONFIG
  const mime = supportsWebP ? 'image/webp' : 'image/jpeg'
  const ext  = supportsWebP ? 'webp' : 'jpg'

  // 1. 원본 로드 (createImageBitmap: 메모리 효율적)
  const bitmap = await createImageBitmap(file)
  const { width: ow, height: oh } = bitmap

  // 2. 리사이즈 계산 (최대 maxPx, 원본보다 커지지 않음)
  const scale = Math.min(1, maxPx / Math.max(ow, oh))
  const w = Math.max(1, Math.round(ow * scale))
  const h = Math.max(1, Math.round(oh * scale))

  const canvas = document.createElement('canvas')
  canvas.width  = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()

  // 3. 이진 탐색: targetKB 이하가 되는 최저 품질 탐색
  let lo = qualityMin
  let hi = qualityMax
  let bestBlob = await toBlob(canvas, mime, hi)  // 초기값: 최고 품질

  for (let i = 0; i < binarySteps; i++) {
    const mid = (lo + hi) / 2
    const blob = await toBlob(canvas, mime, mid)

    if (blob.size / 1024 <= targetKB) {
      bestBlob = blob  // 목표 달성 → 더 낮은 품질도 시도
      hi = mid
    } else {
      lo = mid         // 목표 미달 → 품질 올려야 함
    }
  }

  // 탐색 후에도 목표 초과이면 qualityMin으로 한 번 더 시도 (최선)
  if (bestBlob.size / 1024 > targetKB) {
    const fallback = await toBlob(canvas, mime, qualityMin)
    bestBlob = fallback
  }

  const finalQuality = ((lo + hi) / 2).toFixed(3)
  const outName = file.name.replace(/\.[^.]+$/, `.${ext}`)
  const result  = new File([bestBlob], outName, { type: mime })

  console.info(
    `[PicLog] 압축 완료 (${supportsWebP ? 'WebP' : 'JPEG'}) ` +
    `| ${ow}×${oh} → ${w}×${h}px ` +
    `| 품질 ${finalQuality} ` +
    `| ${(file.size / 1024).toFixed(1)}KB → ${(result.size / 1024).toFixed(1)}KB ` +
    `(${((result.size / file.size) * 100).toFixed(1)}%)`
  )
  return result
}

// ── Upload ─────────────────────────────────────────────────

/** 이미지 압축 후 업로드 → public URL 반환 */
export async function uploadImage(file) {
  const compressed = await compressImage(file)
  const ext      = supportsWebP ? 'webp' : 'jpg'
  const mime     = supportsWebP ? 'image/webp' : 'image/jpeg'
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

  const { error } = await supabase.storage
    .from('piclog-images')
    .upload(fileName, compressed, { contentType: mime, cacheControl: '3600', upsert: false })

  if (error) throw error

  const { data } = supabase.storage
    .from('piclog-images')
    .getPublicUrl(fileName)

  return data.publicUrl
}

/**
 * 이미지 압축·업로드 후 게시글 등록
 * - 버킷 미존재 → BUCKET_NOT_FOUND 에러 throw
 * - 기타 업로드 실패 → 이미지 없이 텍스트만 등록 (폴백)
 */
export async function createPostWithImage({ title, content, imageFile }) {
  let image_url = null

  if (imageFile) {
    try {
      image_url = await uploadImage(imageFile)
    } catch (uploadErr) {
      const isBucketError =
        uploadErr.message?.toLowerCase().includes('bucket') ||
        uploadErr.message?.toLowerCase().includes('not found')

      if (isBucketError) throw new Error('BUCKET_NOT_FOUND')

      console.warn('이미지 업로드 실패, 텍스트만 등록합니다:', uploadErr.message)
    }
  }

  return createPost({ title, content, image_url })
}
