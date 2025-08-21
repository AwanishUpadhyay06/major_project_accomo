import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../../../contexts/SocketContext';
import { useAuth } from '../../../contexts/AuthContext';
import { format } from 'date-fns';
import { FaPaperPlane, FaPaperclip, FaSmile } from 'react-icons/fa';
import { BsThreeDotsVertical } from 'react-icons/bs';

const ChatWindow = ({ chatId, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const messagesEndRef = useRef(null);
  const { socket } = useSocket();
  const { user } = useAuth();

  // Load chat history
  useEffect(() => {
    const loadChat = async () => {
      try {
        const response = await fetch(`/api/support/chat/${chatId}`);
        const data = await response.json();
        if (response.ok) {
          setMessages(data.messages || []);
        }
      } catch (error) {
        console.error('Error loading chat:', error);
      }
    };

    if (chatId) {
      loadChat();
      socket.emit('join_chat', { chatId });
    }

    return () => {
      if (chatId) {
        socket.emit('leave_chat', { chatId });
      }
    };
  }, [chatId, socket]);

  // Set up socket listeners
  useEffect(() => {
    const handleNewMessage = (message) => {
      setMessages(prev => [...prev, message]);
      scrollToBottom();
    };

    const handleTyping = (data) => {
      if (data.userId !== user.id) {
        setIsTyping(true);
        setTypingUser(data.userName);
        
        // Reset typing indicator after 3 seconds
        const timer = setTimeout(() => {
          setIsTyping(false);
          setTypingUser(null);
        }, 3000);
        
        return () => clearTimeout(timer);
      }
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleTyping);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleTyping);
    };
  }, [socket, user.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !chatId) return;

    const message = {
      content: newMessage,
      chatId,
      sender: user.id,
      timestamp: new Date().toISOString()
    };

    try {
      // Send message via WebSocket for real-time update
      socket.emit('send_message', message);
      
      // Also save to the database
      const response = await fetch('/api/support/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId,
          content: newMessage
        })
      });

      if (!response.ok) {
        console.error('Failed to save message');
      }

      setNewMessage('');
      scrollToBottom();
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleTypingIndicator = () => {
    if (newMessage) {
      socket.emit('typing', { 
        chatId, 
        userId: user.id, 
        userName: user.name 
      });
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Chat Header */}
      <div className="bg-indigo-600 text-white p-4 flex justify-between items-center">
        <div>
          <h3 className="font-semibold">Support Chat</h3>
          {isTyping && (
            <p className="text-xs text-indigo-200">
              {typingUser} is typing...
            </p>
          )}
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-indigo-500"
          >
            <BsThreeDotsVertical />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div 
              key={index}
              className={`flex ${message.sender === user.id ? 'justify-end' : 'justify-start'}`}
            >
              <div 
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.sender === user.id 
                    ? 'bg-indigo-600 text-white rounded-br-none' 
                    : 'bg-white text-gray-800 rounded-bl-none shadow'
                }`}
              >
                <p className="text-sm">{message.content}</p>
                <p 
                  className={`text-xs mt-1 ${
                    message.sender === user.id ? 'text-indigo-200' : 'text-gray-500'
                  }`}
                >
                  {format(new Date(message.timestamp), 'h:mm a')}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Input */}
      <div className="border-t border-gray-200 p-4 bg-white">
        <form onSubmit={handleSendMessage} className="flex space-x-2">
          <button 
            type="button" 
            className="p-2 text-gray-500 hover:text-gray-700"
          >
            <FaPaperclip />
          </button>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleTypingIndicator}
            placeholder="Type a message..."
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button 
            type="button" 
            className="p-2 text-gray-500 hover:text-gray-700"
          >
            <FaSmile />
          </button>
          <button 
            type="submit" 
            className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <FaPaperPlane />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;
