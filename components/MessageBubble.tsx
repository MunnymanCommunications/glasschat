import React from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { Message } from '../types';
import UserIcon from './icons/UserIcon';
import SparklesIcon from './icons/SparklesIcon';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isModel = message.role === 'model';

  const bubbleClasses = isModel
    ? 'bg-white/80 dark:bg-white/10 border-gray-300/80 dark:border-white/20'
    : 'bg-indigo-500 dark:bg-indigo-600 text-white';
  
  const layoutClasses = isModel ? 'justify-start' : 'justify-end';

  const Icon = isModel ? SparklesIcon : UserIcon;
  const iconContainerClasses = isModel 
    ? 'bg-gray-200 dark:bg-black/20 text-purple-600 dark:text-purple-300'
    : 'bg-gray-200 dark:bg-black/20 text-indigo-500 dark:text-indigo-300';
  
  const textColor = isModel ? 'text-gray-800 dark:text-white' : 'text-white';

  const parsedAndSanitizedContent = DOMPurify.sanitize(marked.parse(message.content) as string);

  return (
    <div className={`flex items-start gap-4 ${layoutClasses} message-bubble-animate`}>
      {isModel && (
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${iconContainerClasses}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
      <div className="max-w-xl xl:max-w-2xl">
        <div className={`px-5 py-3 rounded-2xl border ${bubbleClasses}`}>
          <div className={`prose-custom ${textColor}`} dangerouslySetInnerHTML={{ __html: parsedAndSanitizedContent }}></div>
        </div>
        {message.sources && message.sources.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Sources:</span>
            {message.sources.map((source, index) => (
              <a
                key={index}
                href={source.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-indigo-600 dark:text-indigo-300 bg-indigo-500/10 dark:bg-indigo-500/20 px-2 py-1 rounded-md hover:bg-indigo-500/20 dark:hover:bg-indigo-500/40 transition-colors"
              >
                {source.title || new URL(source.uri).hostname}
              </a>
            ))}
          </div>
        )}
      </div>
      {!isModel && (
         <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${iconContainerClasses}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
};

export default MessageBubble;