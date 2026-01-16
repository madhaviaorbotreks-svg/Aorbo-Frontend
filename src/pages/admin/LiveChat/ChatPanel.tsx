import React, { useEffect, useRef, useState } from 'react';
import { Message, SenderType, Ticket } from '../../../Type/LiveChatTypes';

import { format } from 'date-fns';
import { Send, AlertTriangle, Paperclip } from 'lucide-react';
import { QUICK_REPLIES, TIMEOUT_CHAT_DURATION_LIMIT } from './constants';

interface ChatPanelProps {
  ticket: Ticket;
  onSendMessage: (text: string) => void;
  onEndChat: () => void;
  onDockChat: () => void;
  onMinimize: () => void;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ ticket, onSendMessage, onEndChat }) => {
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [timeLeft, setTimeLeft] = useState<number>(TIMEOUT_CHAT_DURATION_LIMIT / 1000);
  const [isOvertime, setIsOvertime] = useState(false);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [ticket.messages]);

  // Chat Duration Timer
  useEffect(() => {
    if (!ticket.timerStartedAt) return;
    
    const interval = setInterval(() => {
      const elapsed = Date.now() - ticket.timerStartedAt!.getTime();
      const remaining = (TIMEOUT_CHAT_DURATION_LIMIT - elapsed) / 1000;
      
      if (remaining <= 0) {
        setIsOvertime(true);
        setTimeLeft(0);
      } else {
        setIsOvertime(false);
        setTimeLeft(remaining);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [ticket.timerStartedAt]);

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText('');
  };

  const handleQuickReply = (reply: string) => {
    onSendMessage(reply);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 h-full relative">
      {/* Chat Header */}
      <div className="h-16 border-b border-slate-200 flex justify-between items-center px-6 bg-white shadow-sm z-20">
        <div>
          <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            {ticket.vendorName}
            <span className="text-xs font-mono font-normal text-slate-400 px-2 py-0.5 bg-slate-100 rounded border border-slate-200">
              {ticket.vendorId}
            </span>
          </h1>
          <p className="text-xs text-slate-500 flex items-center gap-1">
             Status: <span className="text-blue-600 font-bold uppercase">{ticket.status}</span>
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Timer Display */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-mono transition-colors ${
            isOvertime 
              ? 'bg-red-100 text-red-700 border-red-300 animate-pulse font-bold' 
              : timeLeft < 60 
                ? 'bg-amber-50 text-amber-600 border-amber-200 font-bold' 
                : 'bg-slate-50 text-slate-600 border-slate-200'
          }`}>
             {isOvertime && <AlertTriangle size={14} />}
             <span>{formatTime(timeLeft)}</span>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto bg-[#f0f2f5] p-6 custom-scrollbar" ref={scrollRef}>
        <div className="space-y-6">
          <div className="flex justify-center my-4">
            <span className="text-[10px] font-medium text-slate-400 bg-slate-200/50 px-3 py-1 rounded-full uppercase tracking-wide border border-slate-200">
              Session started {format(ticket.createdAt, 'h:mm a')}
            </span>
          </div>
          
          {ticket.messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex w-full ${msg.sender === SenderType.AGENT ? 'justify-end' : 'justify-start'}`}
            >
              <div className="flex flex-col max-w-[70%]">
                 <div
                  className={`rounded-2xl p-4 shadow-sm relative group space-y-2 ${
                    msg.sender === SenderType.AGENT
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                  }`}
                >
                  {/* Images in message */}
                  {msg.images && msg.images.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mb-2">
                        {msg.images.map((img, idx) => (
                          <img key={idx} src={img} alt="Attachment" className="rounded-lg border border-white/20 w-full h-auto object-cover" />
                        ))}
                    </div>
                  )}

                  <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">{msg.text}</p>
                </div>
                <span
                    className={`text-[10px] mt-1 px-1 ${
                      msg.sender === SenderType.AGENT ? 'text-right text-slate-400' : 'text-left text-slate-400'
                    }`}
                  >
                    {format(msg.timestamp, 'h:mm a')}
                  </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-slate-200 p-4">
        {/* Quick Replies */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-1 no-scrollbar">
          {QUICK_REPLIES.map((reply, i) => (
            <button
              key={i}
              onClick={() => handleQuickReply(reply)}
              className="whitespace-nowrap px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium rounded-full border border-blue-200 transition-colors"
            >
              {reply}
            </button>
          ))}
        </div>

        <div className="flex gap-3 items-end">
          <div className="relative flex-1">
             <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your message..."
              className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-xl pl-4 pr-10 py-3.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors">
               <Paperclip size={20} />
            </button>
          </div>
          
          <button
            onClick={handleSend}
            disabled={!inputText.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white p-3.5 rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95"
          >
            <Send size={20} />
          </button>
          
          <button
            onClick={onEndChat}
            className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-4 py-3.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap"
          >
            End Chat
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPanel;