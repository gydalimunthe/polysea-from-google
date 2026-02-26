import { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Globe, 
  Users, 
  BookOpen, 
  Sparkles, 
  MessageCircle, 
  ChevronRight,
  Menu,
  X,
  Languages,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { Message, UserPreferences } from './types';
import { geminiService } from './services/geminiService';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [preferences, setPreferences] = useState<UserPreferences>({});
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial greeting
    const greet = async () => {
      setIsTyping(true);
      try {
        const greeting = "Welcome to PolySEA! Which corner of Southeast Asia are we exploring today, and what's your big 'Why' for learning the language?";
        const initialMessage: Message = {
          role: 'model',
          content: greeting,
          timestamp: Date.now()
        };
        setMessages([initialMessage]);
      } catch (error) {
        console.error("Greeting failed", error);
      } finally {
        setIsTyping(false);
      }
    };
    greet();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      let fullResponse = '';
      const modelMsg: Message = {
        role: 'model',
        content: '',
        timestamp: Date.now()
      };
      
      setMessages(prev => [...prev, modelMsg]);

      const stream = geminiService.sendMessageStream(messages, input);
      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = {
            ...modelMsg,
            content: fullResponse
          };
          return newMessages;
        });
      }
    } catch (error) {
      console.error("Chat error", error);
      setMessages(prev => [...prev, {
        role: 'model',
        content: "I'm sorry, I encountered an error. Please try again.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-screen bg-poly-cream overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            className="w-72 bg-white border-r border-poly-olive/10 flex flex-col z-20"
          >
            <div className="p-6 border-b border-poly-olive/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-poly-olive rounded-lg flex items-center justify-center text-white">
                  <Globe size={20} />
                </div>
                <h1 className="text-2xl font-serif font-semibold text-poly-olive tracking-tight">PolySEA</h1>
              </div>
              <button 
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden text-poly-olive/60 hover:text-poly-olive"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-poly-olive/40 mb-3 px-2">Learning Journey</h3>
                <nav className="space-y-1">
                  <SidebarItem icon={<MessageCircle size={18} />} label="AI Tutor" active />
                  <SidebarItem icon={<BookOpen size={18} />} label="My Lessons" />
                  <SidebarItem icon={<Languages size={18} />} label="Vocabulary" />
                </nav>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-poly-olive/40 mb-3 px-2">Community</h3>
                <nav className="space-y-1">
                  <SidebarItem icon={<Users size={18} />} label="Find a Teacher" />
                  <SidebarItem icon={<Globe size={18} />} label="Cultural Hub" />
                </nav>
              </div>

              {/* Live Teacher CTA */}
              <div className="mt-auto p-4 bg-poly-olive/5 rounded-2xl border border-poly-olive/10">
                <div className="flex items-center gap-2 mb-2 text-poly-olive">
                  <Sparkles size={16} />
                  <span className="text-xs font-semibold uppercase tracking-wide">Human-Centered</span>
                </div>
                <p className="text-sm text-poly-olive/80 mb-3 font-serif italic">
                  "Ready for a deep dive? Connect with a native speaker for real-world practice."
                </p>
                <button className="w-full py-2 bg-poly-olive text-white rounded-xl text-sm font-medium hover:bg-poly-olive/90 transition-colors flex items-center justify-center gap-2">
                  Book a Live Session
                  <ChevronRight size={14} />
                </button>
                <p className="text-[10px] text-center mt-2 text-poly-olive/40">
                  Teachers earn 20% more on PolySEA.
                </p>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-poly-olive/10 flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4">
            {!sidebarOpen && (
              <button 
                onClick={() => setSidebarOpen(true)}
                className="p-2 hover:bg-poly-olive/5 rounded-lg text-poly-olive transition-colors"
              >
                <Menu size={20} />
              </button>
            )}
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-medium text-poly-olive/80">AI Tutor Online</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-poly-olive/5 rounded-lg text-poly-olive/60 transition-colors">
              <Info size={20} />
            </button>
            <div className="w-8 h-8 rounded-full bg-poly-clay/20 flex items-center justify-center text-poly-clay font-bold text-xs border border-poly-clay/30">
              RN
            </div>
          </div>
        </header>

        {/* Chat Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar"
        >
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center ${
                    msg.role === 'user' ? 'bg-poly-clay text-white' : 'bg-poly-olive text-white'
                  }`}>
                    {msg.role === 'user' ? <Users size={16} /> : <Globe size={16} />}
                  </div>
                  <div className={`p-4 rounded-2xl shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-poly-olive text-white rounded-tr-none' 
                      : 'bg-white border border-poly-olive/5 rounded-tl-none'
                  }`}>
                    <div className="markdown-body">
                      <Markdown>{msg.content}</Markdown>
                    </div>
                    <div className={`text-[10px] mt-2 opacity-40 ${msg.role === 'user' ? 'text-right' : ''}`}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-poly-olive text-white flex items-center justify-center">
                    <Globe size={16} />
                  </div>
                  <div className="bg-white border border-poly-olive/5 p-4 rounded-2xl rounded-tl-none flex items-center gap-1">
                    <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-poly-olive/40 rounded-full" />
                    <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-poly-olive/40 rounded-full" />
                    <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-poly-olive/40 rounded-full" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="p-6 bg-poly-cream border-t border-poly-olive/10">
          <div className="max-w-3xl mx-auto relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Type your message..."
              className="w-full bg-white border border-poly-olive/10 rounded-2xl px-4 py-4 pr-14 focus:outline-none focus:ring-2 focus:ring-poly-olive/20 resize-none shadow-sm min-h-[60px] max-h-[200px]"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className={`absolute right-3 bottom-3 p-2 rounded-xl transition-all ${
                input.trim() && !isTyping 
                  ? 'bg-poly-olive text-white hover:bg-poly-olive/90' 
                  : 'bg-poly-olive/10 text-poly-olive/30 cursor-not-allowed'
              }`}
            >
              <Send size={20} />
            </button>
          </div>
          <p className="text-center text-[10px] text-poly-olive/40 mt-3">
            PolySEA AI can make mistakes. Consider verifying important cultural nuances with a native teacher.
          </p>
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
      active 
        ? 'bg-poly-olive text-white shadow-sm' 
        : 'text-poly-olive/60 hover:bg-poly-olive/5 hover:text-poly-olive'
    }`}>
      {icon}
      {label}
    </button>
  );
}
