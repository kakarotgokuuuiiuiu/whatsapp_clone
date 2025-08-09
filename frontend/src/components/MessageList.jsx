import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from './Sidebar';
import ChatWindow from './ChatWindow';

const MessageList = () => {
  const [groupedMessages, setGroupedMessages] = useState({});
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    axios.get('http://localhost:8000/api/messages/')
      .then(res => {
        const grouped = {};
        res.data.forEach(msg => {
          if (!grouped[msg.wa_id]) {
            grouped[msg.wa_id] = { user: msg.user_info, chats: [] };
          }
          grouped[msg.wa_id].chats.push(msg);
        });
        setGroupedMessages(grouped);
        setSelectedUser(Object.keys(grouped)[0] || null);
      })
      .catch(err => console.error('Failed to fetch messages:', err));
  }, []);

  // Add new message to state only if it doesn't already exist (prevent duplicates)
  const handleSendMessage = (wa_id, newMsg) => {
    setGroupedMessages(prev => {
      const userChats = prev[wa_id]?.chats || [];
      const exists = userChats.some(msg => msg.message_id === newMsg.message_id);
      if (exists) return prev;

      return {
        ...prev,
        [wa_id]: {
          ...prev[wa_id],
          chats: [...userChats, newMsg],
        },
      };
    });
  };

  return (
    <div className="flex h-screen font-sans">
      <Sidebar
        groupedMessages={groupedMessages}
        selectedUser={selectedUser}
        setSelectedUser={setSelectedUser}
      />
      <ChatWindow
        selectedUser={selectedUser}
        groupedMessages={groupedMessages}
        onSendMessage={handleSendMessage}  // Pass the handler here
      />
    </div>
  );
};

export default MessageList;
