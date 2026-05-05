import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDocFromServer } from "firebase/firestore";
import { auth, db } from "./lib/firebase";
import Landing from "./components/views/Landing";
import Dashboard from "./components/views/Dashboard";
import Admin from "./components/views/Admin";
import Groups from "./components/views/Groups";
import Feed from "./components/views/Feed";
import Voice from "./components/views/Voice";
import { User } from "./types";
import { AnimatePresence, motion } from "motion/react";

// Test connection strictly as required
async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error: any) {
    if (error?.message?.includes("client is offline")) {
      console.error("Please check your Firebase configuration: Client is offline.");
    }
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          name: firebaseUser.displayName || "User",
          email: firebaseUser.email || "",
          photoURL: firebaseUser.photoURL || undefined,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-16 h-16 bg-neo-mint rounded-2xl shadow-lg shadow-neo-mint/20 flex items-center justify-center"
        >
          <span className="text-white font-display font-bold text-2xl">N</span>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 text-gray-400 font-display font-medium"
        >
          NEO AI is initializing...
        </motion.div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={!user ? <Landing /> : <Navigate to="/dashboard" />} />
          <Route path="/dashboard/*" element={user ? <Dashboard user={user} /> : <Navigate to="/" />} />
          <Route path="/admin" element={user?.email === "sathwikai1711@gmail.com" ? <Admin /> : <Navigate to="/" />} />
          <Route path="*" element={<div className="flex flex-col items-center justify-center h-screen">
            <h1 className="text-6xl font-display font-black text-neo-mint mb-4">404</h1>
            <p className="text-gray-500 italic">"Don't worry, even I get confused sometimes." — NEO</p>
            <button onClick={() => window.location.href = "/"} className="neo-button mt-8">Go Home</button>
          </div>} />
        </Routes>
      </AnimatePresence>
    </BrowserRouter>
  );
}
