import React, { useState } from "react";
import axios from "axios";

const ChatWindow = ({ selectedUser, groupedMessages, onSendMessage }) => {
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);

  if (!selectedUser) {
    return <div className="p-4">Select a user to view messages.</div>;
  }

  const chats = groupedMessages[selectedUser]?.chats || [];

  const handleSend = () => {
    if (!newMessage.trim() || sending) return;
    setSending(true);

    axios
      .post("http://localhost:8000/api/send_message/", {
        wa_id: selectedUser,
        name: groupedMessages[selectedUser].user.name,
        message: newMessage,
      })
      .then((res) => {
        if (res.data && res.data.message) {
          // Use backend's exact saved message and send it back to parent
          onSendMessage(selectedUser, res.data.message);
        }
        setNewMessage("");
      })
      .catch((err) => console.error("❌ Failed to send message:", err))
      .finally(() => setSending(false));
  };

  return (
    <div className="flex-1 flex flex-col p-4">
      <h2 className="text-2xl font-bold mb-4">
        Chat with {groupedMessages[selectedUser].user.name}
      </h2>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3">
        {chats.map((msg) => {
          const isOutgoing = msg.user_info?.number === "919937320320"; // your own WA ID
          return (
            <div
              key={msg.message_id} // Use unique message_id here
              className={`p-3 rounded-xl max-w-xs ${
                isOutgoing
                  ? "bg-green-200 ml-auto text-right"
                  : "bg-gray-200 text-left"
              }`}
            >
              {!isOutgoing && (
                <p className="font-semibold">{msg.user_info?.name}</p>
              )}
              <p>{msg.message}</p>
              <p className="text-xs text-gray-600">
                {new Date(msg.timestamp).toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">Status: {msg.status}</p>
            </div>
          );
        })}
      </div>

      {/* Message input */}
      <div className="mt-4 flex items-center gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 border rounded-lg p-2"
        />
        <button
          onClick={handleSend}
          disabled={sending}
          className={`px-4 py-2 rounded-lg text-white ${
            sending ? "bg-gray-400" : "bg-green-500 hover:bg-green-600"
          }`}
        >
          {sending ? "Sending..." : "Send"}
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;
