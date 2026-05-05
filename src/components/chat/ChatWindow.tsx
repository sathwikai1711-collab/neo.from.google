import React, { useState, useRef, useEffect } from "react";
import { User, Message, AIModel, ChatSession } from "../../types";
import MessageBubble from "./MessageBubble";
import { 
  Send, Sparkles, Paperclip, Mic, ChevronLeft, X, 
  File as FileIcon, FileText, FileImage, FileAudio, 
  FileVideo, FileCode, FileArchive, FileSpreadsheet, FileJson,
  Volume2, VolumeX, MicOff
} from "lucide-react";
import { fetchAIResponse, generateImage, generateSpeech } from "../../services/aiService";
import { saveMessage, fetchSessionMessages, createChatSession } from "../../services/chatService";
import { motion, AnimatePresence } from "motion/react";

export default function ChatWindow({ user, activeSessionId, onNewSession }: { user: User, activeSessionId?: string, onNewSession: (sid: string) => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [selectedModel, setSelectedModel] = useState<AIModel>("gemini");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isTtsEnabled, setIsTtsEnabled] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const inputRef = useRef(input);

  useEffect(() => {
    inputRef.current = input;
  }, [input]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      synthRef.current = window.speechSynthesis;
      // @ts-ignore
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        
        let localBaseInput = "";
        
        recognitionRef.current.onstart = () => {
          localBaseInput = inputRef.current ? inputRef.current + " " : "";
        };

        recognitionRef.current.onresult = (event: any) => {
          let interimTranscript = '';
          
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              localBaseInput += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }
          setInput(localBaseInput + interimTranscript);
        };
        
        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          setIsRecording(false);
        };
        
        recognitionRef.current.onend = () => {
          setIsRecording(false);
        };
      }
    }
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.start();
        setIsRecording(true);
      } else {
        alert("Speech recognition is not supported in this browser.");
      }
    }
  };

  const speakText = async (text: string) => {
    if (!isTtsEnabled) return;
    try {
      const base64Audio = await generateSpeech(text);
      if (!base64Audio) return;
      
      const binaryString = atob(base64Audio);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      const int16Array = new Int16Array(bytes.buffer);
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const sampleRate = 24000;
      const audioBuffer = audioCtx.createBuffer(1, int16Array.length, sampleRate);
      const channelData = audioBuffer.getChannelData(0);
      
      for (let i = 0; i < int16Array.length; i++) {
        channelData[i] = int16Array[i] / 32768.0;
      }
      
      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioCtx.destination);
      source.start();
    } catch (err) {
      console.error("TTS playback error:", err);
      // Fallback to browser TTS if Gemini fails
      if (synthRef.current) {
        synthRef.current.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        synthRef.current.speak(utterance);
      }
    }
  };

  const getFileIcon = (file: File, large = false) => {
    const type = file.type;
    const name = file.name.toLowerCase();
    const size = large ? "w-10 h-10" : "w-5 h-5";

    if (type.startsWith("image/")) return <FileImage className={`${size} text-blue-500`} />;
    if (type.startsWith("video/")) return <FileVideo className={`${size} text-purple-500`} />;
    if (type.startsWith("audio/")) return <FileAudio className={`${size} text-yellow-500`} />;
    if (type === "application/pdf" || name.endsWith(".pdf")) return <FileText className={`${size} text-red-500`} />;
    if (name.endsWith(".doc") || name.endsWith(".docx") || name.endsWith(".txt")) return <FileText className={`${size} text-blue-600`} />;
    if (name.endsWith(".xls") || name.endsWith(".xlsx") || name.endsWith(".csv")) return <FileSpreadsheet className={`${size} text-green-600`} />;
    if (name.endsWith(".zip") || name.endsWith(".rar") || name.endsWith(".tar") || name.endsWith(".gz")) return <FileArchive className={`${size} text-orange-500`} />;
    if (name.endsWith(".json")) return <FileJson className={`${size} text-yellow-600`} />;
    if (name.match(/\.(js|ts|jsx|tsx|html|css|py|cpp|c|java|go|rs)$/)) return <FileCode className={`${size} text-gray-700`} />;
    
    return <FileIcon className={`${size} text-gray-500`} />;
  };

  const models: { id: AIModel; label: string; color: string }[] = [
    { id: "gemini", label: "Gemini", color: "bg-blue-500" },
    { id: "gemini-lite", label: "Gemini Flash-Lite", color: "bg-teal-500" },
    { id: "gemini-thinking", label: "Gemini (Thinking)", color: "bg-indigo-500" },
    { id: "gemini-search", label: "Gemini (Search)", color: "bg-cyan-500" },
    { id: "gpt4o", label: "GPT-4o", color: "bg-emerald-500" },
    { id: "mistral", label: "Mistral", color: "bg-orange-500" },
    { id: "groq", label: "Groq", color: "bg-purple-500" },
    { id: "combined", label: "✦ Combined", color: "bg-gradient-to-r from-neo-mint to-blue-500" },
  ];

  // Sync messages from Firestore
  useEffect(() => {
    if (!activeSessionId) {
      setMessages([]);
      return;
    }

    const unsub = fetchSessionMessages(activeSessionId, (newMsgs) => {
      setMessages(newMsgs);
    });

    return () => unsub();
  }, [activeSessionId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  useEffect(() => {
    if (attachedFile) {
      if (attachedFile.type.startsWith("image/")) {
        const url = URL.createObjectURL(attachedFile);
        setFilePreviewUrl(url);
        return () => URL.revokeObjectURL(url);
      } else {
        setFilePreviewUrl(null);
      }
    } else {
      setFilePreviewUrl(null);
    }
  }, [attachedFile]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedFile(file);
    }
    // Clear input so selecting the same file again triggers change
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = () => {
    setAttachedFile(null);
  };

  const handleSend = async () => {
    if ((!input.trim() && !attachedFile) || isThinking) return;

    let sessionId = activeSessionId;

    // Create session if none exists
    if (!sessionId) {
      const title = input.slice(0, 30) + (input.length > 30 ? "..." : "") || (attachedFile ? "File Attachment" : "New Chat");
      sessionId = await createChatSession(user.uid, title);
      onNewSession(sessionId);
    }

    const currentInput = input;
    const currentAttachment = attachedFile;
    const currentPreviewUrl = filePreviewUrl;
    
    // We would handle the file upload here in the real flow
    // For now, if we had an attachment, we represent it in text.
    const messageContent = currentAttachment ? `[Attached File: ${currentAttachment.name}]\n${currentInput}` : currentInput;
    
    setInput("");
    setAttachedFile(null);
    setIsThinking(true);

    try {
      // 1. Save User Message
      await saveMessage(sessionId, user.uid, "user", messageContent);

      if (currentInput.trim().toLowerCase().startsWith("/imagine ")) {
        const imagePrompt = currentInput.trim().substring(9).trim();
        const imageUrl = await generateImage(imagePrompt);
        
        // 3. Save AI Message as image
        await saveMessage(sessionId, "neo", "assistant", `![Generated Image](${imageUrl})`, "gemini");
      } else {
        // 2. Fetch AI Response
        const history = messages.map(m => ({ role: m.role, content: m.content }));
        
        let imageDataBase64 = "";
        if (currentAttachment && currentAttachment.type.startsWith("image/")) {
          // Convert file to base64 for Gemini
          imageDataBase64 = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(currentAttachment);
          });
        }

        const response = await fetchAIResponse(selectedModel, messageContent, history, imageDataBase64);

        // 3. Save AI Message
        await saveMessage(sessionId, "neo", "assistant", response.content, response.model as AIModel);
        speakText(response.content);
      }
    } catch (error: any) {
      console.error(error);
      const errorMessage = error.response?.data?.details || error.response?.data?.error || "Deep neural link interrupted. Please check connection.";
      if (sessionId) {
        await saveMessage(sessionId, "neo", "assistant", errorMessage, "gemini");
      }
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-8 border-b border-gray-100 flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-neo-mint/10 flex items-center justify-center text-neo-mint">
            <Sparkles className="w-4 h-4" />
          </div>
          <h1 className="font-display font-black text-gray-900 tracking-tight italic">Personal AI Workspace</h1>
        </div>

        <div className="flex gap-2 p-1 bg-gray-50 rounded-xl border border-gray-100">
          {models.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelectedModel(m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedModel === m.id 
                  ? "bg-white text-gray-900 shadow-sm border border-gray-100" 
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </header>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-12 space-y-12 scroll-smooth"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto opacity-50 select-none">
            <div className="w-20 h-20 bg-gray-50 rounded-[40%] flex items-center justify-center mb-6">
              <Sparkles className="w-8 h-8 text-neo-mint" />
            </div>
            <h2 className="text-2xl font-display font-black mb-4">Hello, {user.name}</h2>
            <p className="text-gray-500 font-medium">NEO AI is ready. Choose a model above and ask anything to begin your session.</p>
          </div>
        )}

        <AnimatePresence>
          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} user={user} />
          ))}
        </AnimatePresence>

        {isThinking && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-6"
          >
            <div className="w-10 h-10 rounded-full bg-neo-mint/10 flex items-center justify-center flex-shrink-0">
               <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
               >
                 <Sparkles className="w-5 h-5 text-neo-mint" />
               </motion.div>
            </div>
            <div className="space-y-2 pt-2">
              <div className="text-[10px] uppercase font-black text-neo-mint tracking-widest italic">NEO is thinking...</div>
              <div className="flex gap-1.5">
                {[1, 2, 3].map(i => (
                  <motion.div
                    key={i}
                    animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                    className="w-1.5 h-1.5 bg-neo-mint rounded-full"
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <div className="p-8 border-t border-gray-50 bg-white">
        <div className="max-w-4xl mx-auto flex flex-col gap-3">
          <div className="relative group">
            <AnimatePresence>
              {attachedFile && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute bottom-full left-0 mb-4 w-full max-w-sm bg-white border border-gray-100 rounded-3xl p-4 shadow-2xl z-20 backdrop-blur-sm bg-white/90"
                >
                  <div className="flex items-start gap-4">
                    {filePreviewUrl ? (
                      <div className="relative group/preview">
                        <img 
                          src={filePreviewUrl} 
                          alt="Detailed Preview" 
                          className="w-24 h-24 object-cover rounded-2xl border-2 border-neo-mint shadow-lg shadow-neo-mint/10" 
                        />
                        <div className="absolute inset-0 bg-neo-mint/10 rounded-2xl opacity-0 group-hover/preview:opacity-100 transition-opacity pointer-events-none" />
                      </div>
                    ) : (
                      <div className="w-24 h-24 bg-gray-50 border border-gray-100 flex items-center justify-center rounded-2xl shadow-inner">
                        {getFileIcon(attachedFile, true)}
                      </div>
                    )}
                    
                    <div className="flex-1 min-w-0 py-1">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[10px] uppercase font-black text-neo-mint tracking-widest italic">Attachment</span>
                        <button 
                          onClick={removeAttachment}
                          className="p-1.5 bg-gray-100 hover:bg-red-50 hover:text-red-500 rounded-full text-gray-400 transition-all active:scale-95"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h3 className="text-sm font-black text-gray-900 truncate pr-4">{attachedFile.name}</h3>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="px-2 py-0.5 bg-gray-100 text-[10px] font-bold text-gray-500 rounded-md uppercase tracking-wider">
                          {attachedFile.type.split('/')[1] || attachedFile.name.split('.').pop() || 'file'}
                        </span>
                        <span className="text-[10px] font-medium text-gray-400">
                          {(attachedFile.size / 1024).toFixed(1)} KB
                        </span>
                      </div>
                      
                      {attachedFile.type.startsWith("image/") && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {[
                            { label: "Analyze", prompt: "Explain what's in this image in detail." },
                            { label: "Extract text", prompt: "Extract all text from this image." },
                            { label: "Summarize", prompt: "Summarize the content of this image." }
                          ].map(btn => (
                            <button
                              key={btn.label}
                              onClick={() => {
                                setInput(btn.prompt);
                                handleSend();
                              }}
                              className="px-2 py-1 bg-neo-mint/10 hover:bg-neo-mint/20 text-neo-mint text-[9px] font-black uppercase tracking-tighter rounded-md transition-colors"
                            >
                              {btn.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={`Message ${selectedModel === "combined" ? "Combined AIs" : selectedModel}...`}
              className="w-full px-6 py-5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-neo-mint/10 focus:bg-white focus:border-neo-mint outline-none transition-all resize-none shadow-sm h-16 max-h-48 overflow-hidden"
              style={{ height: "auto" }}
              onInput={(e: any) => {
                e.target.style.height = "auto";
                e.target.style.height = e.target.scrollHeight + "px";
              }}
            />
            <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
              <button 
                onClick={() => setIsTtsEnabled(!isTtsEnabled)}
                className={`p-2 transition-colors ${isTtsEnabled ? 'text-blue-500' : 'text-gray-400 hover:text-gray-600'}`}
                title={isTtsEnabled ? "Text-to-Speech On" : "Text-to-Speech Off"}
              >
                {isTtsEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>
              <button 
                onClick={toggleRecording}
                className={`p-2 transition-colors relative ${isRecording ? 'text-red-500' : 'text-gray-400 hover:text-gray-600'}`}
                title={isRecording ? "Stop Recording" : "Start Recording"}
              >
                {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                {isRecording && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 animate-ping" />
                )}
              </button>
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileSelect}
                className="hidden"
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <Paperclip className="w-5 h-5" />
              </button>
              <button 
                onClick={handleSend}
                disabled={(!input.trim() && !attachedFile) || isThinking}
                className="p-2 bg-neo-mint text-white rounded-xl shadow-lg shadow-neo-mint/20 hover:bg-neo-mint-dark disabled:opacity-50 disabled:shadow-none transition-all active:scale-90"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between px-2">
            <p className="text-[10px] text-gray-400 font-medium">NEO AI can make mistakes. Type <code className="bg-gray-100 px-1 py-0.5 rounded text-gray-500">/imagine</code> to generate an image.</p>
            <div className="text-[10px] text-gray-300 font-black italic uppercase">Powering {selectedModel}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
