import React, { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";

function App() {
  const [groupedMessages, setGroupedMessages] = useState({});
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch messages & group by user
  useEffect(() => {
    axios
      .get("http://localhost:8000/api/messages/")
      .then((res) => {
        const grouped = {};
        res.data.forEach((msg) => {
          if (!grouped[msg.wa_id]) {
            grouped[msg.wa_id] = {
              user: msg.user_info,
              chats: [],
            };
          }
          grouped[msg.wa_id].chats.push(msg);
        });

        setGroupedMessages(grouped);

        const firstUser = Object.keys(grouped)[0];
        if (firstUser) setSelectedUser(firstUser);

        setLoading(false);
      })
      .catch((err) => {
        console.error("❌ Failed to fetch messages:", err);
        setError("Failed to fetch messages.");
        setLoading(false);
      });
  }, []);

  // Add a new message instantly after sending, with deduplication and sorting
  const handleSendMessage = (wa_id, backendMessage) => {
    setGroupedMessages((prev) => {
      const userGroup = prev[wa_id] || { user: backendMessage.user_info, chats: [] };

      const combinedChats = [...userGroup.chats, backendMessage];

      // Deduplicate by message_id
      const uniqueChatsMap = {};
      combinedChats.forEach((msg) => {
        uniqueChatsMap[msg.message_id] = msg;
      });
      const uniqueChats = Object.values(uniqueChatsMap).sort(
        (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
      );

      return {
        ...prev,
        [wa_id]: {
          user: userGroup.user,
          chats: uniqueChats,
        },
      };
    });
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar
        onSelectUser={setSelectedUser}
        users={Object.values(groupedMessages).map((g) => g.user)}
      />

      <div className="flex-1">
        {loading && <p className="p-4">Loading chats...</p>}
        {error && <p className="p-4 text-red-600">{error}</p>}
        {!loading && !error && selectedUser && (
          <ChatWindow
            selectedUser={selectedUser}
            groupedMessages={groupedMessages}
            onSendMessage={handleSendMessage}
          />
        )}
      </div>
    </div>
  );
}

export default App;
