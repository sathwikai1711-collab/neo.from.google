import React, { useState } from "react";
import { ShieldAlert, Users, MessageSquare, Ban, Trash2, BarChart3, Bell, Eye, Search } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Admin() {
  const [isAuth, setIsAuth] = useState(false);
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState<"users" | "stats" | "logs" | "status">("status");
  const [apiStatus, setApiStatus] = useState<any>(null);

  React.useEffect(() => {
    if (isAuth) {
      fetch("/api/admin/status")
        .then(res => res.json())
        .then(data => setApiStatus(data))
        .catch(err => console.error(err));
    }
  }, [isAuth]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "Vaishuu@#123") {
      setIsAuth(true);
    } else {
      alert("Invalid Access Key");
    }
  };

  if (!isAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white p-12 rounded-[40px] shadow-2xl border border-gray-100 text-center"
        >
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-8">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-display font-black mb-2 italic">Owner Override</h1>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mb-12">Authorized Personnel Only</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="password" 
              placeholder="Enter Access Key"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="neo-input text-center"
              autoFocus
            />
            <button type="submit" className="w-full neo-button bg-gray-900 hover:bg-black">
              Unlock Neural Core
            </button>
          </form>
          <p className="mt-8 text-[10px] text-gray-300 font-black uppercase tracking-[0.2em]">Restricted Access Area</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-100 flex items-center justify-between px-12 py-6">
        <div className="flex items-center gap-4">
           <div className="w-10 h-10 bg-gray-900 text-neo-mint rounded-xl flex items-center justify-center shadow-xl">
             <ShieldAlert className="w-6 h-6" />
           </div>
           <div>
             <h1 className="text-2xl font-display font-black italic tracking-tighter">Owner Dashboard</h1>
             <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Sathwik's Neural Monitor v2.0</p>
           </div>
        </div>

        <div className="flex gap-4">
           <div className="flex items-center gap-2 px-6 py-2 bg-red-50 text-red-500 rounded-xl text-xs font-bold border border-red-100 animate-pulse">
              <Bell className="w-4 h-4" />
              2 Crisis Alerts Detected
           </div>
           <button onClick={() => window.location.href = "/"} className="px-6 py-2 bg-gray-100 text-gray-500 font-bold rounded-xl text-xs hover:bg-gray-200 transition-all">
             Exit Core
           </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-72 bg-white border-r border-gray-100 p-8 flex flex-col gap-2">
           <button 
             onClick={() => setActiveTab("status")}
             className={`flex items-center gap-3 px-6 py-4 rounded-2xl text-sm font-bold transition-all ${activeTab === "status" ? "bg-gray-100 text-gray-900 shadow-sm" : "text-gray-400 hover:bg-gray-50"}`}
           >
             <ShieldAlert className="w-5 h-5" />
             Neural Core Status
           </button>
           <button 
             onClick={() => setActiveTab("users")}
             className={`flex items-center gap-3 px-6 py-4 rounded-2xl text-sm font-bold transition-all ${activeTab === "users" ? "bg-gray-100 text-gray-900 shadow-sm" : "text-gray-400 hover:bg-gray-50"}`}
           >
             <Users className="w-5 h-5" />
             User Directory
           </button>
           <button 
             onClick={() => setActiveTab("stats")}
             className={`flex items-center gap-3 px-6 py-4 rounded-2xl text-sm font-bold transition-all ${activeTab === "stats" ? "bg-gray-100 text-gray-900 shadow-sm" : "text-gray-400 hover:bg-gray-50"}`}
           >
             <BarChart3 className="w-5 h-5" />
             Neural Metrics
           </button>
           <button 
             onClick={() => setActiveTab("logs")}
             className={`flex items-center gap-3 px-6 py-4 rounded-2xl text-sm font-bold transition-all ${activeTab === "logs" ? "bg-gray-100 text-gray-900 shadow-sm" : "text-gray-400 hover:bg-gray-50"}`}
           >
             <Eye className="w-5 h-5" />
             Global Feed Logs
           </button>
        </aside>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-12">
            <div className="max-w-6xl mx-auto">
               <div className="flex items-center justify-between mb-12">
                  <h2 className="text-4xl font-display font-black italic tracking-tighter">System Overseer</h2>
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input type="text" placeholder="Search neural IDs..." className="pl-12 pr-6 py-3 bg-white border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-gray-100 transition-all text-sm font-medium w-80" />
                  </div>
               </div>

               {activeTab === "status" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {apiStatus && Object.entries(apiStatus).map(([key, value]) => (
                      <div key={key} className="neo-card p-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${value ? "bg-neo-mint/20 text-neo-mint" : "bg-red-50 text-red-500"}`}>
                            {value ? "✓" : "!"}
                          </div>
                          <div>
                            <div className="text-sm font-black text-gray-900 uppercase tracking-widest">{key}</div>
                            <div className={`text-xs font-bold ${value ? "text-neo-mint" : "text-red-400"}`}>
                              {value ? "ACTIVE & DETECTED" : "MISSING FROM ENVIRONMENT"}
                            </div>
                          </div>
                        </div>
                        {!value && (
                           <div className="text-[10px] text-gray-400 font-bold italic">Check AI Studio Secrets</div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

               {activeTab === "users" && (
                 <div className="grid grid-cols-1 gap-4">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} className="neo-card p-6 flex items-center justify-between">
                         <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center font-black text-gray-300">U</div>
                            <div>
                               <div className="text-sm font-black text-gray-900">Student User #{i*124}</div>
                               <div className="text-xs text-gray-400">user{i}@example.com • Last active: 2m ago</div>
                            </div>
                         </div>
                         <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-500 rounded-lg text-[10px] font-bold uppercase tracking-widest italic">Gemini Power User</div>
                            <button className="p-2 text-gray-300 hover:text-blue-500 transition-colors"><MessageSquare className="w-5 h-5" /></button>
                            <button className="p-2 text-gray-300 hover:text-red-500 transition-colors"><Ban className="w-5 h-5" /></button>
                            <button className="p-2 text-gray-300 hover:text-red-600 transition-colors"><Trash2 className="w-5 h-5" /></button>
                         </div>
                      </div>
                    ))}
                 </div>
               )}

               {activeTab === "stats" && (
                  <div className="grid grid-cols-3 gap-8">
                     <div className="neo-card p-8 bg-black text-white border-none shadow-2xl shadow-neo-mint/10">
                        <p className="text-[10px] text-neo-mint font-black uppercase tracking-[0.2em] mb-2">Total Packets</p>
                        <h3 className="text-5xl font-display font-black mb-4 tracking-tighter">142,891</h3>
                        <p className="text-gray-500 text-xs font-bold italic">+24% from previous epoch</p>
                     </div>
                     <div className="neo-card p-8">
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mb-2">Active Users</p>
                        <h3 className="text-5xl font-display font-black mb-4 tracking-tighter">842</h3>
                        <p className="text-gray-500 text-xs font-bold italic">Peak current epoch</p>
                     </div>
                     <div className="neo-card p-8">
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em] mb-2">AI Cost Flux</p>
                        <h3 className="text-5xl font-display font-black mb-4 tracking-tighter text-neo-mint">$12.40</h3>
                        <p className="text-gray-400 text-xs font-bold italic">Estimated burn rate</p>
                     </div>
                  </div>
               )}
            </div>
        </main>
      </div>
    </div>
  );
}
