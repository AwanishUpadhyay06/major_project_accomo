import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { FaSearch, FaPlus, FaEllipsisV } from 'react-icons/fa';

const ChatList = ({ chats, onSelectChat, selectedChatId, onNewChat }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredChats, setFilteredChats] = useState([]);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredChats(chats);
    } else {
      const filtered = chats.filter(chat => 
        chat.participants.some(p => 
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          chat.lastMessage?.content.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
      setFilteredChats(filtered);
    }
  }, [searchTerm, chats]);

  const formatLastMessage = (message) => {
    if (!message) return 'No messages yet';
    
    const content = message.content;
    if (content.length > 40) {
      return content.substring(0, 40) + '...';
    }
    return content;
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  };

  return (
    <div className="w-full md:w-80 lg:w-96 bg-white rounded-lg shadow-md overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Messages</h2>
          <div className="flex space-x-2">
            <button 
              onClick={onNewChat}
              className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-gray-100 rounded-full"
              title="New Chat"
            >
              <FaPlus />
            </button>
            <button className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-gray-100 rounded-full">
              <FaEllipsisV />
            </button>
          </div>
        </div>
        
        {/* Search */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search conversations..."
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-full text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {filteredChats.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            {searchTerm ? 'No matching conversations found' : 'No conversations yet'}
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {filteredChats.map((chat) => (
              <li 
                key={chat._id}
                onClick={() => onSelectChat(chat._id)}
                className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                  selectedChatId === chat._id ? 'bg-indigo-50' : ''
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold">
                      {chat.participants[0]?.name?.charAt(0) || 'U'}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {chat.participants.map(p => p.name).join(', ')}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatTime(chat.updatedAt)}
                      </p>
                    </div>
                    <p className="text-sm text-gray-500 truncate">
                      {chat.lastMessage?.sender?.id === 'bot' && (
                        <span className="text-indigo-600 font-medium">Bot: </span>
                      )}
                      {formatLastMessage(chat.lastMessage)}
                    </p>
                    {chat.unreadCount > 0 && (
                      <span className="absolute top-3 right-3 bg-indigo-600 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                        {chat.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="border-t border-gray-200 p-3 bg-white">
        <div className="flex justify-between items-center">
          <Link 
            to="/support/faq" 
            className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
          >
            Visit Help Center
          </Link>
          <button 
            onClick={onNewChat}
            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            New Chat
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatList;
