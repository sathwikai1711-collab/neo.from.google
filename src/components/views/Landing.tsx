import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { auth } from "../../lib/firebase";
import { GoogleAuthProvider, signInWithPopup, signInAnonymously } from "firebase/auth";
import { Bot, MessageSquare, Mic, Users, Newspaper, Sparkles, ShieldAlert } from "lucide-react";

export default function Landing() {
  const [authError, setAuthError] = useState<string | null>(null);

  const loginGoogle = async () => {
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (e: any) {
      console.error("Google Auth Error detailed info:", e);
      if (e.code === "auth/popup-blocked") {
        setAuthError("Auth popup was blocked by your browser. Please look for an icon in the address bar to allow popups and try again.");
      } else if (e.code === "auth/operation-not-allowed") {
        setAuthError("Google Sign-in is not enabled in Firebase Console. Go to Build > Authentication > Sign-in method and enable Google.");
      } else if (e.message?.includes("identitytoolkit")) {
        setAuthError("Identity Toolkit API is likely disabled. Visit Google Cloud Console to enable it for this project.");
      } else {
        setAuthError(`Authentication failed: ${e.message || "Please check your network."}`);
      }
    }
  };

  const loginGuest = async () => {
    setAuthError(null);
    try {
      await signInAnonymously(auth);
    } catch (e: any) {
      console.error("Guest Auth Error details:", e);
      if (e.code === "auth/operation-not-allowed" || e.code === "auth/admin-restricted-operation") {
        setAuthError("Anonymous login is disabled. Please enable 'Anonymous' in your Firebase Console > Build > Authentication > Sign-in method.");
      } else if (e.code === "auth/internal-error" || e.message?.includes("identitytoolkit")) {
        setAuthError("Auth API not enabled. Go to Google Cloud Console and enable the 'Identity Toolkit API' for project neos-cf4f1.");
      } else {
        setAuthError(`Guest login failed: ${e.message || "Unknown error."}`);
      }
    }
  };

  const features = [
    { icon: <Bot className="w-6 h-6 text-neo-mint" />, title: "4 AI Brains", desc: "Gemini, GPT-4o, Mistral, and Groq — all in one place." },
    { icon: <MessageSquare className="w-6 h-6 text-neo-mint" />, title: "Smart Chat", desc: "Saved sessions, file attachments, and intelligent replies." },
    { icon: <Mic className="w-6 h-6 text-neo-mint" />, title: "Voice Mode", desc: "Animated waveform and natural speech synthesis." },
    { icon: <Users className="w-6 h-6 text-neo-mint" />, title: "Real-time Groups", desc: "Collaborate with friends and tag AI into the conversation." },
    { icon: <Newspaper className="w-6 h-6 text-neo-mint" />, title: "Daily Feed", desc: "Latest AI news and community posts at your fingertips." },
    { icon: <Sparkles className="w-6 h-6 text-neo-mint" />, title: "Combined Power", desc: "Get answers from all AIs side by side for comparison." },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Auth Error Notification */}
      <AnimatePresence>
        {authError && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4"
          >
            <div className="bg-red-50 border border-red-100 p-4 rounded-2xl shadow-xl flex items-start gap-4">
              <div className="bg-red-500 text-white p-1 rounded-lg flex-shrink-0">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="text-red-800 text-sm font-bold leading-tight mb-1">Authorization Error</p>
                <p className="text-red-600 text-xs leading-relaxed">{authError}</p>
                <button 
                  onClick={() => setAuthError(null)}
                  className="mt-2 text-red-800 text-[10px] uppercase font-black tracking-widest hover:underline"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-neo-mint/5 rounded-full blur-3xl -z-10" />
        
        <div className="max-w-7xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-neo-mint/10 text-neo-mint rounded-full text-xs font-bold tracking-wider uppercase mb-8"
          >
            <span className="w-2 h-2 bg-neo-mint rounded-full animate-pulse" />
            Meet NEO AI — version 2.0
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-8xl font-display font-black text-gray-900 leading-[0.9] mb-8"
          >
            Your calm, smart <br />
            <span className="text-neo-mint">AI companion.</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-2xl mx-auto text-lg text-gray-500 mb-12 leading-relaxed"
          >
            A clean, powerful interface for the world's best AI models. 
            Talk, chat, collaborate, and stay updated with the latest in intelligence.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button onClick={loginGoogle} className="neo-button flex items-center gap-2">
              Get Started with Google
            </button>
            <button onClick={loginGuest} className="px-8 py-3 bg-gray-100 text-gray-600 font-semibold rounded-xl hover:bg-gray-200 transition-all">
              Continue as Guest
            </button>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="neo-card p-8 group cursor-default"
              >
                <div className="w-12 h-12 bg-white border border-gray-100 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-neo-mint group-hover:text-white transition-all shadow-sm">
                  {f.icon}
                </div>
                <h3 className="text-xl font-display font-bold mb-3">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-100 text-center">
        <p className="text-gray-400 text-sm tracking-wide">
          Built with passion + AI · <span className="text-neo-mint font-bold">NEO</span> © 2025
        </p>
      </footer>
    </div>
  );
}
