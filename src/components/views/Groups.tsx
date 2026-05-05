import React, { useState, useEffect, useRef } from "react";
import { User, Group, GroupMessage } from "../../types";
import { Users, Plus, Hash, Copy, Send, ShieldCheck, Tag, User as UserIcon, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { fetchGroups, createGroup, sendGroupMessage, fetchGroupMessages } from "../../services/socialService";

export default function Groups({ user }: { user: User }) {
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const [input, setInput] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = fetchGroups((fetchedGroups) => {
      setGroups(fetchedGroups);
      
      // Auto-join from URL parameter if present
      const searchParams = new URLSearchParams(window.location.search);
      const joinId = searchParams.get("join");
      if (joinId) {
        const groupToJoin = fetchedGroups.find(g => g.id === joinId);
        if (groupToJoin && !selectedGroup) {
          setSelectedGroup(groupToJoin);
          // Clean up the URL
          searchParams.delete("join");
          const newUrl = window.location.pathname + (searchParams.toString() ? `?${searchParams.toString()}` : "");
          window.history.replaceState({}, "", newUrl);
        }
      }
    });
    return () => unsub();
  }, [selectedGroup]);

  useEffect(() => {
    if (!selectedGroup) {
      setMessages([]);
      return;
    }
    const unsub = fetchGroupMessages(selectedGroup.id!, setMessages);
    return () => unsub();
  }, [selectedGroup]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) return;
    await createGroup(user.uid, newGroupName);
    setNewGroupName("");
    setShowCreate(false);
  };

  const handleSend = async () => {
    if (!input.trim() || !selectedGroup) return;
    await sendGroupMessage(selectedGroup.id!, user.uid, user.name, input);
    setInput("");
  };

  const handleCopyLink = () => {
    if (!selectedGroup?.id) return;
    const inviteUrl = `${window.location.origin}/dashboard/groups?join=${selectedGroup.id}`;
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex h-full bg-white overflow-hidden">
      {/* Group List Sidebar */}
      <div className="w-80 border-r border-gray-100 flex flex-col bg-gray-50/50">
        <header className="p-6 border-b border-gray-100 bg-white flex items-center justify-between">
          <h2 className="text-xl font-display font-black italic">Group Space</h2>
          <button 
            onClick={() => setShowCreate(true)}
            className="p-2 bg-neo-mint/10 text-neo-mint rounded-lg hover:bg-neo-mint hover:text-white transition-all shadow-sm"
          >
            <Plus className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {groups.map(g => (
            <button
              key={g.id}
              onClick={() => setSelectedGroup(g)}
              className={`
                w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left group
                ${selectedGroup?.id === g.id ? "bg-white shadow-xl border border-gray-100" : "hover:bg-gray-100/50"}
              `}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-white shadow-sm transition-all ${selectedGroup?.id === g.id ? "bg-neo-mint scale-105" : "bg-gray-300"}`}>
                {g.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`text-sm font-bold truncate ${selectedGroup?.id === g.id ? "text-neo-mint" : "text-gray-900"}`}>{g.name}</div>
                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {g.memberCount || 1} Members
                </div>
              </div>
              {selectedGroup?.id === g.id && (
                <div className="w-1.5 h-1.5 bg-neo-mint rounded-full shadow-sm animate-pulse" />
              )}
            </button>
          ))}

          {groups.length === 0 && (
            <div className="py-20 text-center px-4">
              <Users className="w-12 h-12 text-gray-200 mx-auto mb-4" />
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-relaxed italic">No neural hubs found.<br/>Build your first space.</p>
            </div>
          )}
        </div>
      </div>

      {/* Group Content */}
      <div className="flex-1 flex flex-col items-center justify-center relative p-6 md:p-12">
        <AnimatePresence mode="wait">
          {selectedGroup ? (
            <motion.div 
              key={selectedGroup.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full h-full flex flex-col"
            >
              <header className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="text-4xl font-display font-black tracking-tighter italic">{selectedGroup.name}</h1>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-1 text-[11px] text-gray-400 font-bold uppercase tracking-widest italic">
                      <ShieldCheck className="w-3.5 h-3.5 text-neo-mint" />
                      NEO is watching
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-400 italic">
                    <Hash className="w-3.5 h-3.5" />
                    Invite: {selectedGroup.id?.slice(0, 10)}
                    <button 
                      onClick={handleCopyLink}
                      className="ml-2 hover:text-neo-mint transition-colors"
                      title="Copy Invite Link"
                    >
                      {copied ? <Check className="w-3 h-3 text-neo-mint" /> : <Copy className="w-3 h-3" />}
                    </button>
                    {copied && <span className="text-neo-mint ml-1 text-[9px]">Copied!</span>}
                  </div>
                </div>
              </header>

              {/* Messages Area */}
              <div className="flex-1 bg-gray-50/50 rounded-[40px] border border-gray-100 flex flex-col overflow-hidden shadow-inner">
                <div 
                  ref={scrollRef}
                  className="flex-1 overflow-y-auto p-6 space-y-6"
                >
                  {messages.map((msg, i) => (
                    <motion.div 
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex gap-4 ${msg.userId === user.uid ? "flex-row-reverse" : ""}`}
                    >
                      <div className="w-8 h-8 rounded-xl bg-white border border-gray-100 flex items-center justify-center flex-shrink-0 text-[10px] font-black italic shadow-sm overflow-hidden">
                         {msg.userName[0]}
                      </div>
                      <div className={`max-w-[70%] ${msg.userId === user.uid ? "items-end" : "items-start"} flex flex-col`}>
                        <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 italic px-2">
                          {msg.userName}
                        </div>
                        <div className={`px-5 py-3 rounded-[24px] text-sm font-medium shadow-sm ${
                          msg.userId === user.uid 
                            ? "bg-neo-mint text-white rounded-tr-none" 
                            : "bg-white text-gray-700 border border-gray-100 rounded-tl-none"
                        }`}>
                          {msg.content}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  
                  {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-30 select-none">
                      <Tag className="w-12 h-12 text-gray-300 mb-4" />
                      <h3 className="text-xl font-display font-black italic">Start the conversation</h3>
                      <p className="text-[10px] font-black uppercase tracking-widest">Tag @neo for AI insights</p>
                    </div>
                  )}
                </div>

                {/* Input Area */}
                <div className="p-6 bg-white border-t border-gray-50 flex gap-3">
                  <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Message the hub..."
                    className="flex-1 px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-neo-mint/10 focus:border-neo-mint transition-all font-medium text-sm italic"
                  />
                  <button 
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="w-14 h-14 bg-neo-mint text-white rounded-2xl flex items-center justify-center shadow-lg shadow-neo-mint/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                  >
                    <Send className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="text-center opacity-20 select-none">
              <Users className="w-32 h-32 mx-auto mb-6 text-gray-900 animate-pulse" />
              <h2 className="text-3xl font-display font-black italic">Neural Hub Selection Required</h2>
              <p className="text-gray-400 font-bold uppercase tracking-widest text-xs mt-2 italic flex items-center justify-center gap-2">
                <span className="w-1 h-1 bg-gray-400 rounded-full" />
                Connection pending
                <span className="w-1 h-1 bg-gray-400 rounded-full" />
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Create Group Modal */}
      <AnimatePresence>
        {showCreate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreate(false)}
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[40px] p-10 shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-12 -mr-12 -mt-12 bg-neo-mint/5 rounded-full" />
              
              <h3 className="text-3xl font-display font-black italic mb-2 tracking-tight">Create Hub</h3>
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest italic mb-8">Establish a new neural workspace</p>
              
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] mb-2 block px-2 italic">Hub Name</label>
                  <input 
                    autoFocus
                    type="text" 
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="Enter hub title..."
                    className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:border-neo-mint transition-all italic font-medium"
                  />
                </div>
                
                <div className="flex gap-4 pt-4">
                  <button 
                    onClick={() => setShowCreate(false)}
                    className="flex-1 py-4 bg-gray-100 text-gray-500 font-bold rounded-2xl hover:bg-gray-200 transition-all text-sm uppercase tracking-widest"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleCreateGroup}
                    disabled={!newGroupName.trim()}
                    className="flex-1 py-4 bg-neo-mint text-white font-black rounded-2xl shadow-xl shadow-neo-mint/20 hover:scale-105 active:scale-95 transition-all text-sm uppercase tracking-widest disabled:opacity-50"
                  >
                    Initialize
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
