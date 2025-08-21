import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import ChatList from './ChatList';
import ChatWindow from './ChatWindow';
import api from '../../../services/api';

const ChatContainer = () => {
  const [chats, setChats] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);
  const [showChatList, setShowChatList] = useState(true);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobileView(mobile);
      if (!mobile) {
        setShowChatList(true);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Fetch user's chats
  useEffect(() => {
    const fetchChats = async () => {
      try {
        setIsLoading(true);
        const response = await api.get('/api/support/chats');
        setChats(response.data);
        
        // If there's no selected chat, select the first one or create a new one
        if (response.data.length > 0 && !selectedChatId) {
          setSelectedChatId(response.data[0]._id);
        }
      } catch (err) {
        console.error('Error fetching chats:', err);
        setError('Failed to load chats. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchChats();
  }, [user.id, selectedChatId]);

  const handleSelectChat = (chatId) => {
    setSelectedChatId(chatId);
    if (isMobileView) {
      setShowChatList(false);
    }
  };

  const handleNewChat = async () => {
    try {
      const response = await api.post('/api/support/chats');
      const newChat = response.data;
      setChats(prevChats => [newChat, ...prevChats]);
      setSelectedChatId(newChat._id);
      
      if (isMobileView) {
        setShowChatList(false);
      }
    } catch (err) {
      console.error('Error creating new chat:', err);
      setError('Failed to create a new chat. Please try again.');
    }
  };

  const handleBackToList = () => {
    setShowChatList(true);
  };

  const selectedChat = chats.find(chat => chat._id === selectedChatId) || null;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-400 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden h-full flex flex-col">
      <div className="flex flex-1 overflow-hidden">
        {/* Chat List Panel */}
        {(showChatList || !isMobileView) && (
          <div className={`${isMobileView ? 'w-full' : 'w-full md:w-80 lg:w-96 border-r'}`}>
            <ChatList 
              chats={chats}
              onSelectChat={handleSelectChat}
              selectedChatId={selectedChatId}
              onNewChat={handleNewChat}
            />
          </div>
        )}

        {/* Chat Window */}
        {(!isMobileView || !showChatList) && selectedChat && (
          <div className="flex-1 flex flex-col">
            <ChatWindow 
              chatId={selectedChat._id}
              onClose={handleBackToList}
            />
          </div>
        )}

        {/* Empty State - No Chat Selected */}
        {!selectedChat && !isMobileView && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-12 h-12 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No conversation selected</h3>
            <p className="text-gray-500 mb-6">Select a chat or start a new conversation</p>
            <button
              onClick={handleNewChat}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              New Message
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatContainer;
