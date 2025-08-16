import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// FIX: Import useSubscription instead of useQuery
import { useSubscription } from '@apollo/client';
// FIX: We will create this subscription file next
import { MESSAGES_SUBSCRIPTION } from '../graphql/subscriptions';
import { Message } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { UserIcon, CpuChipIcon } from '@heroicons/react/24/outline';

interface MessageListProps {
  chatId: string;
  isTyping?: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({ chatId, isTyping }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // FIX: Replaced useQuery with useSubscription for real-time updates.
  const { data, loading, error } = useSubscription(MESSAGES_SUBSCRIPTION, {
    variables: { chatId },
  });

  const messages: Message[] = data?.messages || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // The rest of your component is perfectly implemented. No changes needed to the JSX.
  const TypingIndicator = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex items-start space-x-3 p-4"
    >
      <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center">
        <CpuChipIcon className="h-5 w-5 text-white" />
      </div>
      <div className="flex-1">
        <div className="bg-gray-100 rounded-2xl rounded-tl-md px-4 py-3 inline-block">
          <div className="flex space-x-1">
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: 0 }}
              className="w-2 h-2 bg-gray-400 rounded-full"
            />
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: 0.2 }}
              className="w-2 h-2 bg-gray-400 rounded-full"
            />
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: 0.4 }}
              className="w-2 h-2 bg-gray-400 rounded-full"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );

  if (loading && messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-red-600 text-center">
          <p>Error loading messages</p>
          <p className="text-sm text-gray-500 mt-1">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      <AnimatePresence>
        {messages.map((message) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.2 }}
            className={`flex items-start space-x-3 ${
              message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
            }`}
          >
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
              message.role === 'user'
                ? 'bg-gradient-to-r from-blue-500 to-purple-500'
                : 'bg-gradient-to-r from-emerald-500 to-teal-500'
            }`}>
              {message.role === 'user' ? (
                <UserIcon className="h-5 w-5 text-white" />
              ) : (
                <CpuChipIcon className="h-5 w-5 text-white" />
              )}
            </div>
            
            <div className={`flex-1 max-w-xs sm:max-w-sm md:max-w-md ${
              message.role === 'user' ? 'flex justify-end' : ''
            }`}>
              <div>
                <div className={`inline-block px-4 py-3 rounded-2xl ${
                  message.role === 'user'
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-tr-md'
                    : 'bg-gray-100 text-gray-900 rounded-tl-md'
                }`}>
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
                <p className={`text-xs text-gray-500 mt-1 ${message.role === 'user' ? 'text-right' : 'text-left'}`}>
                  {formatDistanceToNow(new Date(message.created_at), { addSuffix: true })}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
        
        {isTyping && <TypingIndicator />}
      </AnimatePresence>
      
      <div ref={messagesEndRef} />
    </div>
  );
};