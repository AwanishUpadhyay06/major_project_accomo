import api from './api';

const ticketService = {
  // Get all tickets with optional filters
  getTickets: async (filters = {}) => {
    try {
      const response = await api.get('/api/support/tickets', { params: filters });
      return response.data;
    } catch (error) {
      console.error('Error fetching tickets:', error);
      throw error;
    }
  },

  // Get a single ticket by ID
  getTicket: async (ticketId) => {
    try {
      const response = await api.get(`/api/support/tickets/${ticketId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching ticket ${ticketId}:`, error);
      throw error;
    }
  },

  // Create a new ticket
  createTicket: async (ticketData) => {
    try {
      const response = await api.post('/api/support/tickets', ticketData);
      return response.data;
    } catch (error) {
      console.error('Error creating ticket:', error);
      throw error;
    }
  },

  // Update ticket status
  updateTicketStatus: async (ticketId, status) => {
    try {
      const response = await api.patch(`/api/support/tickets/${ticketId}/status`, { status });
      return response.data;
    } catch (error) {
      console.error(`Error updating ticket ${ticketId} status:`, error);
      throw error;
    }
  },

  // Add a message to a ticket
  addMessage: async (ticketId, message) => {
    try {
      const response = await api.post(`/api/support/tickets/${ticketId}/messages`, message);
      return response.data;
    } catch (error) {
      console.error(`Error adding message to ticket ${ticketId}:`, error);
      throw error;
    }
  },

  // Get all messages for a ticket
  getTicketMessages: async (ticketId) => {
    try {
      const response = await api.get(`/api/support/tickets/${ticketId}/messages`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching messages for ticket ${ticketId}:`, error);
      throw error;
    }
  },

  // Upload an attachment
  uploadAttachment: async (ticketId, file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await api.post(
        `/api/support/tickets/${ticketId}/attachments`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      
      return response.data;
    } catch (error) {
      console.error(`Error uploading attachment for ticket ${ticketId}:`, error);
      throw error;
    }
  },

  // Delete a ticket
  deleteTicket: async (ticketId) => {
    try {
      const response = await api.delete(`/api/support/tickets/${ticketId}`);
      return response.data;
    } catch (error) {
      console.error(`Error deleting ticket ${ticketId}:`, error);
      throw error;
    }
  },

  // Get ticket statistics
  getTicketStats: async () => {
    try {
      const response = await api.get('/api/support/tickets/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching ticket statistics:', error);
      throw error;
    }
  },

  // Assign ticket to support agent
  assignTicket: async (ticketId, agentId) => {
    try {
      const response = await api.patch(`/api/support/tickets/${ticketId}/assign`, { agentId });
      return response.data;
    } catch (error) {
      console.error(`Error assigning ticket ${ticketId}:`, error);
      throw error;
    }
  },

  // Add internal note to ticket
  addInternalNote: async (ticketId, note) => {
    try {
      const response = await api.post(`/api/support/tickets/${ticketId}/notes`, { note });
      return response.data;
    } catch (error) {
      console.error(`Error adding note to ticket ${ticketId}:`, error);
      throw error;
    }
  },

  // Get ticket categories
  getCategories: async () => {
    try {
      const response = await api.get('/api/support/categories');
      return response.data;
    } catch (error) {
      console.error('Error fetching ticket categories:', error);
      throw error;
    }
  },

  // Search tickets
  searchTickets: async (query) => {
    try {
      const response = await api.get('/api/support/tickets/search', { params: { q: query } });
      return response.data;
    } catch (error) {
      console.error('Error searching tickets:', error);
      throw error;
    }
  },
};

export default ticketService;
