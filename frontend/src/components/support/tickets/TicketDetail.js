import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { 
  Box, 
  Typography, 
  Paper, 
  Chip, 
  Button, 
  Divider, 
  TextField, 
  Avatar, 
  List, 
  ListItem, 
  ListItemAvatar, 
  ListItemText, 
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { 
  ArrowBack as ArrowBackIcon,
  Send as SendIcon,
  AttachFile as AttachFileIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Error as ErrorIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { useAuth } from '../../../contexts/AuthContext';
import { useSocket } from '../../../contexts/SocketContext';
import ticketService from '../../../services/ticketService';

const statusOptions = [
  { value: 'open', label: 'Open', icon: <PendingIcon color="info" /> },
  { value: 'in-progress', label: 'In Progress', icon: <PendingIcon color="primary" /> },
  { value: 'pending', label: 'Pending', icon: <PendingIcon color="warning" /> },
  { value: 'resolved', label: 'Resolved', icon: <CheckCircleIcon color="success" /> },
  { value: 'closed', label: 'Closed', icon: <CheckCircleIcon color="action" /> }
];

const priorityColors = {
  low: 'success',
  medium: 'warning',
  high: 'error',
  critical: 'error'
};

const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, isConnected } = useSocket();
  
  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [file, setFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filePreview, setFilePreview] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Fetch ticket and messages
  useEffect(() => {
    const fetchTicketData = async () => {
      try {
        setLoading(true);
        const [ticketData, messagesData] = await Promise.all([
          ticketService.getTicket(id),
          ticketService.getTicketMessages(id)
        ]);
        
        setTicket(ticketData);
        setMessages(messagesData);
      } catch (err) {
        console.error('Error fetching ticket data:', err);
        setError('Failed to load ticket. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchTicketData();

    // Set up socket listeners for real-time updates
    if (socket && isConnected) {
      const handleNewMessage = (message) => {
        if (message.ticketId === id) {
          setMessages(prev => [...prev, message]);
          // Auto-scroll to bottom
          setTimeout(() => {
            const messagesContainer = document.getElementById('messages-container');
            if (messagesContainer) {
              messagesContainer.scrollTop = messagesContainer.scrollHeight;
            }
          }, 100);
        }
      };

      const handleStatusUpdate = (update) => {
        if (update.ticketId === id) {
          setTicket(prev => ({
            ...prev,
            status: update.status,
            updatedAt: new Date().toISOString()
          }));
        }
      };

      socket.on('ticket:message', handleNewMessage);
      socket.on('ticket:status-update', handleStatusUpdate);

      // Join ticket room for real-time updates
      socket.emit('join:ticket', { ticketId: id });

      return () => {
        socket.off('ticket:message', handleNewMessage);
        socket.off('ticket:status-update', handleStatusUpdate);
        socket.emit('leave:ticket', { ticketId: id });
      };
    }
  }, [id, socket, isConnected]);

  // Handle status change
  const handleStatusChange = async (event) => {
    const newStatus = event.target.value;
    try {
      await ticketService.updateTicketStatus(id, newStatus);
      setTicket(prev => ({
        ...prev,
        status: newStatus,
        updatedAt: new Date().toISOString()
      }));
      
      // Emit status update event
      if (socket && isConnected) {
        socket.emit('ticket:status-update', {
          ticketId: id,
          status: newStatus,
          updatedBy: user.id,
          timestamp: new Date().toISOString()
        });
      }
    } catch (err) {
      console.error('Error updating ticket status:', err);
      // Handle error (show toast)
    }
  };

  // Handle file selection
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setFilePreview(URL.createObjectURL(selectedFile));
    }
  };

  // Remove selected file
  const removeFile = () => {
    setFile(null);
    setFilePreview(null);
    // Reset file input
    const fileInput = document.getElementById('file-upload');
    if (fileInput) fileInput.value = '';
  };

  // Handle message submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() && !file) return;

    try {
      setIsSubmitting(true);
      
      let attachment = null;
      if (file) {
        // Upload file first if exists
        attachment = await ticketService.uploadAttachment(id, file);
      }

      // Send message
      const message = {
        content: newMessage,
        attachment: attachment ? attachment.url : null,
        attachmentName: file ? file.name : null
      };

      const response = await ticketService.addMessage(id, message);
      
      // Clear form
      setNewMessage('');
      removeFile();
      
      // Emit message event
      if (socket && isConnected) {
        socket.emit('ticket:message', {
          ...response,
          sender: user,
          createdAt: new Date().toISOString()
        });
      }
    } catch (err) {
      console.error('Error sending message:', err);
      // Handle error (show toast)
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle ticket deletion
  const handleDeleteTicket = async () => {
    try {
      await ticketService.deleteTicket(id);
      navigate('/support/tickets');
      // Show success message
    } catch (err) {
      console.error('Error deleting ticket:', err);
      // Handle error (show toast)
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        {error}
      </Alert>
    );
  }

  if (!ticket) {
    return (
      <Alert severity="warning" sx={{ mb: 3 }}>
        Ticket not found
      </Alert>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ mr: 2 }}
        >
          Back
        </Button>
        
        <Box display="flex" gap={2}>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={ticket.status}
              onChange={handleStatusChange}
              label="Status"
              disabled={ticket.status === 'closed'}
            >
              {statusOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  <Box display="flex" alignItems="center" gap={1}>
                    {option.icon}
                    {option.label}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          {user.role === 'admin' && (
            <Button
              color="error"
              variant="outlined"
              onClick={() => setDeleteDialogOpen(true)}
            >
              Delete Ticket
            </Button>
          )}
        </Box>
      </Box>

      {/* Ticket Info */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Box>
            <Typography variant="h5" component="h1" gutterBottom>
              {ticket.subject}
            </Typography>
            <Box display="flex" gap={2} flexWrap="wrap" mb={2}>
              <Chip 
                label={ticket.status} 
                color={ticket.status === 'open' ? 'primary' : 
                       ticket.status === 'in-progress' ? 'info' :
                       ticket.status === 'pending' ? 'warning' :
                       ticket.status === 'resolved' ? 'success' : 'default'}
                size="small"
                variant="outlined"
              />
              <Chip 
                label={ticket.priority} 
                color={priorityColors[ticket.priority] || 'default'}
                size="small"
              />
              <Chip 
                label={ticket.category} 
                variant="outlined"
                size="small"
              />
            </Box>
          </Box>
          <Typography variant="body2" color="textSecondary">
            Ticket #{ticket.ticketId}
          </Typography>
        </Box>

        <Typography variant="body1" paragraph>
          {ticket.description}
        </Typography>

        <Divider sx={{ my: 2 }} />

        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="caption" color="textSecondary">
              Created by {ticket.createdBy?.name || 'Unknown'} • {format(new Date(ticket.createdAt), 'MMM d, yyyy h:mm a')}
            </Typography>
          </Box>
          <Typography variant="caption" color="textSecondary">
            Last updated: {format(new Date(ticket.updatedAt), 'MMM d, yyyy h:mm a')}
          </Typography>
        </Box>
      </Paper>

      {/* Messages */}
      <Typography variant="h6" gutterBottom>
        Conversation
      </Typography>
      
      <Paper 
        id="messages-container"
        variant="outlined" 
        sx={{ 
          p: 2, 
          mb: 3, 
          maxHeight: '50vh', 
          overflowY: 'auto',
          bgcolor: 'background.paper'
        }}
      >
        {messages.length === 0 ? (
          <Box textAlign="center" py={4} color="text.secondary">
            <Typography>No messages yet. Start the conversation!</Typography>
          </Box>
        ) : (
          <List>
            {messages.map((message) => (
              <React.Fragment key={message._id}>
                <ListItem alignItems="flex-start" sx={{ py: 2 }}>
                  <ListItemAvatar>
                    <Avatar 
                      alt={message.sender?.name || 'User'} 
                      src={message.sender?.avatar}
                    >
                      {message.sender?.name?.charAt(0) || 'U'}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="subtitle2" component="span">
                          {message.sender?.name || 'Unknown User'}
                          {message.sender?._id === user.id && (
                            <Chip 
                              label="You" 
                              size="small" 
                              sx={{ ml: 1, height: 18 }} 
                            />
                          )}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {format(new Date(message.createdAt), 'MMM d, yyyy h:mm a')}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography
                          component="span"
                          variant="body2"
                          color="text.primary"
                          sx={{ whiteSpace: 'pre-line' }}
                        >
                          {message.content}
                        </Typography>
                        {message.attachment && (
                          <Box mt={1}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<AttachFileIcon />}
                              href={message.attachment}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {message.attachmentName || 'View Attachment'}
                            </Button>
                          </Box>
                        )}
                      </Box>
                    }
                  />
                </ListItem>
                <Divider variant="inset" component="li" />
              </React.Fragment>
            ))}
          </List>
        )}
      </Paper>

      {/* Message Input */}
      <Paper component="form" onSubmit={handleSubmit} sx={{ p: 2 }}>
        {filePreview && (
          <Box mb={2} position="relative" display="inline-block">
            <Paper 
              variant="outlined" 
              sx={{ 
                p: 1, 
                pr: 4,
                display: 'inline-flex',
                alignItems: 'center',
                position: 'relative'
              }}
            >
              <AttachFileIcon sx={{ mr: 1 }} />
              <Typography variant="body2">
                {file.name} ({(file.size / 1024).toFixed(1)} KB)
              </Typography>
              <IconButton 
                size="small" 
                onClick={removeFile}
                sx={{ position: 'absolute', right: 0, top: 0 }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Paper>
          </Box>
        )}
        
        <Box display="flex" gap={1}>
          <input
            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
            id="file-upload"
            type="file"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <label htmlFor="file-upload">
            <Button
              component="span"
              variant="outlined"
              size="small"
              sx={{ minWidth: 'auto' }}
            >
              <AttachFileIcon />
            </Button>
          </label>
          
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            disabled={isSubmitting}
            multiline
            maxRows={4}
            size="small"
          />
          
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={(!newMessage.trim() && !file) || isSubmitting}
            startIcon={isSubmitting ? <CircularProgress size={20} /> : <SendIcon />}
          >
            {isSubmitting ? 'Sending...' : 'Send'}
          </Button>
        </Box>
      </Paper>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Ticket?</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this ticket? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleDeleteTicket} 
            color="error"
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TicketDetail;
