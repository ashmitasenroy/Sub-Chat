import { gql, useQuery } from '@apollo/client';

const GET_CHATS = gql`
  query GetChats {
    chats(order_by: { created_at: desc }) {
      id
      title
    }
  }
`;

export default function ChatList({ activeChatId, onSelectChat }) {
  const { loading, error, data } = useQuery(GET_CHATS);

  const handleNewChat = () => {
    onSelectChat(null);
  };

  if (loading) return <p>Loading chats...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div>
      <button onClick={handleNewChat} className="new-chat-btn">
        + New Chat
      </button>
      <ul className="chat-list">
        {data.chats.map((chat) => (
          <li
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={`chat-list-item ${chat.id === activeChatId ? 'active' : ''}`}
          >
            {chat.title || 'Untitled Chat'}
          </li>
        ))}
      </ul>
    </div>
  );
}