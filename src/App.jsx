import { useState, useEffect } from 'react'
import Header from './components/Header.jsx'
import PostList from './components/PostList.jsx'
import PostForm from './components/PostForm.jsx'
import PostDetail from './components/PostDetail.jsx'
import { fetchPosts, createPostWithImage, deletePost } from './lib/supabase.js'

export default function App() {
  const [posts, setPosts] = useState([])
  const [view, setView] = useState('list')
  const [selectedPost, setSelectedPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadPosts()
  }, [])

  const loadPosts = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await fetchPosts()
      setPosts(data)
    } catch (err) {
      console.error('게시글 로딩 실패:', err)
      setError('게시글을 불러오는 데 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const handleNewPost = async (postData) => {
    try {
      const newPost = await createPostWithImage(postData)
      setPosts([newPost, ...posts])
      setView('list')
    } catch (err) {
      console.error('게시글 등록 실패:', err)
      if (err.message === 'BUCKET_NOT_FOUND') {
        alert(
          '📦 이미지 저장소(Storage 버킷)가 준비되지 않았습니다.\n\n' +
          'Supabase 대시보드 → Storage → New bucket\n' +
          '버킷 이름: piclog-images\n' +
          'Public: ON\n\n' +
          '버킷 생성 후 다시 시도해주세요.'
        )
      } else {
        alert('게시글 등록에 실패했습니다. 다시 시도해주세요.')
      }
    }
  }

  const handleSelectPost = (post) => {
    setSelectedPost(post)
    setView('detail')
  }

  const handleDeletePost = async (post) => {
    try {
      await deletePost(post)
      setPosts(prev => prev.filter(p => p.id !== post.id))
      setView('list')
    } catch (err) {
      console.error('게시글 삭제 실패:', err)
      alert('삭제에 실패했습니다. 다시 시도해주세요.')
    }
  }

  return (
    <div className="app-wrapper">
      <Header
        onWriteClick={() => setView('form')}
        onLogoClick={() => { setView('list'); loadPosts() }}
        showBack={view !== 'list'}
      />
      <main className="main-content">
        {view === 'list' && (
          <PostList
            posts={posts}
            loading={loading}
            error={error}
            onSelectPost={handleSelectPost}
            onWriteClick={() => setView('form')}
            onRetry={loadPosts}
          />
        )}
        {view === 'form' && (
          <PostForm
            onSubmit={handleNewPost}
            onCancel={() => setView('list')}
          />
        )}
        {view === 'detail' && selectedPost && (
          <PostDetail
            post={selectedPost}
            onBack={() => setView('list')}
            onDelete={handleDeletePost}
          />
        )}
      </main>
      <footer className="site-footer">
        <p>PicLog · 글과 이미지를 가볍게 기록하는 공간</p>
      </footer>

      <style>{`
        .app-wrapper {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }
        .main-content {
          flex: 1;
          width: 100%;
          max-width: 1100px;
          margin: 0 auto;
          padding: 40px 24px 80px;
        }
        .site-footer {
          text-align: center;
          padding: 28px 24px;
          font-family: var(--font-sans);
          font-size: 13px;
          color: var(--ink-faint);
          border-top: 1px solid var(--border);
          letter-spacing: 0.02em;
        }
        @media (max-width: 640px) {
          .main-content {
            padding: 24px 16px 60px;
          }
        }
      `}</style>
    </div>
  )
}
