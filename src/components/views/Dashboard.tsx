import React, { useState, useEffect } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { User } from "../../types";
import Sidebar from "../layout/Sidebar";
import ChatWindow from "../chat/ChatWindow";
import Groups from "./Groups";
import Feed from "./Feed";
import Voice from "./Voice";
import { MessageSquare, Mic, Users, Newspaper, User as UserIcon, LogOut, Settings, AlertTriangle } from "lucide-react";
import { auth } from "../../lib/firebase";
import { signOut } from "firebase/auth";

export default function Dashboard({ user }: { user: User }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeSessionId, setActiveSessionId] = useState<string | undefined>();
  const [missingKeys, setMissingKeys] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/admin/status")
      .then(res => res.json())
      .then(data => {
        const missing = Object.entries(data)
          .filter(([key, value]) => !value && key !== "firebase") // Firebase is obviously working if we are here
          .map(([key]) => key);
        setMissingKeys(missing);
      })
      .catch(err => console.error("Status check failed:", err));
  }, []);

  const handleLogout = () => {
    signOut(auth);
    navigate("/");
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* Dynamic Sidebar */}
      <Sidebar 
        user={user} 
        onLogout={handleLogout} 
        activeSessionId={activeSessionId}
        onSelectSession={(id) => {
          setActiveSessionId(id);
          navigate("/dashboard");
        }}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {missingKeys.length > 0 && (
          <div className="bg-amber-50 border-b border-amber-100 px-6 py-3 flex items-center justify-between z-50 animate-in fade-in slide-in-from-top duration-500">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-black text-amber-900 uppercase tracking-tight">AI Neural Link Incomplete</p>
                <p className="text-xs text-amber-700 font-bold">Missing keys: {missingKeys.join(", ")}. Intelligence core may be limited.</p>
              </div>
            </div>
            <button 
              onClick={() => navigate("/dashboard/profile")} // User should go to profile or admin to see what's wrong
              className="px-4 py-1.5 bg-amber-600 text-white text-[10px] uppercase font-black rounded-lg hover:bg-amber-700 transition-all shadow-sm"
            >
              Resolve Core
            </button>
          </div>
        )}
        <Routes>
          <Route path="/" element={
            <ChatWindow 
              user={user} 
              activeSessionId={activeSessionId}
              onNewSession={(sid) => setActiveSessionId(sid)}
            />
          } />
          <Route path="/groups" element={<Groups user={user} />} />
          <Route path="/feed" element={<Feed user={user} />} />
          <Route path="/voice" element={<Voice user={user} />} />
          <Route path="/profile" element={
            <div className="p-12 max-w-2xl mx-auto w-full">
              <h1 className="text-4xl font-display font-black mb-8">Your Profile</h1>
              <div className="neo-card p-8 flex items-center gap-6 mb-8">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.name} className="w-20 h-20 rounded-full border-2 border-neo-mint" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-neo-mint flex items-center justify-center text-white text-3xl font-black">
                    {user.name[0]}
                  </div>
                )}
                <div>
                  <h2 className="text-2xl font-display font-bold">{user.name}</h2>
                  <p className="text-gray-500">{user.email}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-xs text-gray-400 uppercase font-bold mb-1">Status</p>
                  <p className="text-neo-mint font-bold italic">Online & Active</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-xs text-gray-400 uppercase font-bold mb-1">Language</p>
                  <p className="font-bold">English (India)</p>
                </div>
              </div>

              <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-red-50 text-red-600 font-bold rounded-2xl hover:bg-red-100 transition-all border border-red-100"
              >
                <LogOut className="w-5 h-5" />
                Sign Out from NEO AI
              </button>
            </div>
          } />
        </Routes>
      </main>
    </div>
  );
}
