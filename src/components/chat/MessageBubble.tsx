import React from "react";
import { Message, User as UserType } from "../../types";
import { motion } from "motion/react";
import ReactMarkdown from "react-markdown";
import { 
  Copy, Share2, ThumbsUp, ThumbsDown, Sparkles, 
  FileIcon, FileText, FileImage, FileAudio, 
  FileVideo, FileCode, FileArchive, FileSpreadsheet, FileJson
} from "lucide-react";

const getFileIcon = (filename: string) => {
  const name = filename.toLowerCase();
  const size = "w-6 h-6";
  
  if (name.match(/\.(jpg|jpeg|png|gif|webp|svg)$/)) return <FileImage className={`${size} text-blue-500`} />;
  if (name.match(/\.(mp4|webm|mov|avi)$/)) return <FileVideo className={`${size} text-purple-500`} />;
  if (name.match(/\.(mp3|wav|ogg|m4a)$/)) return <FileAudio className={`${size} text-yellow-500`} />;
  if (name.endsWith(".pdf")) return <FileText className={`${size} text-red-500`} />;
  if (name.match(/\.(doc|docx|txt)$/)) return <FileText className={`${size} text-blue-600`} />;
  if (name.match(/\.(xls|xlsx|csv)$/)) return <FileSpreadsheet className={`${size} text-green-600`} />;
  if (name.match(/\.(zip|rar|tar|gz)$/)) return <FileArchive className={`${size} text-orange-500`} />;
  if (name.endsWith(".json")) return <FileJson className={`${size} text-yellow-600`} />;
  if (name.match(/\.(js|ts|jsx|tsx|html|css|py|cpp|c|java|go|rs)$/)) return <FileCode className={`${size} text-gray-700`} />;
  
  return <FileIcon className={`${size} text-gray-500`} />;
};

export default function MessageBubble({ message, user }: { message: Message; user: UserType }) {
  const isUser = message.role === "user";
  
  // Detect attachment pattern: [Attached File: filename]
  const attachmentMatch = message.content.match(/^\[Attached File: (.*?)\]\n?([\s\S]*)/);
  const filename = attachmentMatch ? attachmentMatch[1] : null;
  const actualContent = attachmentMatch ? attachmentMatch[2] : message.content;

  // For combined results, we parse the JSON
  let combinedResults: any = null;
  if (message.aiModel === "combined") {
    try {
      combinedResults = JSON.parse(actualContent);
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-6 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div className="flex-shrink-0 pt-2">
        {isUser ? (
          user.photoURL ? (
            <img src={user.photoURL} alt={user.name} className="w-10 h-10 rounded-full border border-gray-100" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold">
              {user.name[0]}
            </div>
          )
        ) : (
          <div className="w-10 h-10 rounded-full bg-neo-mint/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-neo-mint" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className={`flex flex-col gap-2 max-w-[80%] ${isUser ? "items-end" : "items-start"}`}>
        <div className="flex items-center gap-3">
          <span className="text-[10px] uppercase font-black text-gray-400 tracking-widest italic">
            {isUser ? user.name : (message.aiModel === "combined" ? "Combined Neural Feed" : message.aiModel)}
          </span>
          {!isUser && (
             <span className="text-[10px] text-gray-300 font-medium">
               {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
             </span>
          )}
        </div>

        {filename && (
          <div className={`
            flex items-center gap-4 p-4 rounded-2xl border mb-2 w-full max-w-sm
            ${isUser ? "bg-white/20 border-white/20 text-white" : "bg-gray-50 border-gray-100 text-gray-800"}
          `}>
            <div className={`p-3 rounded-xl ${isUser ? "bg-white/20" : "bg-white border border-gray-200 shadow-sm"}`}>
              {getFileIcon(filename)}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-xs font-black uppercase tracking-widest opacity-60 mb-0.5`}>Attachment</p>
              <p className="text-sm font-bold truncate">{filename}</p>
            </div>
          </div>
        )}

        {combinedResults ? (
          <div className="flex flex-col gap-4 w-full">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
              {Object.entries(combinedResults).map(([model, content]: [string, any]) => (
                <div key={model} className="flex flex-col h-full p-5 bg-gray-50 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 mb-4">
                    <div className={`w-2 h-2 rounded-full ${
                      model === 'gemini' ? 'bg-blue-500' : 
                      model === 'gpt4o' ? 'bg-emerald-500' : 'bg-orange-500'
                    }`} />
                    <div className="text-[10px] uppercase font-black text-gray-400 tracking-widest italic">{model}</div>
                  </div>
                  <div className="prose prose-sm prose-slate max-w-none prose-p:leading-relaxed prose-pre:bg-gray-900 prose-pre:text-gray-100 flex-1">
                    <ReactMarkdown>{content}</ReactMarkdown>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-[10px] text-gray-300 font-black italic uppercase tracking-widest px-2">
              Deep Neural Comparison • Powered by NEO AI
            </div>
          </div>
        ) : (
          <div 
            className={`
              p-6 rounded-3xl text-sm leading-relaxed shadow-sm
              ${isUser 
                ? "bg-neo-mint text-white rounded-tr-none font-medium" 
                : "bg-white border border-gray-100 text-gray-800 rounded-tl-none"}
            `}
          >
            <div className={`prose prose-sm max-w-none ${isUser ? "prose-invert" : "prose-slate"}`}>
              <ReactMarkdown>{actualContent}</ReactMarkdown>
            </div>
          </div>
        )}

        {/* Actions */}
        {!isUser && (
          <div className="flex items-center gap-4 mt-2 px-2">
            <button className="text-gray-300 hover:text-neo-mint transition-colors active:scale-90">
              <ThumbsUp className="w-4 h-4" />
            </button>
            <button className="text-gray-300 hover:text-red-400 transition-colors active:scale-90">
              <ThumbsDown className="w-4 h-4" />
            </button>
            <button className="text-gray-300 hover:text-gray-600 transition-colors active:scale-90" onClick={() => navigator.clipboard.writeText(message.content)}>
              <Copy className="w-4 h-4" />
            </button>
            <button className="text-gray-300 hover:text-blue-400 transition-colors active:scale-90">
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
