import { useState, useRef } from 'react'
import { compressImage } from '../lib/supabase.js'

export default function PostForm({ onSubmit, onCancel }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [imageSizeInfo, setImageSizeInfo] = useState(null)
  const [compressing, setCompressing] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  const handleImageChange = async (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setCompressing(true)
    setImageSizeInfo(null)
    try {
      const originalKB = (file.size / 1024).toFixed(1)
      const compressed = await compressImage(file)
      const compressedKB = (compressed.size / 1024).toFixed(1)
      setImageFile(compressed)
      setImageSizeInfo({ originalKB, compressedKB })
      const reader = new FileReader()
      reader.onload = (e) => setImagePreview(e.target.result)
      reader.readAsDataURL(compressed)
    } catch (err) {
      console.error('압축 실패, 원본 사용:', err)
      setImageFile(file)
      const reader = new FileReader()
      reader.onload = (e) => setImagePreview(e.target.result)
      reader.readAsDataURL(file)
    } finally {
      setCompressing(false)
    }
  }

  const handleFileInput = (e) => {
    const file = e.target.files[0]
    if (file) handleImageChange(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleImageChange(file)
  }

  const handleRemoveImage = () => {
    setImageFile(null)
    setImagePreview(null)
    setImageSizeInfo(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    setSubmitting(true)
    try {
      await onSubmit({
        title: title.trim(),
        content: content.trim(),
        imageFile: imageFile,
      })
    } finally {
      setSubmitting(false)
    }
  }

  const isValid = title.trim() && content.trim() && !submitting

  return (
    <div className="form-page">
      <div className="form-header">
        <p className="form-label">새 기록</p>
        <h1 className="form-title">글 작성하기</h1>
      </div>

      <form className="post-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label className="field-label" htmlFor="post-title">제목</label>
          <input
            id="post-title"
            type="text"
            className="field-input"
            placeholder="글의 제목을 입력하세요"
            value={title}
            onChange={e => setTitle(e.target.value)}
            maxLength={100}
          />
        </div>

        <div className="form-field">
          <label className="field-label" htmlFor="post-content">본문</label>
          <textarea
            id="post-content"
            className="field-textarea"
            placeholder="오늘의 이야기를 자유롭게 적어보세요..."
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={10}
          />
        </div>

        <div className="form-field">
          <label className="field-label">
            이미지 첨부
            <span className="field-label-opt">선택사항</span>
          </label>

          {compressing && (
            <div className="compress-loading">
              <div className="spinner-sm" />
              <span>이미지 압축 중...</span>
            </div>
          )}

          {!compressing && imagePreview ? (
            <div className="image-preview-wrap">
              <img src={imagePreview} alt="미리보기" className="image-preview" />
              <button type="button" className="remove-image-btn" onClick={handleRemoveImage}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
              <div className="image-preview-info">
                {imageSizeInfo ? (
                  <span className="compress-badge">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
                    {imageSizeInfo.originalKB}KB → {imageSizeInfo.compressedKB}KB 압축 완료
                  </span>
                ) : (
                  <span>{imageFile?.name || '이미지'}</span>
                )}
              </div>
            </div>
          ) : !compressing && (
            <div
              className={`drop-zone ${isDragging ? 'drop-zone--active' : ''}`}
              onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="drop-zone-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </div>
              <p className="drop-zone-text">클릭하거나 이미지를 끌어다 놓으세요</p>
              <p className="drop-zone-sub">JPG, PNG, GIF, WEBP</p>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="file-input-hidden"
            onChange={handleFileInput}
          />
        </div>

        <div className="form-actions">
          <button type="button" className="btn-cancel" onClick={onCancel}>
            취소하기
          </button>
          <button type="submit" className={`btn-submit ${!isValid ? 'btn-submit--disabled' : ''}`} disabled={!isValid}>
            {submitting ? (
              <>
                <span className="btn-spinner" />
                등록 중...
              </>
            ) : (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 12l2 2 4-4" />
                  <circle cx="12" cy="12" r="10" />
                </svg>
                등록하기
              </>
            )}
          </button>
        </div>
      </form>

      <style>{`
        .form-page {
          max-width: 680px;
          margin: 0 auto;
          animation: fadeIn 0.35s ease forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .form-header {
          margin-bottom: 36px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--border);
        }
        .form-label {
          font-size: 11px;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: var(--terracotta);
          margin-bottom: 8px;
        }
        .form-title {
          font-family: var(--font-display);
          font-size: clamp(24px, 4vw, 36px);
          font-weight: 600;
          color: var(--ink);
          letter-spacing: -0.5px;
        }
        .post-form {
          display: flex;
          flex-direction: column;
          gap: 28px;
        }
        .form-field {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .field-label {
          font-size: 13px;
          font-weight: 500;
          color: var(--ink-light);
          letter-spacing: 0.02em;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .field-label-opt {
          font-size: 11px;
          font-weight: 400;
          color: var(--ink-faint);
          background: var(--cream-dark);
          padding: 2px 8px;
          border-radius: 20px;
        }
        .field-input {
          width: 100%;
          background: var(--white);
          border: 1.5px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 13px 16px;
          font-family: var(--font-display);
          font-size: 18px;
          font-weight: 600;
          color: var(--ink);
          outline: none;
          transition: border-color var(--transition), box-shadow var(--transition);
          letter-spacing: -0.2px;
        }
        .field-input::placeholder {
          font-family: var(--font-sans);
          font-size: 15px;
          font-weight: 400;
          color: var(--ink-faint);
          letter-spacing: 0;
        }
        .field-input:focus {
          border-color: var(--terracotta);
          box-shadow: 0 0 0 3px rgba(194, 113, 79, 0.12);
        }
        .field-textarea {
          width: 100%;
          background: var(--white);
          border: 1.5px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 14px 16px;
          font-family: var(--font-serif);
          font-size: 15px;
          color: var(--ink);
          line-height: 1.8;
          outline: none;
          resize: vertical;
          min-height: 240px;
          transition: border-color var(--transition), box-shadow var(--transition);
        }
        .field-textarea::placeholder {
          font-family: var(--font-sans);
          color: var(--ink-faint);
        }
        .field-textarea:focus {
          border-color: var(--terracotta);
          box-shadow: 0 0 0 3px rgba(194, 113, 79, 0.12);
        }
        .drop-zone {
          border: 2px dashed var(--border);
          border-radius: var(--radius);
          padding: 40px 24px;
          text-align: center;
          cursor: pointer;
          transition: border-color var(--transition), background var(--transition);
          background: var(--white);
        }
        .drop-zone:hover, .drop-zone--active {
          border-color: var(--terracotta);
          background: var(--terracotta-pale);
        }
        .drop-zone-icon {
          width: 56px;
          height: 56px;
          background: var(--cream-dark);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 14px;
          color: var(--ink-muted);
          transition: background var(--transition);
        }
        .drop-zone:hover .drop-zone-icon, .drop-zone--active .drop-zone-icon {
          background: var(--terracotta-light);
          color: var(--terracotta);
        }
        .drop-zone-text {
          font-size: 14px;
          color: var(--ink-light);
          margin-bottom: 6px;
        }
        .drop-zone-sub {
          font-size: 12px;
          color: var(--ink-faint);
        }
        .image-preview-wrap {
          position: relative;
          border-radius: var(--radius);
          overflow: hidden;
          border: 1.5px solid var(--border);
          background: var(--cream-dark);
        }
        .image-preview {
          width: 100%;
          max-height: 320px;
          object-fit: cover;
          display: block;
        }
        .remove-image-btn {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 32px;
          height: 32px;
          background: rgba(28, 25, 23, 0.7);
          color: var(--white);
          border: none;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background var(--transition);
        }
        .remove-image-btn:hover {
          background: rgba(28, 25, 23, 0.9);
        }
        .image-preview-info {
          padding: 10px 14px;
          font-size: 12px;
          color: var(--ink-muted);
          background: var(--white);
          border-top: 1px solid var(--border);
        }
        .compress-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #2D7D46;
          font-weight: 500;
        }
        .compress-loading {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 20px;
          background: var(--cream-dark);
          border-radius: var(--radius);
          font-size: 13.5px;
          color: var(--ink-muted);
          border: 1.5px dashed var(--border);
        }
        .spinner-sm {
          width: 18px;
          height: 18px;
          border: 2px solid var(--terracotta-light);
          border-top-color: var(--terracotta);
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          flex-shrink: 0;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .file-input-hidden {
          display: none;
        }
        .form-actions {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          padding-top: 8px;
          border-top: 1px solid var(--border);
        }
        .btn-cancel {
          background: transparent;
          color: var(--ink-muted);
          border: 1.5px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 11px 22px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition);
        }
        .btn-cancel:hover {
          color: var(--ink);
          border-color: var(--ink-muted);
          background: var(--cream-dark);
        }
        .btn-submit {
          display: flex;
          align-items: center;
          gap: 8px;
          background: var(--terracotta);
          color: var(--white);
          border: none;
          border-radius: var(--radius-sm);
          padding: 11px 26px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: background var(--transition), transform var(--transition), box-shadow var(--transition);
          box-shadow: 0 2px 8px rgba(194, 113, 79, 0.3);
        }
        .btn-submit:hover:not(.btn-submit--disabled) {
          background: #B5633F;
          transform: translateY(-1px);
          box-shadow: 0 4px 14px rgba(194, 113, 79, 0.35);
        }
        .btn-submit--disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
        .btn-spinner {
          display: inline-block;
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}
