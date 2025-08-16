import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation } from '@apollo/client';
import { GET_CHATS } from '../graphql/queries';
import { CREATE_CHAT, DELETE_CHAT } from '../graphql/mutations';
import { Chat } from '../types';
import { PlusIcon, ChatBubbleLeftIcon, TrashIcon } from '@heroicons/react/24/outline';
// date-fns is a great choice for date formatting, but is not a default dependency.
// Make sure you have installed it: `npm install date-fns`
import { formatDistanceToNow } from 'date-fns';

interface ChatListProps {
  selectedChatId?: string;
  onSelectChat: (chatId: string) => void;
}

export const ChatList: React.FC<ChatListProps> = ({ selectedChatId, onSelectChat }) => {
  const { data, loading, error } = useQuery(GET_CHATS);
  
  // Refetching queries is a simple way to keep the list updated.
  const [createChat] = useMutation(CREATE_CHAT, {
    refetchQueries: [{ query: GET_CHATS }],
  });
  const [deleteChat] = useMutation(DELETE_CHAT, {
    refetchQueries: [{ query: GET_CHATS }],
  });

  // Default to an empty array if data is not yet available.
  const chats: Chat[] = data?.chats || [];

  const handleCreateChat = async () => {
    try {
      const result = await createChat({
        variables: {
          // FIX: Changed `title` to `topic` to match the database schema.
          topic: `New Chat ${new Date().toLocaleTimeString()}`,
        },
      });
      if (result.data?.insert_chats_one) {
        onSelectChat(result.data.insert_chats_one.id);
      }
    } catch (err) {
      console.error('Error creating chat:', err);
    }
  };

  const handleDeleteChat = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevents selecting the chat when clicking the delete icon.
    if (window.confirm('Are you sure you want to delete this chat?')) {
      try {
        // FIX: Changed variable name to `id` for consistency with Hasura's standard.
        await deleteChat({ variables: { id: chatId } });
        if (selectedChatId === chatId) {
          onSelectChat('');
        }
      } catch (err) {
        console.error('Error deleting chat:', err);
      }
    }
  };

  // The rest of your component is perfectly implemented. No changes needed below.
  if (loading) {
    return (
      <div className="w-80 bg-gray-50 border-r border-gray-200 p-4">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-gray-200 rounded-lg"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-80 bg-gray-50 border-r border-gray-200 p-4">
        <div className="text-red-600 p-4 text-center">
          Error loading chats: {error.message}
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 bg-gray-50 border-r border-gray-200 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleCreateChat}
          className="w-full flex items-center justify-center px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          New Chat
        </motion.button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        <AnimatePresence>
          {chats.map((chat, index) => (
            <motion.div
              key={chat.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => onSelectChat(chat.id)}
              className={`group relative p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                selectedChatId === chat.id
                  ? 'bg-blue-100 border border-blue-200'
                  : 'bg-white hover:bg-gray-50 border border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1 min-w-0">
                  <div className="flex-shrink-0">
                    <ChatBubbleLeftIcon className={`h-5 w-5 ${
                      selectedChatId === chat.id ? 'text-blue-600' : 'text-gray-600'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`text-sm font-medium truncate ${
                      selectedChatId === chat.id ? 'text-gray-900' : 'text-gray-800'
                    }`}>
                      {chat.topic || 'New Chat'}
                    </h3>
                    {/* Assuming your GET_CHATS query includes this aggregate */}
                    <p className="text-xs text-gray-500 mt-1">
                      Last update: {formatDistanceToNow(new Date(chat.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                <motion.button
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  onClick={(e) => handleDeleteChat(chat.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all duration-200"
                >
                  <TrashIcon className="h-4 w-4" />
                </motion.button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {chats.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-gray-500 py-8"
          >
            <ChatBubbleLeftIcon className="h-12 w-12 mx-auto text-gray-300 mb-4" />
            <p>No chats yet. Create your first chat to get started!</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};