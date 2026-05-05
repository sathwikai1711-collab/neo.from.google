import React, { useState, useEffect, useRef } from "react";
import { User } from "../../types";
import { Mic, MicOff, Sparkles, Volume2, VolumeX } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { fetchAIResponse, generateSpeech } from "../../services/aiService";

export default function Voice({ user }: { user: User }) {
  const [isListening, setIsListening] = useState(false);
  const [status, setStatus] = useState("Tap to speak to NEO");
  const [transcript, setTranscript] = useState("");
  const [isTtsOn, setIsTtsOn] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = async (event: any) => {
        const text = event.results[0][0].transcript;
        setIsListening(false);
        setIsProcessing(true);
        setStatus("NEO is thinking...");
        setTranscript(`You: ${text}`);

        try {
          // Keep it simple without history for voice mode, just prompt and response
          const response = await fetchAIResponse("gemini", text, []);
          setTranscript(response.content);
          setStatus("Replied via Voice");
          
          if (isTtsOn) {
            await playSpeech(response.content);
          }
        } catch (err: any) {
          console.error(err);
          setTranscript("Deep neural link interrupted. Please check connection.");
          setStatus("Error");
        } finally {
          setIsProcessing(false);
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
        setIsProcessing(false);
        setStatus("Tap to speak to NEO");
      };

      recognition.onend = () => {
        if (isListening) {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []); // Only run once
  
  // Create an effect that triggers whenever isTtsOn changes to update the onresult closure 
  // It's better to use refs or just recreate the logic to ensure we always have the fresh isTtsOn state
  useEffect(() => {
    if (recognitionRef.current) {
        // Redefine onresult to capture current isTtsOn state
        recognitionRef.current.onresult = async (event: any) => {
          const text = event.results[0][0].transcript;
          setIsListening(false);
          setIsProcessing(true);
          setStatus("NEO is thinking...");
          setTranscript(`You: "${text}"`);
  
          try {
            const response = await fetchAIResponse("gemini", text, []);
            setTranscript(`NEO: "${response.content}"`);
            setStatus("Replied via Voice");
            
            if (isTtsOn) {
              await playSpeech(response.content);
            }
          } catch (err: any) {
            console.error(err);
            setTranscript("Deep neural link interrupted. Please check connection.");
            setStatus("Error");
          } finally {
            setIsProcessing(false);
          }
        };
    }
  }, [isTtsOn]);

  const playSpeech = async (text: string) => {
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
      // Fallback
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  const toggleListening = () => {
    if (isListening || isProcessing) {
      recognitionRef.current?.stop();
      setIsListening(false);
      if (!isProcessing) setStatus("Tap to speak to NEO");
    } else {
      if (recognitionRef.current) {
        try {
            recognitionRef.current.start();
            setIsListening(true);
            setTranscript("");
            setStatus("NEO is listening...");
        } catch(e) {
            console.error(e);
            setStatus("Could not start microphone");
        }
      } else {
        alert("Speech recognition is not supported in this browser.");
      }
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center bg-white p-12 text-center">
      <div className="max-w-md w-full">
         <motion.div
           animate={(isListening || isProcessing) ? { scale: [1, 1.05, 1], opacity: [1, 0.8, 1] } : {}}
           transition={{ duration: 0.5, repeat: Infinity }}
           className="w-32 h-32 bg-neo-mint/10 rounded-[40%] flex items-center justify-center mx-auto mb-12 shadow-2xl shadow-neo-mint/5 relative"
         >
            <Sparkles className="w-12 h-12 text-neo-mint" />
            {isListening && (
               <motion.div 
                 initial={{ scale: 1 }}
                 animate={{ scale: 2, opacity: 0 }}
                 transition={{ duration: 1.5, repeat: Infinity }}
                 className="absolute inset-0 border-4 border-neo-mint rounded-[40%]" 
               />
            )}
         </motion.div>

         <h1 className="text-4xl font-display font-black tracking-tight mb-4 italic">{status}</h1>
         <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mb-12">Neural Voice Core v2.0</p>

         {/* Waveform */}
         <div className="h-32 flex items-center justify-center gap-1.5 mb-16 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                animate={(isListening || isProcessing) ? { 
                  height: [20, Math.random() * 80 + 20, 20] 
                } : { 
                  height: 10 
                }}
                transition={{ 
                  duration: 0.3, 
                  repeat: Infinity, 
                  delay: i * 0.05 
                }}
                className={`w-1.5 rounded-full ${(isListening || isProcessing) ? "bg-neo-mint" : "bg-gray-100"}`}
              />
            ))}
         </div>

         <div className="flex flex-col items-center gap-8">
            <button
               onClick={toggleListening}
               className={`
                 w-24 h-24 flex items-center justify-center rounded-3xl transition-all shadow-xl disabled:opacity-50
                 ${isListening 
                   ? "bg-red-500 text-white shadow-red-500/20 scale-110" 
                   : "bg-neo-mint text-white shadow-neo-mint/20 hover:scale-105 active:scale-95"}
               `}
               disabled={isProcessing}
            >
               {isListening ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
            </button>

            <div className="flex items-center gap-6">
               <button 
                  onClick={() => setIsTtsOn(!isTtsOn)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${isTtsOn ? "bg-neo-mint/10 border-neo-mint/20 text-neo-mint" : "bg-gray-50 border-gray-100 text-gray-400"}`}
               >
                  {isTtsOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  Text-to-Speech {isTtsOn ? "On" : "Off"}
               </button>
               
               <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-xs font-bold text-gray-400">
                  <span className="w-2 h-2 bg-neo-mint rounded-full" />
                  Auto-Detect Language
               </div>
            </div>
         </div>

         <AnimatePresence>
            {transcript && (
               <motion.div
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 className="mt-16 p-8 bg-gray-50 rounded-3xl border border-gray-100 text-sm font-medium text-gray-600 italic leading-relaxed whitespace-pre-wrap break-words"
               >
                  {transcript}
               </motion.div>
            )}
         </AnimatePresence>
      </div>
    </div>
  );
}
