import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Upload, Heart, Trash2, Image, X, Loader2, Plus } from 'lucide-react';
import PageLayout from '../../components/layout/PageLayout';
import { socialApi } from '../../api/social';
import { useAuth } from '../../context/AuthContext';

const BASE = import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:8000';

function PostCard({ post, onLike, onDelete, isOwner }) {
  const [liked, setLiked] = useState(post.liked_by_me || false);
  const [likeCount, setLikeCount] = useState(post.like_count || 0);
  const imgSrc = post.image?.startsWith('http') ? post.image : `${BASE}${post.image}`;

  const handleLike = async () => {
    const prev = liked;
    setLiked(!liked);
    setLikeCount(c => liked ? c - 1 : c + 1);
    try { await onLike(post.id); }
    catch { setLiked(prev); setLikeCount(c => prev ? c + 1 : c - 1); }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group relative bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all duration-300"
    >
      <div className="relative overflow-hidden bg-gray-100">
        <img
          src={imgSrc}
          alt={post.caption || 'Cat photo'}
          className="w-full object-cover group-hover:scale-105 transition-transform duration-500"
          style={{ maxHeight: 280 }}
          onError={e => { e.target.src = 'https://placehold.co/400x300/FFF5EF/FF8C61?text=🐱'; }}
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between">
          <div className="text-white text-xs font-semibold">@{post.author?.username}</div>
          <div className="flex gap-2">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold backdrop-blur-sm transition-all ${
                liked ? 'bg-red-500 text-white' : 'bg-white/80 text-gray-700 hover:bg-red-500 hover:text-white'
              }`}
            >
              <Heart size={11} className={liked ? 'fill-current' : ''} />
              {likeCount}
            </button>
            {isOwner && (
              <button
                onClick={() => onDelete(post.id)}
                className="p-1.5 rounded-lg bg-white/80 text-gray-700 hover:bg-red-500 hover:text-white backdrop-blur-sm transition-all"
              >
                <Trash2 size={11} />
              </button>
            )}
          </div>
        </div>
      </div>
      {post.caption && (
        <div className="px-4 py-3">
          <p className="text-sm text-brand-mid line-clamp-2">{post.caption}</p>
        </div>
      )}
      {post.tags?.length > 0 && (
        <div className="px-4 pb-3 flex gap-1 flex-wrap">
          {post.tags.slice(0, 3).map(t => (
            <span key={t} className="text-xs px-2 py-0.5 bg-brand-accent/10 text-brand-accent rounded-full">#{t}</span>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function UploadModal({ onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [caption, setCaption] = useState('');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFile = (f) => {
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('image', file);
    fd.append('caption', caption);
    fd.append('tags', JSON.stringify(tags.split(',').map(t => t.trim()).filter(Boolean)));
    try {
      await socialApi.createPost(fd);
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-brand-dark">Share a photo</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={16} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <label className="block border-2 border-dashed border-gray-200 rounded-xl overflow-hidden cursor-pointer hover:border-brand-primary/60 transition-colors">
            {preview ? (
              <img src={preview} alt="Preview" className="w-full h-48 object-cover" />
            ) : (
              <div className="flex flex-col items-center justify-center h-48 gap-3">
                <Image size={24} className="text-brand-muted" />
                <span className="text-sm text-brand-muted">Click to choose a photo</span>
              </div>
            )}
            <input type="file" accept="image/*" className="hidden" onChange={e => handleFile(e.target.files[0])} />
          </label>
          <textarea
            placeholder="Write a caption… (optional)"
            value={caption}
            onChange={e => setCaption(e.target.value)}
            rows={2}
            className="input-field resize-none"
          />
          <input
            type="text"
            placeholder="Tags: floofy, indoor, kitten (comma-separated)"
            value={tags}
            onChange={e => setTags(e.target.value)}
            className="input-field"
          />
          <button
            type="submit"
            disabled={!file || loading}
            className="btn-primary w-full justify-center py-3 rounded-xl disabled:opacity-50"
          >
            {loading ? <Loader2 size={15} className="animate-spin" /> : 'Share photo'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function CatSpace() {
  const { user } = useAuth();
  const [tab, setTab] = useState('explore');
  const [posts, setPosts] = useState([]);
  const [myPosts, setMyPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const loaderRef = useRef(null);

  const loadFeed = useCallback(async (reset = false) => {
    setLoading(true);
    const p = reset ? 1 : page;
    try {
      const { data } = await socialApi.getFeed(p);
      const newPosts = data.results || [];
      setPosts(prev => reset ? newPosts : [...prev, ...newPosts]);
      setHasMore(!!data.next);
      if (!reset) setPage(p + 1);
    } catch { } finally { setLoading(false); }
  }, [page]);

  const loadMyPosts = useCallback(async () => {
    if (!user) return;
    try { const { data } = await socialApi.getMyGallery(); setMyPosts(data.results || []); }
    catch { }
  }, [user]);

  useEffect(() => { loadFeed(true); }, []);
  useEffect(() => { if (tab === 'mine') loadMyPosts(); }, [tab]);

  // Infinite scroll observer
  useEffect(() => {
    if (!loaderRef.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !loading && tab === 'explore') {
        loadFeed();
      }
    }, { threshold: 0.5 });
    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading, tab]);

  const handleLike = (id) => socialApi.toggleLike(id);
  const handleDelete = async (id) => {
    await socialApi.deletePost(id);
    setPosts(p => p.filter(post => post.id !== id));
    setMyPosts(p => p.filter(post => post.id !== id));
  };

  const displayPosts = tab === 'explore' ? posts : myPosts;

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-purple-600 text-sm font-semibold mb-2">
              <Users size={15} /> CatSpace
            </div>
            <h1 className="font-display text-4xl font-semibold text-brand-dark">Community Gallery</h1>
          </div>
          {user && (
            <button
              onClick={() => setShowUpload(true)}
              className="btn-primary gap-2"
            >
              <Plus size={16} /> Share photo
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit mb-8">
          {['explore', 'mine'].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                tab === t ? 'bg-white text-brand-dark shadow-sm' : 'text-brand-muted hover:text-brand-mid'
              }`}
            >
              {t === 'explore' ? '🌍 Explore' : '🖼️ My Gallery'}
            </button>
          ))}
        </div>

        {/* Masonry grid */}
        {displayPosts.length > 0 ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
            <AnimatePresence>
              {displayPosts.map(post => (
                <div key={post.id} className="break-inside-avoid mb-5">
                  <PostCard
                    post={post}
                    onLike={handleLike}
                    onDelete={handleDelete}
                    isOwner={user?.id === post.author?.id}
                  />
                </div>
              ))}
            </AnimatePresence>
          </div>
        ) : !loading ? (
          <div className="text-center py-24">
            <div className="text-5xl mb-4">🐾</div>
            <h3 className="font-semibold text-brand-dark mb-2">
              {tab === 'mine' ? 'No photos yet' : 'Community is empty'}
            </h3>
            <p className="text-brand-muted text-sm">
              {tab === 'mine' ? 'Share your first cat photo!' : 'Be the first to post!'}
            </p>
          </div>
        ) : null}

        {/* Loader sentinel */}
        <div ref={loaderRef} className="py-8 flex justify-center">
          {loading && <Loader2 size={20} className="animate-spin text-brand-muted" />}
        </div>
      </div>

      {/* Upload modal */}
      <AnimatePresence>
        {showUpload && (
          <UploadModal
            onClose={() => setShowUpload(false)}
            onSuccess={() => { loadFeed(true); if (tab === 'mine') loadMyPosts(); }}
          />
        )}
      </AnimatePresence>
    </PageLayout>
  );
}
