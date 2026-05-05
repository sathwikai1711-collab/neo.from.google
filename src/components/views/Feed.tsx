import React, { useState, useEffect } from "react";
import { User, Post } from "../../types";
import { createPost, fetchPosts, likePost } from "../../services/socialService";
import { motion, AnimatePresence } from "motion/react";
import { Heart, MessageSquare, Share2, Sparkles, User as UserIcon, Newspaper, Flag } from "lucide-react";

export default function Feed({ user }: { user: User }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState("");
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    const unsub = fetchPosts(setPosts);
    return () => unsub();
  }, []);

  const handlePost = async () => {
    if (!newPost.trim() || isPosting) return;
    setIsPosting(true);
    try {
      await createPost(user.uid, user.name, newPost, user.photoURL);
      setNewPost("");
    } catch (e) {
      console.error(e);
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50/50 p-6 md:p-12">
      <div className="max-w-3xl mx-auto space-y-12">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-neo-mint rounded-xl flex items-center justify-center text-white shadow-lg shadow-neo-mint/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-display font-black tracking-tight italic">NEO Community Feed</h2>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest italic">Live updates from the neural network</p>
            </div>
          </div>
        </div>

        {/* Create Post */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 italic">
          <div className="flex gap-4 mb-4">
            <div className="w-12 h-12 bg-neo-mint/10 rounded-2xl flex items-center justify-center text-neo-mint font-bold italic">
              {user.name[0]}
            </div>
            <textarea 
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="What's your latest AI breakthrough?"
              className="flex-1 bg-transparent border-none focus:ring-0 text-sm resize-none h-20"
            />
          </div>
          <div className="flex justify-end pt-4 border-t border-gray-50">
            <button 
              onClick={handlePost}
              disabled={!newPost.trim() || isPosting}
              className="px-6 py-2.5 bg-neo-mint text-white rounded-xl text-xs font-black uppercase tracking-widest hover:shadow-lg active:scale-95 transition-all disabled:opacity-50"
            >
              Post to Feed
            </button>
          </div>
        </div>

        <div className="space-y-8">
          <AnimatePresence>
            {posts.map((post) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`bg-white rounded-3xl p-8 shadow-sm border border-gray-100 group relative ${post.type === 'ai' ? 'border-2 border-neo-mint shadow-xl shadow-neo-mint/5' : ''}`}
              >
                {post.type === 'ai' && (
                  <div className="absolute top-0 right-8 -translate-y-1/2 bg-neo-mint text-white px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest flex items-center gap-1 shadow-lg shadow-neo-mint/20">
                    <Sparkles className="w-2.5 h-2.5" />
                    Neural Intelligence
                  </div>
                )}

                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden">
                      {post.userPhoto ? <img src={post.userPhoto} alt="" referrerPolicy="no-referrer" /> : <div className="font-black text-gray-400">{post.userName[0]}</div>}
                    </div>
                    <div>
                      <div className="text-sm font-black text-gray-900 italic tracking-tight">{post.userName}</div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                        {post.type === 'ai' ? 'Automated News' : 'Community Post'}
                      </div>
                    </div>
                  </div>
                  <button className="text-gray-200 hover:text-red-400 transition-colors">
                    <Flag className="w-4 h-4" />
                  </button>
                </div>
                
                <p className={`leading-relaxed mb-6 ${post.type === 'ai' ? 'text-gray-800 text-lg font-medium' : 'text-gray-600 text-sm'}`}>
                  {post.content}
                </p>
                
                <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                  <div className="flex items-center gap-6">
                    <button 
                      onClick={() => likePost(post.id!)}
                      className="flex items-center gap-2 text-gray-400 hover:text-red-500 transition-colors group/btn"
                    >
                      <Heart className="w-4 h-4 group-hover/btn:fill-current" />
                      <span className="text-xs font-bold">{post.likes || 0}</span>
                    </button>
                    <button className="flex items-center gap-2 text-gray-400 hover:text-gray-600 transition-colors">
                      <MessageSquare className="w-4 h-4" />
                      <span className="text-xs font-bold">Reply</span>
                    </button>
                  </div>
                  <div className="text-[10px] text-gray-300 font-black italic uppercase tracking-widest hidden sm:block">
                    Neural Post ID: {post.id?.slice(0, 8)}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {posts.length === 0 && (
            <div className="text-center py-24 bg-gray-100/50 rounded-[40px] border-2 border-dashed border-gray-200">
              <Sparkles className="w-12 h-12 text-neo-mint/20 mx-auto mb-4" />
              <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] italic leading-relaxed">
                The neural feed is synchronizeing...<br/>Be the first to share an update.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
