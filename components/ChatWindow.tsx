import React, { useRef, useEffect } from 'react';
import { ChatMode, Message } from '../types';
import MessageBubble from './MessageBubble';
import SparklesIcon from './icons/SparklesIcon';
import ThinkingIcon from './icons/ThinkingIcon';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  chatMode: ChatMode;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading, chatMode }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const isLoadingDeepDive = isLoading && chatMode === ChatMode.DEEP_DIVE;
  const LoadingIcon = isLoadingDeepDive ? ThinkingIcon : SparklesIcon;
  const iconContainerClasses = isLoadingDeepDive
    ? 'bg-gray-200 dark:bg-black/20 text-indigo-500 dark:text-indigo-300 icon-pulse icon-pulse-deep'
    : 'bg-gray-200 dark:bg-black/20 text-purple-600 dark:text-purple-300 icon-pulse icon-pulse-quick';

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} />
      ))}
      {isLoading && (
        <div className="flex items-start gap-4 justify-start message-bubble-animate">
           <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${iconContainerClasses}`}>
             <LoadingIcon className="w-5 h-5" />
           </div>
           <div className="max-w-xl">
             <div className="px-5 py-3 rounded-2xl border bg-white/80 dark:bg-white/10 border-gray-300/80 dark:border-white/20">
                <div className="text-gray-600 dark:text-gray-300 font-medium loading-ellipsis">
                  {isLoadingDeepDive ? 'Thinking' : 'Answering'}
                </div>
             </div>
           </div>
        </div>
      )}
      <div ref={endOfMessagesRef} />
    </div>
  );
};

export default ChatWindow;