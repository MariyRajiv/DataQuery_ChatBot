import { useEffect, useRef } from 'react';
import { Message } from '../../types';
import { ChatBubble } from './ChatBubble';
import { Loader } from '../ui/Loader';

interface ChatListProps {
  messages: Message[];
  isLoading: boolean;
  loadingText?: string;
}

export const ChatList = ({ messages, isLoading, loadingText }: ChatListProps) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar">
      <div className="flex flex-col py-8 max-w-4xl mx-auto">
        {messages.map((message) => (
          <ChatBubble key={message.id} {...message} />
        ))}
        {isLoading && (
          <div className="px-4">
             <Loader text={loadingText} />
          </div>
        )}
        <div ref={bottomRef} className="h-4" />
      </div>
    </div>
  );
};
