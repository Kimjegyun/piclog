function formatDate(isoString) {
  const date = new Date(isoString)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function truncate(text, maxLen) {
  if (!text) return ''
  return text.length > maxLen ? text.slice(0, maxLen) + '…' : text
}

export default function PostCard({ post, onClick, featured }) {
  const { title, content, image_url: image, created_at } = post

  if (featured && image) {
    return (
      <article className="card card--featured card--has-image" onClick={onClick} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && onClick()}>
        <div className="card-img-wrap card-img-wrap--featured">
          <img src={image} alt={title} className="card-img" loading="lazy" />
          <div className="card-img-overlay" />
        </div>
        <div className="card-body card-body--featured-overlay">
          <time className="card-date">{formatDate(created_at)}</time>
          <h2 className="card-title card-title--featured">{title}</h2>
          <p className="card-excerpt card-excerpt--featured">{truncate(content, 120)}</p>
          <span className="card-read-more">읽기 →</span>
        </div>

        <style>{cardStyles}</style>
      </article>
    )
  }

  if (featured && !image) {
    return (
      <article className="card card--featured card--text-only" onClick={onClick} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && onClick()}>
        <div className="card-body card-body--featured-text">
          <time className="card-date">{formatDate(created_at)}</time>
          <h2 className="card-title card-title--featured-text">{title}</h2>
          <p className="card-excerpt card-excerpt--featured-text">{truncate(content, 200)}</p>
          <span className="card-read-more card-read-more--text">읽기 →</span>
        </div>
        <style>{cardStyles}</style>
      </article>
    )
  }

  return (
    <article className={`card ${image ? 'card--with-image' : 'card--text'}`} onClick={onClick} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && onClick()}>
      {image && (
        <div className="card-img-wrap">
          <img src={image} alt={title} className="card-img" loading="lazy" />
        </div>
      )}
      <div className={`card-body ${!image ? 'card-body--no-image' : ''}`}>
        <time className="card-date">{formatDate(created_at)}</time>
        <h2 className="card-title">{title}</h2>
        <p className="card-excerpt">{truncate(content, image ? 80 : 120)}</p>
        <span className="card-read-more">읽기 →</span>
      </div>
      <style>{cardStyles}</style>
    </article>
  )
}

const cardStyles = `
  .card {
    background: var(--white);
    border-radius: var(--radius);
    overflow: hidden;
    cursor: pointer;
    transition: transform var(--transition), box-shadow var(--transition);
    box-shadow: var(--shadow-sm);
    border: 1px solid var(--border);
    outline: none;
  }
  .card:hover {
    transform: translateY(-3px);
    box-shadow: var(--shadow-md);
  }
  .card:focus-visible {
    box-shadow: 0 0 0 3px rgba(194, 113, 79, 0.35);
  }

  /* Featured with image */
  .card--featured {
    position: relative;
  }
  .card--has-image {
    min-height: 380px;
  }
  .card-img-wrap--featured {
    position: relative;
    width: 100%;
    height: 380px;
  }
  .card-img-wrap--featured .card-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .card-img-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to top,
      rgba(28, 25, 23, 0.80) 0%,
      rgba(28, 25, 23, 0.30) 50%,
      transparent 100%
    );
  }
  .card-body--featured-overlay {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 28px 32px;
    color: var(--white);
  }
  .card-body--featured-overlay .card-date {
    color: rgba(255,255,255,0.7);
  }
  .card-body--featured-overlay .card-title--featured {
    font-family: var(--font-display);
    font-size: clamp(22px, 3vw, 32px);
    font-weight: 700;
    color: var(--white);
    margin: 6px 0 10px;
    line-height: 1.2;
    letter-spacing: -0.3px;
  }
  .card-excerpt--featured {
    font-size: 14px;
    color: rgba(255,255,255,0.82);
    line-height: 1.6;
    margin-bottom: 12px;
  }
  .card-read-more {
    font-size: 13px;
    font-weight: 500;
    color: var(--terracotta);
    letter-spacing: 0.02em;
    transition: letter-spacing var(--transition);
  }
  .card:hover .card-read-more {
    letter-spacing: 0.06em;
  }
  .card-read-more--text {
    color: var(--terracotta);
  }
  .card-body--featured-overlay .card-read-more {
    color: var(--terracotta-light);
  }

  /* Featured text only */
  .card--text-only {
    background: var(--terracotta-pale);
    border: 1px solid var(--terracotta-light);
  }
  .card-body--featured-text {
    padding: 40px 48px;
  }
  .card-title--featured-text {
    font-family: var(--font-display);
    font-size: clamp(24px, 3.5vw, 36px);
    font-weight: 600;
    color: var(--ink);
    margin: 8px 0 14px;
    line-height: 1.2;
    letter-spacing: -0.3px;
  }
  .card-excerpt--featured-text {
    font-family: var(--font-serif);
    font-size: 15px;
    color: var(--ink-light);
    line-height: 1.75;
    margin-bottom: 16px;
    max-width: 640px;
  }

  /* Regular card with image */
  .card-img-wrap {
    width: 100%;
    height: 200px;
    overflow: hidden;
  }
  .card-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .card:hover .card-img {
    transform: scale(1.04);
  }

  /* Card body */
  .card-body {
    padding: 20px 22px 22px;
  }
  .card-body--no-image {
    padding: 24px 26px 26px;
    border-left: 3px solid var(--terracotta-light);
  }
  .card-date {
    display: block;
    font-size: 11.5px;
    color: var(--ink-faint);
    letter-spacing: 0.03em;
    margin-bottom: 8px;
    font-family: var(--font-sans);
  }
  .card-title {
    font-family: var(--font-display);
    font-size: 17px;
    font-weight: 600;
    color: var(--ink);
    margin-bottom: 10px;
    line-height: 1.35;
    letter-spacing: -0.2px;
  }
  .card-excerpt {
    font-family: var(--font-serif);
    font-size: 13.5px;
    color: var(--ink-muted);
    line-height: 1.7;
    margin-bottom: 14px;
  }

  @media (max-width: 640px) {
    .card-body--featured-text {
      padding: 28px 24px;
    }
    .card-img-wrap--featured {
      height: 260px;
    }
  }
`
