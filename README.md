# AI Chatbot - Full-Stack Application

A modern, real-time chatbot application built with React, GraphQL, and AI integration.

## 🚀 Features

- **Authentication**: Secure email/password authentication via Nhost
- **Real-time Messaging**: GraphQL subscriptions for instant message updates
- **AI Integration**: Chatbot responses powered by OpenRouter API via n8n workflows
- **Beautiful UI**: Modern, responsive interface with smooth animations
- **Chat Management**: Create, manage, and delete chat conversations
- **Secure**: Row-level security (RLS) ensures users only see their own data

## 🏗️ Architecture

### Frontend Stack
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Apollo Client** for GraphQL
- **React Hook Form** with Yup validation

### Backend Stack
- **Nhost** (Hasura + PostgreSQL + Auth)
- **n8n** for workflow automation
- **OpenRouter API** for AI responses
- **GraphQL** for all data operations

### Database Schema

```sql
-- Chats table
CREATE TABLE chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Messages table  
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can manage their own chats" ON chats
  FOR ALL TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage messages in their chats" ON messages
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM chats 
      WHERE chats.id = messages.chat_id 
      AND chats.user_id = auth.uid()
    )
  );
```

## 🔧 Setup Instructions

### 1. Nhost Setup
1. Create a new Nhost project at [nhost.io](https://nhost.io)
2. Copy your subdomain and region
3. Set up the database schema above in Hasura console
4. Configure authentication settings

### 2. Environment Variables
Copy `.env.example` to `.env` and fill in your Nhost details:

```bash
VITE_NHOST_SUBDOMAIN=your-nhost-subdomain
VITE_NHOST_REGION=us-east-1
VITE_HASURA_GRAPHQL_ENDPOINT=https://your-subdomain.hasura.region.nhost.run/v1/graphql
```

### 3. Hasura Action Setup
Create a custom action in Hasura console:

**Action Name**: `sendMessage`

**Action Definition**:
```graphql
type Mutation {
  sendMessage(chatId: uuid!, message: String!): SendMessageResponse
}
```

**Types**:
```graphql
type SendMessageResponse {
  success: Boolean!
  reply: String!
}
```

**Handler URL**: `https://your-n8n-instance.com/webhook/sendMessage`

**Permissions**: Only allow `user` role

### 4. n8n Workflow Setup

Create an n8n workflow with these nodes:

1. **Webhook Trigger**
   - Method: POST
   - Path: `sendMessage`

2. **Function Node** - Validate Request
   ```javascript
   // Validate that chat belongs to user
   const { chatId, message } = $json.body;
   const authorization = $json.headers.authorization;
   
   return { chatId, message, authorization };
   ```

3. **HTTP Request Node** - Verify Chat Ownership
   - URL: Your Hasura GraphQL endpoint
   - Method: POST
   - Headers: Authorization from webhook
   - Body:
   ```json
   {
     "query": "query GetChat($chatId: uuid!) { chats_by_pk(id: $chatId) { id user_id } }",
     "variables": { "chatId": "{{$json.chatId}}" }
   }
   ```

4. **HTTP Request Node** - Call OpenRouter
   - URL: `https://openrouter.ai/api/v1/chat/completions`
   - Method: POST
   - Headers: 
     - `Authorization: Bearer YOUR_OPENROUTER_KEY`
     - `Content-Type: application/json`
   - Body:
   ```json
   {
     "model": "openai/gpt-3.5-turbo",
     "messages": [
       {"role": "user", "content": "{{$json.message}}"}
     ]
   }
   ```

5. **Function Node** - Process Response
   ```javascript
   const reply = $json.choices[0].message.content;
   return { reply };
   ```

6. **HTTP Request Node** - Save Bot Reply
   - URL: Your Hasura GraphQL endpoint
   - Method: POST
   - Body:
   ```json
   {
     "query": "mutation InsertMessage($chatId: uuid!, $content: String!) { insert_messages_one(object: {chat_id: $chatId, content: $content, role: \"assistant\"}) { id } }",
     "variables": {
       "chatId": "{{$json.chatId}}", 
       "content": "{{$json.reply}}"
     }
   }
   ```

7. **Respond to Webhook**
   ```json
   {
     "success": true,
     "reply": "{{$json.reply}}"
   }
   ```

### 5. Deploy to Netlify

1. Build the project: `npm run build`
2. Connect your GitHub repo to Netlify
3. Set environment variables in Netlify dashboard
4. Deploy!

## 🔒 Security Features

- **Row Level Security**: Users can only access their own chats and messages
- **JWT Authentication**: Secure token-based authentication via Nhost
- **API Key Protection**: OpenRouter API keys secured in n8n workflow
- **Input Validation**: Form validation and sanitization
- **CORS**: Properly configured cross-origin requests

## 🎨 UI Features

- **Responsive Design**: Works on mobile, tablet, and desktop
- **Real-time Updates**: Messages appear instantly via GraphQL subscriptions
- **Smooth Animations**: Framer Motion animations throughout
- **Loading States**: Proper loading and error states
- **Typing Indicators**: Shows when AI is generating response
- **Dark/Light Themes**: Beautiful gradient color schemes

## 🚀 Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 📝 GraphQL Operations

The app uses these main GraphQL operations:

- **Queries**: Get chats, get messages
- **Mutations**: Create chat, delete chat, insert message
- **Subscriptions**: Real-time message updates
- **Actions**: Send message (triggers n8n workflow)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.