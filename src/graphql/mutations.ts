import { gql } from '@apollo/client';

export const CREATE_CHAT = gql`
  mutation CreateChat($topic: String) {
    insert_chats_one(object: { topic: $topic }) {
      id
    }
  }
`;

export const DELETE_CHAT = gql`
  mutation DeleteChat($id: uuid!) {
    delete_chats_by_pk(id: $id) {
      id
    }
  }
`;

export const INSERT_MESSAGE = gql`
  mutation InsertMessage($chat_id: uuid!, $content: String!, $role: String!) {
    insert_messages_one(
      object: { chat_id: $chat_id, content: $content, role: $role }
    ) {
      id
    }
  }
`;

// Note: This uses 'triggerBotReply' as we defined in the last step
export const SEND_MESSAGE_ACTION = gql`
  mutation TriggerBotReply($input: SendMessageInput!) {
    triggerBotReply(input: $input) {
      id
      content
    }
  }
`;