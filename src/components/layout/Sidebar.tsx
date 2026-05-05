import React, { useState, useEffect, useMemo } from "react";
import { NavLink } from "react-router-dom";
import { MessageSquare, Mic, Users, Newspaper, User as UserIcon, LogOut, Settings, Plus, Star, Trash2 } from "lucide-react";
import { User, ChatSession } from "../../types";
import { fetchUserSessions, deleteSession, deleteAllUserSessions } from "../../services/chatService";
import { motion, AnimatePresence } from "motion/react";

export default function Sidebar({ user, onLogout, activeSessionId, onSelectSession }: { 
  user: User; 
  onLogout: () => void;
  activeSessionId?: string;
  onSelectSession: (id: string | undefined) => void;
}) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);

  useEffect(() => {
    const unsub = fetchUserSessions(user.uid, (data) => {
      setSessions(data);
    });
    return () => unsub();
  }, [user.uid]);

  const links = [
    { to: "/dashboard", icon: <MessageSquare className="w-5 h-5" />, label: "Personal Chat" },
    { to: "/dashboard/groups", icon: <Users className="w-5 h-5" />, label: "Group Space" },
    { to: "/dashboard/voice", icon: <Mic className="w-5 h-5" />, label: "Voice Mode" },
    { to: "/dashboard/feed", icon: <Newspaper className="w-5 h-5" />, label: "Community Feed" },
  ];

  const groupedSessions = useMemo(() => {
    const groups: { [key: string]: ChatSession[] } = {
      "Today": [],
      "Yesterday": [],
      "Previous 7 Days": [],
      "Older": []
    };

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const lastWeek = new Date(today);
    lastWeek.setDate(lastWeek.getDate() - 7);

    sessions.forEach(s => {
      const d = s.updatedAt;
      if (d >= today) {
        groups["Today"].push(s);
      } else if (d >= yesterday) {
        groups["Yesterday"].push(s);
      } else if (d >= lastWeek) {
        groups["Previous 7 Days"].push(s);
      } else {
        groups["Older"].push(s);
      }
    });

    return groups;
  }, [sessions]);

  return (
    <aside className="w-80 bg-neo-sidebar border-right border-gray-100 flex flex-col p-6 overflow-hidden">
      <div className="flex items-center gap-3 mb-10 px-2">
        <motion.div 
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="w-10 h-10 bg-neo-mint rounded-xl shadow-lg shadow-neo-mint/20 flex items-center justify-center"
        >
          <span className="text-white font-display font-black text-xl">N</span>
        </motion.div>
        <span className="text-2xl font-display font-black text-gray-900 tracking-tighter italic">NEO AI</span>
      </div>

      <button 
        onClick={() => onSelectSession(undefined)}
        className="flex items-center gap-3 w-full p-4 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md active:scale-95 transition-all text-sm font-bold text-gray-700 mb-8 group"
      >
        <div className="w-8 h-8 bg-neo-mint/10 text-neo-mint rounded-lg flex items-center justify-center group-hover:bg-neo-mint group-hover:text-white transition-colors">
          <Plus className="w-5 h-5" />
        </div>
        New Chat Session
      </button>

      <nav className="flex-1 flex flex-col min-h-0">
        <div className="flex-shrink-0">
          <div className="text-[10px] uppercase font-black text-gray-400 tracking-[0.2em] mb-4 px-2">Workspace</div>
          <div className="space-y-1 mb-8">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/dashboard"}
                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all
                  ${isActive && !activeSessionId
                    ? "bg-white text-neo-mint shadow-sm border border-gray-100" 
                    : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"}
                `}
              >
                {l.icon}
                {l.label}
              </NavLink>
            ))}
          </div>
        </div>

        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="flex items-center justify-between mb-4 px-2">
            <div className="text-[10px] uppercase font-black text-gray-400 tracking-[0.2em]">Recent Sessions</div>
            {sessions.length > 0 && (
              <button 
                onClick={() => {
                  if (confirm("Are you sure you want to delete all chat sessions? This cannot be undone.")) {
                    deleteAllUserSessions(user.uid);
                    if (activeSessionId) {
                      onSelectSession(undefined);
                    }
                  }
                }}
                className="text-[10px] uppercase font-black text-red-400 hover:text-red-500 transition-colors tracking-widest"
                title="Clear all sessions"
              >
                Clear
              </button>
            )}
          </div>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            <AnimatePresence>
              {Object.entries(groupedSessions).map(([groupName, groupSessions]) => (
                groupSessions.length > 0 && (
                  <div key={groupName} className="mb-4">
                    <div className="text-[10px] uppercase font-bold text-gray-400 mb-2 px-2 sticky top-0 bg-neo-sidebar tracking-wider">
                      {groupName}
                    </div>
                    <div className="space-y-1">
                      {groupSessions.map((s) => (
                        <motion.div
                          layout
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          key={s.id}
                          className="group relative"
                        >
                          <button 
                            onClick={() => onSelectSession(s.id)}
                            className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-xs font-bold transition-all text-left truncate pr-10 ${
                              activeSessionId === s.id 
                                ? "bg-neo-mint/5 text-neo-mint border border-neo-mint/20" 
                                : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 flex-shrink-0 ${activeSessionId === s.id ? "text-neo-mint" : "text-gray-300"}`} />
                            <span className="truncate">{s.title || "Untitled Chat"}</span>
                          </button>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm("Delete session?")) deleteSession(s.id!);
                            }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )
              ))}
            </AnimatePresence>
            {sessions.length === 0 && (
              <div className="px-4 py-8 text-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed">No sessions yet.<br/>Start chatting above.</p>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className="mt-auto pt-6 border-t border-gray-200 space-y-1">
        <NavLink
            to="/dashboard/profile"
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all
              ${isActive 
                ? "bg-white text-neo-mint shadow-sm border border-gray-100" 
                : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"}
            `}
          >
            <UserIcon className="w-5 h-5" />
            Profile & Settings
          </NavLink>
        <button 
          onClick={onLogout}
          className="flex items-center gap-3 w-full px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl text-sm font-bold transition-all"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
