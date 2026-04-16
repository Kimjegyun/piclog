import { useState } from 'react'

function formatDate(isoString) {
  const date = new Date(isoString)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })
}

export default function PostDetail({ post, onBack, onDelete }) {
  const { title, content, image_url: image, created_at } = post
  const [showConfirm, setShowConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await onDelete(post)
    } finally {
      setDeleting(false)
      setShowConfirm(false)
    }
  }

  return (
    <div className="detail-page">
      {/* 상단 내비 */}
      <div className="detail-nav">
        <button className="back-btn" onClick={onBack}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          목록으로 돌아가기
        </button>
        <button className="delete-btn-top" onClick={() => setShowConfirm(true)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
          삭제
        </button>
      </div>

      <article className="detail-article">
        <header className="detail-header">
          <time className="detail-date">{formatDate(created_at)}</time>
          <h1 className="detail-title">{title}</h1>
          <div className="detail-divider" />
        </header>

        {image && (
          <div className="detail-image-wrap">
            <img src={image} alt={title} className="detail-image" />
          </div>
        )}

        <div className="detail-content">
          {content.split('\n').map((para, idx) =>
            para.trim() ? <p key={idx}>{para}</p> : <br key={idx} />
          )}
        </div>
      </article>

      <div className="detail-footer">
        <button className="back-btn-bottom" onClick={onBack}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          목록으로 돌아가기
        </button>
        <button className="delete-btn-bottom" onClick={() => setShowConfirm(true)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
          이 글 삭제하기
        </button>
      </div>

      {/* 삭제 확인 다이얼로그 */}
      {showConfirm && (
        <div className="confirm-backdrop" onClick={() => !deleting && setShowConfirm(false)}>
          <div className="confirm-dialog" onClick={e => e.stopPropagation()}>
            <div className="confirm-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <h3 className="confirm-title">글을 삭제할까요?</h3>
            <p className="confirm-desc">
              <strong>"{title}"</strong>을 삭제하면 되돌릴 수 없습니다.
              {image && <><br />첨부된 이미지도 함께 삭제됩니다.</>}
            </p>
            <div className="confirm-actions">
              <button
                className="confirm-cancel"
                onClick={() => setShowConfirm(false)}
                disabled={deleting}
              >
                취소
              </button>
              <button
                className="confirm-delete"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <><span className="btn-spinner-sm" />삭제 중...</>
                ) : (
                  <>삭제하기</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .detail-page {
          max-width: 720px;
          margin: 0 auto;
          animation: fadeIn 0.4s ease forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* ── 상단 내비 ── */
        .detail-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 32px;
        }
        .back-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13.5px;
          font-weight: 500;
          color: var(--ink-muted);
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          transition: color var(--transition), gap var(--transition);
          letter-spacing: 0.01em;
        }
        .back-btn:hover {
          color: var(--terracotta);
          gap: 12px;
        }
        .delete-btn-top {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
          color: var(--ink-muted);
          background: none;
          border: 1.5px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 7px 14px;
          cursor: pointer;
          transition: color var(--transition), border-color var(--transition), background var(--transition);
        }
        .delete-btn-top:hover {
          color: #C0392B;
          border-color: #F5C6C2;
          background: #FEF2F2;
        }

        /* ── 아티클 ── */
        .detail-article {
          background: var(--white);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border);
          overflow: hidden;
          box-shadow: var(--shadow-md);
        }
        .detail-header {
          padding: 44px 52px 36px;
          border-bottom: 1px solid var(--border);
        }
        .detail-date {
          display: block;
          font-family: var(--font-sans);
          font-size: 12px;
          color: var(--ink-faint);
          letter-spacing: 0.05em;
          margin-bottom: 14px;
          text-transform: uppercase;
        }
        .detail-title {
          font-family: var(--font-display);
          font-size: clamp(26px, 4vw, 40px);
          font-weight: 700;
          color: var(--ink);
          line-height: 1.2;
          letter-spacing: -0.5px;
          margin-bottom: 28px;
        }
        .detail-divider {
          width: 40px;
          height: 3px;
          background: var(--terracotta);
          border-radius: 2px;
        }
        .detail-image-wrap {
          width: 100%;
          max-height: 480px;
          overflow: hidden;
          background: var(--cream-dark);
        }
        .detail-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          max-height: 480px;
          display: block;
          transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .detail-image:hover { transform: scale(1.02); }
        .detail-content {
          padding: 40px 52px 48px;
          font-family: var(--font-serif);
          font-size: 16.5px;
          color: var(--ink-light);
          line-height: 1.9;
          letter-spacing: 0.01em;
        }
        .detail-content p { margin-bottom: 1.2em; }
        .detail-content p:last-child { margin-bottom: 0; }

        /* ── 하단 버튼 영역 ── */
        .detail-footer {
          margin-top: 36px;
          padding-top: 28px;
          border-top: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .back-btn-bottom {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13.5px;
          font-weight: 500;
          color: var(--white);
          background: var(--terracotta);
          border: none;
          border-radius: var(--radius-sm);
          padding: 10px 20px;
          cursor: pointer;
          transition: background var(--transition), transform var(--transition);
          box-shadow: 0 2px 8px rgba(194, 113, 79, 0.3);
        }
        .back-btn-bottom:hover { background: #B5633F; transform: translateY(-1px); }
        .delete-btn-bottom {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-size: 13.5px;
          font-weight: 500;
          color: #C0392B;
          background: #FEF2F2;
          border: 1.5px solid #F5C6C2;
          border-radius: var(--radius-sm);
          padding: 10px 20px;
          cursor: pointer;
          transition: background var(--transition), border-color var(--transition);
        }
        .delete-btn-bottom:hover { background: #FDDEDE; border-color: #F0A8A3; }

        /* ── 삭제 확인 다이얼로그 ── */
        .confirm-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(28, 25, 23, 0.5);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: backdropIn 0.2s ease;
        }
        @keyframes backdropIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        .confirm-dialog {
          background: var(--white);
          border-radius: var(--radius-lg);
          padding: 36px 40px;
          max-width: 400px;
          width: calc(100% - 48px);
          box-shadow: var(--shadow-lg);
          animation: dialogIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
          text-align: center;
        }
        @keyframes dialogIn {
          from { opacity: 0; transform: scale(0.92) translateY(10px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        .confirm-icon {
          width: 60px;
          height: 60px;
          background: #FEF2F2;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
          color: #C0392B;
        }
        .confirm-title {
          font-family: var(--font-display);
          font-size: 20px;
          font-weight: 700;
          color: var(--ink);
          margin-bottom: 12px;
          letter-spacing: -0.3px;
        }
        .confirm-desc {
          font-family: var(--font-serif);
          font-size: 14.5px;
          color: var(--ink-muted);
          line-height: 1.7;
          margin-bottom: 28px;
        }
        .confirm-desc strong {
          color: var(--ink);
          font-weight: 600;
        }
        .confirm-actions {
          display: flex;
          gap: 10px;
        }
        .confirm-cancel {
          flex: 1;
          background: var(--cream-dark);
          color: var(--ink-light);
          border: 1.5px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 11px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: background var(--transition);
        }
        .confirm-cancel:hover:not(:disabled) { background: var(--border); }
        .confirm-cancel:disabled { opacity: 0.5; cursor: not-allowed; }
        .confirm-delete {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          background: #C0392B;
          color: var(--white);
          border: none;
          border-radius: var(--radius-sm);
          padding: 11px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: background var(--transition);
          box-shadow: 0 2px 8px rgba(192, 57, 43, 0.3);
        }
        .confirm-delete:hover:not(:disabled) { background: #A93226; }
        .confirm-delete:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-spinner-sm {
          display: inline-block;
          width: 13px;
          height: 13px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 640px) {
          .detail-header { padding: 28px 24px 24px; }
          .detail-content { padding: 28px 24px 36px; font-size: 15.5px; }
          .confirm-dialog { padding: 28px 24px; }
          .detail-footer { flex-direction: column-reverse; }
          .back-btn-bottom, .delete-btn-bottom { width: 100%; justify-content: center; }
        }
      `}</style>
    </div>
  )
}
