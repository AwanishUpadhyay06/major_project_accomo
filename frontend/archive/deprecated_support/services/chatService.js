import api from './api';

const chatService = {
  // Get all chats for the current user
  getChats: async () => {
    try {
      const response = await api.get('/api/support/chats');
      return response.data;
    } catch (error) {
      console.error('Error fetching chats:', error);
      throw error;
    }
  },

  // Get a single chat by ID
  getChat: async (chatId) => {
    try {
      const response = await api.get(`/api/support/chats/${chatId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching chat ${chatId}:`, error);
      throw error;
    }
  },

  // Create a new chat
  createChat: async (participantIds = []) => {
    try {
      const response = await api.post('/api/support/chats', { participants: participantIds });
      return response.data;
    } catch (error) {
      console.error('Error creating chat:', error);
      throw error;
    }
  },

  // Send a message in a chat
  sendMessage: async (chatId, content) => {
    try {
      const response = await api.post(`/api/support/chats/${chatId}/messages`, { content });
      return response.data;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  },

  // Mark messages as read
  markAsRead: async (chatId, messageIds) => {
    try {
      const response = await api.patch(`/api/support/chats/${chatId}/read`, { messageIds });
      return response.data;
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  },

  // Get unread message count
  getUnreadCount: async () => {
    try {
      const response = await api.get('/api/support/chats/unread-count');
      return response.data.count;
    } catch (error) {
      console.error('Error getting unread count:', error);
      throw error;
    }
  },

  // Search for users to start a chat with
  searchUsers: async (query) => {
    try {
      const response = await api.get('/api/users/search', { params: { q: query } });
      return response.data;
    } catch (error) {
      console.error('Error searching users:', error);
      throw error;
    }
  },

  // Upload a file for a chat
  uploadFile: async (chatId, file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await api.post(`/api/support/chats/${chatId}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  },

  // Get chat history with pagination
  getChatHistory: async (chatId, page = 1, limit = 20) => {
    try {
      const response = await api.get(`/api/support/chats/${chatId}/history`, {
        params: { page, limit },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching chat history:', error);
      throw error;
    }
  },

  // Delete a chat
  deleteChat: async (chatId) => {
    try {
      const response = await api.delete(`/api/support/chats/${chatId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting chat:', error);
      throw error;
    }
  },

  // Report a message
  reportMessage: async (chatId, messageId, reason) => {
    try {
      const response = await api.post(`/api/support/chats/${chatId}/report`, {
        messageId,
        reason,
      });
      return response.data;
    } catch (error) {
      console.error('Error reporting message:', error);
      throw error;
    }
  },

  // Get chat participants
  getParticipants: async (chatId) => {
    try {
      const response = await api.get(`/api/support/chats/${chatId}/participants`);
      return response.data;
    } catch (error) {
      console.error('Error fetching participants:', error);
      throw error;
    }
  },

  // Add participant to a chat
  addParticipant: async (chatId, userId) => {
    try {
      const response = await api.post(`/api/support/chats/${chatId}/participants`, { userId });
      return response.data;
    } catch (error) {
      console.error('Error adding participant:', error);
      throw error;
    }
  },

  // Remove participant from a chat
  removeParticipant: async (chatId, userId) => {
    try {
      const response = await api.delete(`/api/support/chats/${chatId}/participants/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error removing participant:', error);
      throw error;
    }
  },
};

export default chatService;
