import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useSignOut } from '@nhost/react';
import { ChatList } from './ChatList';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { ArrowRightOnRectangleIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';

export const ChatInterface: React.FC = () => {
  const [selectedChatId, setSelectedChatId] = useState<string>('');
  const [isTyping, setIsTyping] = useState(false);
  const { signOut } = useSignOut();

  const handleMessageSent = () => {
    setIsTyping(true);
    // Simulate typing indicator for better UX
    setTimeout(() => setIsTyping(false), 3000);
  };

  return (
    <div className="h-screen bg-white flex">
      {/* Sidebar */}
      <ChatList selectedChatId={selectedChatId} onSelectChat={setSelectedChatId} />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <ChatBubbleLeftRightIcon className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">AI Chatbot</h1>
              <p className="text-sm text-gray-500">
                {selectedChatId ? 'Active conversation' : 'Select or create a chat to get started'}
              </p>
            </div>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={signOut}
            className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-all duration-200"
          >
            <ArrowRightOnRectangleIcon className="h-5 w-5" />
            <span>Sign Out</span>
          </motion.button>
        </div>

        {/* Messages Area */}
        {selectedChatId ? (
          <>
            <MessageList chatId={selectedChatId} isTyping={isTyping} />
            <MessageInput 
              chatId={selectedChatId} 
              onMessageSent={handleMessageSent}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-md"
            >
              <div className="w-24 h-24 bg-gradient-to-r from-blue-100 to-purple-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <ChatBubbleLeftRightIcon className="h-12 w-12 text-blue-600" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                Welcome to AI Chatbot
              </h2>
              <p className="text-gray-600 mb-6">
                Start a conversation by creating a new chat or selecting an existing one from the sidebar.
              </p>
              <div className="text-sm text-gray-500 space-y-2">
                <p>✨ Real-time messaging with AI</p>
                <p>🔒 Secure and private conversations</p>
                <p>📱 Works on all devices</p>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};