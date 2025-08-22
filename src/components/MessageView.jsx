import { gql, useSubscription, useMutation } from '@apollo/client';
import { useState, useRef, useEffect } from 'react';
import { toast } from 'react-hot-toast';

const GET_MESSAGES = gql`
  subscription GetMessages($chatId: uuid!) {
    messages(where: { chat_id: { _eq: $chatId } }, order_by: { created_at: asc }) {
      id
      content
      is_bot
    }
  }
`;
const INSERT_USER_MESSAGE = gql`
  mutation InsertUserMessage($chatId: uuid!, $content: String!) {
    insert_messages_one(object: { chat_id: $chatId, content: $content }) {
      id
    }
  }
`;
const SEND_MESSAGE_ACTION = gql`
  mutation SendMessageToAction($chatId: uuid!, $message: String!) {
    sendMessage(chat_id: $chatId, message: $message) {
      reply
    }
  }
`;

export default function MessageView({ chatId }) {
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef(null);
  const { data, loading, error } = useSubscription(GET_MESSAGES, { variables: { chatId } });
  const [insertUserMessage] = useMutation(INSERT_USER_MESSAGE);
  const [sendMessageToAction, { loading: botReplying }] = useMutation(SEND_MESSAGE_ACTION);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [data]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const currentMessage = message.trim();
    if (!currentMessage) return;
    setMessage('');
    try {
      await insertUserMessage({ variables: { chatId, content: currentMessage } });
      await sendMessageToAction({ variables: { chatId, message: currentMessage } });
    } catch (err) {
      toast.error(err.message);
      setMessage(currentMessage);
    }
  };

  if (loading) return <p style={{ textAlign: 'center' }}>Loading messages...</p>;
  if (error) return <p style={{ textAlign: 'center' }}>Error: {error.message}</p>;

  return (
    <div className="message-view-layout">
      <div className="message-container">
        {data.messages.map((msg) => (
          <div key={msg.id} className={`message-row ${msg.is_bot ? 'bot' : 'user'}`}>
            <span className={`message-bubble ${msg.is_bot ? 'bot' : 'user'}`}>
              {msg.content}
            </span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      {botReplying && <div className="typing-indicator">SubChat is typing...</div>}
      {/* UPDATED: Form to match the new AI Studio style */}
      <div className="message-form-container-ai-studio">
        <form onSubmit={handleSubmit} className="message-form-ai-studio">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message..."
            disabled={botReplying}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <button type="submit" disabled={botReplying}>➤</button>
        </form>
        <p className="form-hint">Hit Enter to send. Shift+Enter for a new line.</p>
      </div>
    </div>
  );
}