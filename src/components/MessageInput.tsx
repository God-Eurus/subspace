import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useMutation } from '@apollo/client';
import { INSERT_MESSAGE, SEND_MESSAGE_ACTION } from '../graphql/mutations';
import { PaperAirplaneIcon } from '@heroicons/react/24/solid';

interface MessageInputProps {
  chatId: string;
  onMessageSent?: () => void;
  disabled?: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  chatId,
  onMessageSent,
  disabled = false,
}) => {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [insertMessage] = useMutation(INSERT_MESSAGE);
  const [triggerBotReplyAction] = useMutation(SEND_MESSAGE_ACTION);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isLoading || disabled) return;

    const userMessageContent = message.trim();
    setMessage('');
    setIsLoading(true);
    onMessageSent?.();

    try {
      // Step 1: Insert the user's message
      await insertMessage({
        variables: {
          chat_id: chatId,
          content: userMessageContent,
          role: 'user',
        },
      });

      // Step 2: Call the Hasura Action with variables nested in an 'input' object
      await triggerBotReplyAction({
        variables: {
          input: {
            chat_id: chatId,
            content: userMessageContent,
          },
        },
      });
    } catch (error) {
      console.error('Error sending message:', error);
      setMessage(userMessageContent);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="border-t border-gray-200 bg-white p-4">
      <form onSubmit={handleSubmit} className="flex items-end space-x-3">
        <div className="flex-1 min-w-0">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message..."
            rows={1}
            disabled={disabled || isLoading}
            className="w-full resize-none rounded-2xl border border-gray-300 px-4 py-3 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          disabled={!message.trim() || isLoading || disabled}
          className="rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 p-3 text-white shadow-lg transition-all duration-200 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-b-2 border-white"></div>
          ) : (
            <PaperAirplaneIcon className="h-5 w-5" />
          )}
        </motion.button>
      </form>
    </div>
  );
};