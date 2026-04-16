import PostCard from './PostCard.jsx'

export default function PostList({ posts, loading, error, onSelectPost, onWriteClick, onRetry }) {
  return (
    <div className="post-list-page">
      <div className="list-hero">
        <p className="list-hero-label">최근 기록</p>
        <h1 className="list-hero-title">오늘의 이야기</h1>
      </div>

      {loading && (
        <div className="state-wrap">
          <div className="spinner-wrap">
            <div className="spinner" />
          </div>
          <p className="state-text">기록을 불러오는 중...</p>
        </div>
      )}

      {!loading && error && (
        <div className="state-wrap">
          <div className="state-icon state-icon--error">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <p className="state-text">{error}</p>
          <button className="state-btn" onClick={onRetry}>다시 시도</button>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="state-wrap">
          <div className="state-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--ink-faint)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <p className="state-text">아직 기록된 글이 없어요</p>
          <p className="state-sub">첫 번째 글을 작성해보세요</p>
          <button className="state-btn" onClick={onWriteClick}>글 작성하기</button>
        </div>
      )}

      {!loading && !error && posts.length > 0 && (
        <div className="card-grid">
          {posts.map((post, idx) => (
            <PostCard
              key={post.id}
              post={post}
              onClick={() => onSelectPost(post)}
              featured={idx === 0}
            />
          ))}
        </div>
      )}

      <style>{`
        .post-list-page {
          animation: fadeIn 0.4s ease forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .list-hero {
          margin-bottom: 36px;
          padding-bottom: 28px;
          border-bottom: 1px solid var(--border);
        }
        .list-hero-label {
          font-family: var(--font-sans);
          font-size: 11px;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: var(--terracotta);
          margin-bottom: 8px;
        }
        .list-hero-title {
          font-family: var(--font-display);
          font-size: clamp(28px, 5vw, 44px);
          font-weight: 600;
          color: var(--ink);
          line-height: 1.15;
          letter-spacing: -0.5px;
        }
        .card-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 20px;
        }
        .card-grid > :first-child {
          grid-column: 1 / -1;
        }
        /* ── 공통 상태 레이아웃 ── */
        .state-wrap {
          text-align: center;
          padding: 80px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .state-icon {
          width: 72px;
          height: 72px;
          background: var(--cream-dark);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 4px;
          color: var(--ink-faint);
        }
        .state-icon--error {
          background: #FDE8E8;
          color: #C0392B;
        }
        .state-text {
          font-family: var(--font-serif);
          font-size: 17px;
          color: var(--ink-light);
        }
        .state-sub {
          font-size: 14px;
          color: var(--ink-faint);
        }
        .state-btn {
          margin-top: 8px;
          background: var(--terracotta);
          color: var(--white);
          border: none;
          border-radius: var(--radius-sm);
          padding: 11px 24px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: background var(--transition);
        }
        .state-btn:hover { background: #B5633F; }
        /* ── 스피너 ── */
        .spinner-wrap {
          width: 72px;
          height: 72px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 4px;
        }
        .spinner {
          width: 36px;
          height: 36px;
          border: 3px solid var(--terracotta-light);
          border-top-color: var(--terracotta);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @media (max-width: 700px) {
          .card-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}
