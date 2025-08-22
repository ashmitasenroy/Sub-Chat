import { useState } from 'react';
import { useMutation, gql } from '@apollo/client';
import { useSignOut, useUserData } from '@nhost/react';
import { toast } from 'react-hot-toast';
import ChatList from './ChatList';
import MessageView from './MessageView';

const CREATE_CHAT = gql`
  mutation CreateChat($title: String!) {
    insert_chats_one(object: { title: $title }) {
      id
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

export default function Chat() {
  const [activeChatId, setActiveChatId] = useState(null);
  const { signOut } = useSignOut();
  const userData = useUserData();
  const [newMessage, setNewMessage] = useState('');
  const [createChat, { loading: creatingChat }] = useMutation(CREATE_CHAT, {
    refetchQueries: ['GetChats'],
  });
  const [insertUserMessage, { loading: insertingMessage }] = useMutation(INSERT_USER_MESSAGE);
  const [sendMessageToAction, { loading: sendingAction }] = useMutation(SEND_MESSAGE_ACTION);

  const handleNewChatMessage = async (e) => {
    e.preventDefault();
    const currentMessage = newMessage.trim();
    if (!currentMessage) return;
    setNewMessage('');
    try {
      // Title is now just the first word.
      const title = currentMessage.split(' ')[0];
      const chatResult = await createChat({ variables: { title } });
      const newChatId = chatResult.data.insert_chats_one.id;
      await insertUserMessage({ variables: { chatId: newChatId, content: currentMessage } });
      await sendMessageToAction({ variables: { chatId: newChatId, message: currentMessage } });
      setActiveChatId(newChatId);
    } catch (err) {
      toast.error(err.message);
      setNewMessage(currentMessage);
    }
  };

  const isLoading = creatingChat || insertingMessage || sendingAction;
  
  // --- THIS IS THE UPDATED LINE ---
  const userFirstName = userData?.displayName ? userData.displayName.split(' ')[0] : '...';

  return (
    <div className="chat-layout">
      <nav className="sidebar">
        {/* UPDATED: Sidebar header with new text logo */}
        <div className="sidebar-header brand-header">
          <span className="app-logo-text">֎</span>
          <h2>SubChat</h2>
        </div>
        <div className="sidebar-content">
          <ChatList activeChatId={activeChatId} onSelectChat={setActiveChatId} />
        </div>
        <div className="sidebar-footer">
          <p className="user-email">{userData?.email}</p>
          <button onClick={signOut} className="sign-out-btn">
            Sign Out
          </button>
        </div>
      </nav>
      <main className="main-view">
        {activeChatId ? (
          <MessageView chatId={activeChatId} key={activeChatId} />
        ) : (
          // UPDATED: The new Google AI Studio-style welcome screen
          <div className="main-view-welcome-ai-studio">
            <div className="welcome-content">
              <h1>Hi, {userFirstName}</h1>
              <h2>How can I help you today?</h2>
            </div>
            <div className="welcome-form-container-ai-studio">
              <form onSubmit={handleNewChatMessage} className="message-form-ai-studio">
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Ask me anything..."
                  disabled={isLoading}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleNewChatMessage(e);
                    }
                  }}
                />
                <button type="submit" disabled={isLoading}>➤</button>
              </form>
              <p className="form-hint">Hit Enter to send. Shift+Enter for a new line.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}