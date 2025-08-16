// netlify/functions/trigger-bot-reply.js
import fetch from "node-fetch";

export const handler = async (event) => {
  try {
    // Hasura sends the Action payload here
    const body = JSON.parse(event.body);
    const { chat_id, content } = body.input;

    // Example bot logic
    const botReply = `You said: ${content}`;

    // Insert bot reply into Hasura
    const mutation = `
      mutation InsertMessage($chat_id: uuid!, $content: String!) {
        insert_messages_one(object: { chat_id: $chat_id, content: $content }) {
          id
          content
        }
      }
    `;

    const response = await fetch(process.env.HASURA_GRAPHQL_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-hasura-admin-secret": process.env.HASURA_ADMIN_SECRET,
      },
      body: JSON.stringify({
        query: mutation,
        variables: { chat_id, content: botReply },
      }),
    });

    const data = await response.json();

    return {
      statusCode: 200,
      body: JSON.stringify(data.data.insert_messages_one),
    };
  } catch (error) {
    console.error(error);
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};
