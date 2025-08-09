import React from "react";

const Sidebar = ({ onSelectUser, users }) => {
  return (
    <div className="w-1/4 border-r bg-white h-screen p-4 overflow-y-auto">
      <h2 className="text-xl font-bold mb-4">Chats</h2>
      {users.map((user) => (
        <div
          key={user.number}
          onClick={() => onSelectUser(user.number)}
          className="cursor-pointer hover:bg-gray-100 p-2 rounded"
        >
          <p className="font-medium">{user.name}</p>
          <p className="text-sm text-gray-500">{user.number}</p>
        </div>
      ))}
    </div>
  );
};

export default Sidebar;
