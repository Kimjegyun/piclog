export default function Header({ onWriteClick, onLogoClick, showBack }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="logo-btn" onClick={onLogoClick}>
          <span className="logo-mark">P</span>
          <div className="logo-text-wrap">
            <span className="logo-title">PicLog</span>
            <span className="logo-sub">글과 이미지를 가볍게 기록하는 공간</span>
          </div>
        </button>
        <button className="write-btn" onClick={onWriteClick}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          글 작성하기
        </button>
      </div>

      <style>{`
        .site-header {
          background: var(--white);
          border-bottom: 1px solid var(--border);
          position: sticky;
          top: 0;
          z-index: 100;
          backdrop-filter: blur(10px);
          background: rgba(255,255,255,0.92);
        }
        .header-inner {
          max-width: 1100px;
          margin: 0 auto;
          padding: 0 24px;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .logo-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px 0;
          transition: opacity var(--transition);
        }
        .logo-btn:hover {
          opacity: 0.75;
        }
        .logo-mark {
          width: 36px;
          height: 36px;
          background: var(--terracotta);
          color: var(--white);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display);
          font-size: 20px;
          font-weight: 700;
          letter-spacing: -0.5px;
          flex-shrink: 0;
          line-height: 1;
        }
        .logo-text-wrap {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 1px;
        }
        .logo-title {
          font-family: var(--font-display);
          font-size: 18px;
          font-weight: 700;
          color: var(--ink);
          line-height: 1;
          letter-spacing: -0.3px;
        }
        .logo-sub {
          font-family: var(--font-sans);
          font-size: 11px;
          color: var(--ink-muted);
          line-height: 1;
          letter-spacing: 0.02em;
        }
        .write-btn {
          display: flex;
          align-items: center;
          gap: 7px;
          background: var(--terracotta);
          color: var(--white);
          border: none;
          border-radius: var(--radius-sm);
          padding: 9px 18px;
          font-size: 13.5px;
          font-weight: 500;
          letter-spacing: 0.01em;
          cursor: pointer;
          transition: background var(--transition), transform var(--transition), box-shadow var(--transition);
          box-shadow: 0 2px 8px rgba(194, 113, 79, 0.3);
        }
        .write-btn:hover {
          background: #B5633F;
          transform: translateY(-1px);
          box-shadow: 0 4px 14px rgba(194, 113, 79, 0.35);
        }
        .write-btn:active {
          transform: translateY(0);
        }
        @media (max-width: 640px) {
          .header-inner {
            padding: 0 16px;
          }
          .logo-sub {
            display: none;
          }
          .write-btn span:not(svg) {
            display: none;
          }
          .write-btn {
            padding: 9px 12px;
          }
        }
      `}</style>
    </header>
  )
}
