import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Button, 
  Menu, 
  MenuItem, 
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  ListItemIcon,
  Avatar,
  Divider,
  Chip,
  Typography,
  Paper,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Assignment as AssignmentIcon,
  PersonAdd as PersonAddIcon,
  NoteAdd as NoteAddIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
  Check as CheckIcon,
  Clear as ClearIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import { format } from 'date-fns';
import ticketService from '../../../services/ticketService';
import userService from '../../../services/userService';

const TicketAdminTools = ({ 
  selectedTickets, 
  onUpdate, 
  onAssign, 
  onAddNote,
  onBulkStatusChange,
  onDelete
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { enqueueSnackbar } = useSnackbar();
  
  // State for assignment dialog
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [assignee, setAssignee] = useState('');
  const [assignees, setAssignees] = useState([]);
  const [loadingAssignees, setLoadingAssignees] = useState(false);
  
  // State for internal notes dialog
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [note, setNote] = useState('');
  const [isNoteInternal, setIsNoteInternal] = useState(true);
  
  // State for bulk status change
  const [statusAnchorEl, setStatusAnchorEl] = useState(null);
  const statusMenuOpen = Boolean(statusAnchorEl);
  
  // State for more actions menu
  const [anchorEl, setAnchorEl] = useState(null);
  const menuOpen = Boolean(anchorEl);

  // Fetch assignable staff members
  useEffect(() => {
    const fetchAssignees = async () => {
      try {
        setLoadingAssignees(true);
        const data = await userService.getStaffMembers();
        setAssignees(data);
      } catch (error) {
        console.error('Error fetching assignees:', error);
        enqueueSnackbar('Failed to load staff members', { variant: 'error' });
      } finally {
        setLoadingAssignees(false);
      }
    };

    if (assignDialogOpen) {
      fetchAssignees();
    }
  }, [assignDialogOpen, enqueueSnackbar]);

  // Handle bulk status change
  const handleStatusMenuOpen = (event) => {
    setStatusAnchorEl(event.currentTarget);
  };

  const handleStatusMenuClose = () => {
    setStatusAnchorEl(null);
  };

  const handleBulkStatusChange = async (status) => {
    try {
      await onBulkStatusChange(selectedTickets, status);
      enqueueSnackbar(`Updated status for ${selectedTickets.length} tickets`, { variant: 'success' });
    } catch (error) {
      console.error('Error updating ticket statuses:', error);
      enqueueSnackbar('Failed to update ticket statuses', { variant: 'error' });
    } finally {
      handleStatusMenuClose();
    }
  };

  // Handle assignment
  const handleAssignClick = () => {
    setAssignee('');
    setAssignDialogOpen(true);
  };

  const handleAssign = async () => {
    if (!assignee) return;
    
    try {
      await onAssign(selectedTickets, assignee);
      enqueueSnackbar(`Assigned ${selectedTickets.length} tickets`, { variant: 'success' });
      setAssignDialogOpen(false);
    } catch (error) {
      console.error('Error assigning tickets:', error);
      enqueueSnackbar('Failed to assign tickets', { variant: 'error' });
    }
  };

  // Handle internal notes
  const handleAddNoteClick = () => {
    setNote('');
    setIsNoteInternal(true);
    setNoteDialogOpen(true);
  };

  const handleAddNote = async () => {
    if (!note.trim()) return;
    
    try {
      await onAddNote(selectedTickets, note, isNoteInternal);
      enqueueSnackbar(`Added note to ${selectedTickets.length} tickets`, { variant: 'success' });
      setNoteDialogOpen(false);
    } catch (error) {
      console.error('Error adding note:', error);
      enqueueSnackbar('Failed to add note', { variant: 'error' });
    }
  };

  // Handle ticket deletion
  const handleDeleteClick = () => {
    if (window.confirm(`Are you sure you want to delete ${selectedTickets.length} tickets? This action cannot be undone.`)) {
      onDelete(selectedTickets);
    }
  };

  // Menu handlers
  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const selectedCount = selectedTickets.length;
  const isSingleTicket = selectedCount === 1;

  if (selectedCount === 0) return null;

  return (
    <Box sx={{ mb: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
      <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
        {selectedCount} {isSingleTicket ? 'ticket' : 'tickets'} selected
      </Typography>
      
      {/* Bulk Status Change */}
      <Button
        variant="outlined"
        size="small"
        onClick={handleStatusMenuOpen}
        startIcon={<AssignmentIcon />}
      >
        Change Status
      </Button>
      <Menu
        anchorEl={statusAnchorEl}
        open={statusMenuOpen}
        onClose={handleStatusMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        <MenuItem onClick={() => handleBulkStatusChange('open')}>
          <Box display="flex" alignItems="center" width="100%">
            <Chip label="Open" size="small" color="primary" variant="outlined" sx={{ mr: 1 }} />
            <Typography>Mark as Open</Typography>
          </Box>
        </MenuItem>
        <MenuItem onClick={() => handleBulkStatusChange('in-progress')}>
          <Box display="flex" alignItems="center" width="100%">
            <Chip label="In Progress" size="small" color="info" variant="outlined" sx={{ mr: 1 }} />
            <Typography>Mark as In Progress</Typography>
          </Box>
        </MenuItem>
        <MenuItem onClick={() => handleBulkStatusChange('pending')}>
          <Box display="flex" alignItems="center" width="100%">
            <Chip label="Pending" size="small" color="warning" variant="outlined" sx={{ mr: 1 }} />
            <Typography>Mark as Pending</Typography>
          </Box>
        </MenuItem>
        <MenuItem onClick={() => handleBulkStatusChange('resolved')}>
          <Box display="flex" alignItems="center" width="100%">
            <Chip label="Resolved" size="small" color="success" variant="outlined" sx={{ mr: 1 }} />
            <Typography>Mark as Resolved</Typography>
          </Box>
        </MenuItem>
        <MenuItem onClick={() => handleBulkStatusChange('closed')}>
          <Box display="flex" alignItems="center" width="100%">
            <Chip label="Closed" size="small" color="default" variant="outlined" sx={{ mr: 1 }} />
            <Typography>Mark as Closed</Typography>
          </Box>
        </MenuItem>
      </Menu>
      
      {/* Assign Tickets */}
      <Button
        variant="outlined"
        size="small"
        startIcon={<PersonAddIcon />}
        onClick={handleAssignClick}
      >
        {isSingleTicket ? 'Assign' : 'Assign All'}
      </Button>
      
      {/* Add Note */}
      <Button
        variant="outlined"
        size="small"
        startIcon={<NoteAddIcon />}
        onClick={handleAddNoteClick}
      >
        Add Note
      </Button>
      
      {/* More Actions Menu */}
      <Box sx={{ ml: 'auto' }}>
        <IconButton
          size="small"
          onClick={handleMenuOpen}
          aria-label="more actions"
          aria-controls="ticket-actions-menu"
          aria-haspopup="true"
        >
          <MoreVertIcon />
        </IconButton>
        <Menu
          id="ticket-actions-menu"
          anchorEl={anchorEl}
          open={menuOpen}
          onClose={handleMenuClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
        >
          <MenuItem onClick={handleDeleteClick}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" color="error" />
            </ListItemIcon>
            <ListItemText primary="Delete Tickets" primaryTypographyProps={{ color: 'error' }} />
          </MenuItem>
        </Menu>
      </Box>
      
      {/* Assign Tickets Dialog */}
      <Dialog open={assignDialogOpen} onClose={() => setAssignDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>
          {isSingleTicket ? 'Assign Ticket' : `Assign ${selectedCount} Tickets`}
        </DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel id="assignee-label">Assign to</InputLabel>
            <Select
              labelId="assignee-label"
              id="assignee"
              value={assignee}
              label="Assign to"
              onChange={(e) => setAssignee(e.target.value)}
              disabled={loadingAssignees}
            >
              <MenuItem value="">
                <em>Unassigned</em>
              </MenuItem>
              {assignees.map((user) => (
                <MenuItem key={user._id} value={user._id}>
                  <Box display="flex" alignItems="center">
                    <Avatar 
                      src={user.avatar} 
                      alt={user.name}
                      sx={{ width: 24, height: 24, mr: 1, fontSize: '0.75rem' }}
                    >
                      {user.name.charAt(0)}
                    </Avatar>
                    {user.name}
                    {user.role === 'admin' && (
                      <Chip 
                        label="Admin" 
                        size="small" 
                        color="primary" 
                        variant="outlined" 
                        sx={{ ml: 1, height: 20 }} 
                      />
                    )}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          {!isSingleTicket && (
            <Box mt={2}>
              <Typography variant="body2" color="textSecondary">
                This will assign all {selectedCount} selected tickets to the selected staff member.
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleAssign} 
            variant="contained" 
            disabled={!assignee || loadingAssignees}
          >
            Assign
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Add Note Dialog */}
      <Dialog open={noteDialogOpen} onClose={() => setNoteDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>
          {isSingleTicket ? 'Add Note to Ticket' : `Add Note to ${selectedCount} Tickets`}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            id="note"
            label="Note"
            type="text"
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            sx={{ mt: 2 }}
          />
          
          <Box mt={2} display="flex" alignItems="center">
            <Typography variant="body2" sx={{ mr: 2 }}>
              Visibility:
            </Typography>
            <Chip
              label="Internal Note"
              onClick={() => setIsNoteInternal(true)}
              color={isNoteInternal ? "primary" : "default"}
              variant={isNoteInternal ? "filled" : "outlined"}
              size="small"
              sx={{ mr: 1 }}
            />
            <Chip
              label="Customer Visible"
              onClick={() => setIsNoteInternal(false)}
              color={!isNoteInternal ? "primary" : "default"}
              variant={!isNoteInternal ? "filled" : "outlined"}
              size="small"
            />
          </Box>
          
          {!isSingleTicket && (
            <Box mt={2}>
              <Typography variant="body2" color="textSecondary">
                This note will be added to all {selectedCount} selected tickets.
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNoteDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleAddNote} 
            variant="contained" 
            disabled={!note.trim()}
          >
            Add Note
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TicketAdminTools;
