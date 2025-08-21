import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper, 
  Chip, 
  Button, 
  Box, 
  TextField, 
  InputAdornment,
  IconButton,
  Tooltip,
  Typography,
  Checkbox,
  TablePagination,
  TableSortLabel,
  LinearProgress,
  CircularProgress,
  Backdrop
} from '@mui/material';
import { 
  Search as SearchIcon, 
  FilterList as FilterListIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import { useAuth } from '../../../contexts/AuthContext';
import ticketService from '../../../services/ticketService';
import TicketAdminTools from './TicketAdminTools';

const statusColors = {
  open: 'primary',
  'in-progress': 'info',
  pending: 'warning',
  resolved: 'success',
  closed: 'default'
};

const priorityColors = {
  low: 'success',
  medium: 'warning',
  high: 'error',
  critical: 'error'
};

const TicketList = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    category: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTickets, setSelectedTickets] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalTickets, setTotalTickets] = useState(0);
  const [orderBy, setOrderBy] = useState('updatedAt');
  const [order, setOrder] = useState('desc');
  
  const { user } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  // Handle sort request
  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  // Handle select all click
  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = tickets.map((ticket) => ticket._id);
      setSelectedTickets(newSelecteds);
      return;
    }
    setSelectedTickets([]);
  };

  // Handle row selection
  const handleSelectTicket = (event, id) => {
    const selectedIndex = selectedTickets.indexOf(id);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedTickets, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selectedTickets.slice(1));
    } else if (selectedIndex === selectedTickets.length - 1) {
      newSelected = newSelected.concat(selectedTickets.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selectedTickets.slice(0, selectedIndex),
        selectedTickets.slice(selectedIndex + 1),
      );
    }

    setSelectedTickets(newSelected);
  };

  // Check if a ticket is selected
  const isSelected = (id) => selectedTickets.indexOf(id) !== -1;

  // Handle page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
    fetchTickets(newPage, rowsPerPage, orderBy, order);
  };

  // Handle rows per page change
  const handleChangeRowsPerPage = (event) => {
    const newRowsPerPage = parseInt(event.target.value, 10);
    setRowsPerPage(newRowsPerPage);
    setPage(0);
    fetchTickets(0, newRowsPerPage, orderBy, order);
  };

  // Fetch tickets with pagination and sorting
  const fetchTickets = async (page = 0, limit = rowsPerPage, sortBy = orderBy, sortOrder = order) => {
    try {
      setLoading(true);
      const { tickets: ticketData, total } = await ticketService.getTickets({
        search: searchTerm,
        status: filters.status,
        priority: filters.priority,
        category: filters.category,
        page: page + 1,
        limit,
        sortBy,
        sortOrder
      });
      
      setTickets(ticketData);
      setTotalTickets(total);
      setSelectedTickets([]); // Clear selection on new fetch
    } catch (error) {
      console.error('Error fetching tickets:', error);
      enqueueSnackbar('Failed to load tickets', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch and when dependencies change
  useEffect(() => {
    fetchTickets(page, rowsPerPage, orderBy, order);
  }, [searchTerm, filters, orderBy, order]);

  // Handle status update
  const handleStatusUpdate = async (ticketId, newStatus) => {
    try {
      await ticketService.updateTicketStatus(ticketId, newStatus);
      // Refresh tickets after update
      fetchTickets();
    } catch (error) {
      console.error('Error updating ticket status:', error);
      // Handle error
    }
  };

  // Toggle filter panel
  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };

  // Handle filter change
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
    setPage(0); // Reset to first page when filters change
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      status: '',
      priority: '',
      category: ''
    });
    setPage(0);
  };

  // Handle bulk status update
  const handleBulkStatusUpdate = async (ticketIds, status) => {
    await withProcessing(async () => {
      try {
        await Promise.all(
          ticketIds.map(id => ticketService.updateTicketStatus(id, status))
        );
        enqueueSnackbar(`Updated status for ${ticketIds.length} tickets`, { variant: 'success' });
        fetchTickets(page, rowsPerPage, orderBy, order);
      } catch (error) {
        console.error('Error updating ticket statuses:', error);
        enqueueSnackbar('Failed to update ticket statuses', { variant: 'error' });
      }
    });
  };

  // Handle ticket assignment
  const handleBulkAssign = async (ticketIds, assigneeId) => {
    await withProcessing(async () => {
      try {
        await Promise.all(
          ticketIds.map(id => ticketService.assignTicket(id, assigneeId))
        );
        enqueueSnackbar(`Assigned ${ticketIds.length} tickets`, { variant: 'success' });
        fetchTickets(page, rowsPerPage, orderBy, order);
      } catch (error) {
        console.error('Error assigning tickets:', error);
        enqueueSnackbar('Failed to assign tickets', { variant: 'error' });
      }
    });
  };

  // Handle adding notes to tickets
  const handleAddNote = async (ticketIds, note, isInternal) => {
    await withProcessing(async () => {
      try {
        await Promise.all(
          ticketIds.map(id => 
            ticketService.addInternalNote(id, { 
              content: note, 
              isInternal 
            })
          )
        );
        enqueueSnackbar(`Added note to ${ticketIds.length} tickets`, { variant: 'success' });
        fetchTickets(page, rowsPerPage, orderBy, order);
      } catch (error) {
        console.error('Error adding notes:', error);
        enqueueSnackbar('Failed to add notes', { variant: 'error' });
      }
    });
  };

  // Handle bulk delete
  const handleBulkDelete = async (ticketIds) => {
    await withProcessing(async () => {
      try {
        await Promise.all(ticketIds.map(id => ticketService.deleteTicket(id)));
        enqueueSnackbar(`Deleted ${ticketIds.length} tickets`, { variant: 'success' });
        fetchTickets(page, rowsPerPage, orderBy, order);
      } catch (error) {
        console.error('Error deleting tickets:', error);
        enqueueSnackbar('Failed to delete tickets', { variant: 'error' });
      }
    });
  };

  // Render sort direction indicator
  const renderSortDirection = (column) => {
    if (orderBy !== column) return null;
    return order === 'asc' ? <ArrowUpwardIcon fontSize="small" /> : <ArrowDownwardIcon fontSize="small" />;
  };

  // Show loading overlay when performing bulk actions
  const [isProcessing, setIsProcessing] = useState(false);

  // Wrap bulk actions to show loading state
  const withProcessing = async (action) => {
    try {
      setIsProcessing(true);
      await action();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Box sx={{ width: '100%', position: 'relative' }}>
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        mb: 3
      }}>
        <Typography variant="h5" component="h2">
          Support Tickets
        </Typography>
        <Box>
          <Button 
            variant="contained" 
            color="primary" 
            startIcon={<AddIcon />}
            component={Link}
            to="/support/tickets/new"
            sx={{ ml: 1 }}
          >
            New Ticket
          </Button>
        </Box>
      </Box>

      {/* Admin Tools for Bulk Actions */}
      <TicketAdminTools
        selectedTickets={selectedTickets}
        onUpdate={handleBulkStatusUpdate}
        onAssign={handleBulkAssign}
        onAddNote={handleAddNote}
        onBulkStatusChange={handleBulkStatusUpdate}
        onDelete={handleBulkDelete}
      />

      {/* Search and Filter Bar */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search tickets..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        <Tooltip title="Filters">
          <IconButton 
            onClick={toggleFilters}
            color={showFilters ? 'primary' : 'default'}
          >
            <FilterListIcon />
          </IconButton>
        </Tooltip>
        <IconButton onClick={fetchTickets}>
          <RefreshIcon />
        </IconButton>
      </Box>

      {/* Filter Panel */}
      {showFilters && (
        <Paper sx={{ p: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField
              select
              label="Status"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              SelectProps={{ native: true }}
              variant="outlined"
              size="small"
              sx={{ minWidth: 150 }}
            >
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </TextField>
            
            <TextField
              select
              label="Priority"
              name="priority"
              value={filters.priority}
              onChange={handleFilterChange}
              SelectProps={{ native: true }}
              variant="outlined"
              size="small"
              sx={{ minWidth: 150 }}
            >
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </TextField>
            
            <TextField
              select
              label="Category"
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
              SelectProps={{ native: true }}
              variant="outlined"
              size="small"
              sx={{ minWidth: 150 }}
            >
              <option value="">All Categories</option>
              <option value="billing">Billing</option>
              <option value="technical">Technical</option>
              <option value="account">Account</option>
              <option value="general">General</option>
            </TextField>
            
            <Button onClick={clearFilters} sx={{ ml: 'auto' }}>
              Clear Filters
            </Button>
          </Box>
        </Paper>
      )}

      {/* Tickets Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  color="primary"
                  indeterminate={selectedTickets.length > 0 && selectedTickets.length < tickets.length}
                  checked={tickets.length > 0 && selectedTickets.length === tickets.length}
                  onChange={handleSelectAllClick}
                  inputProps={{ 'aria-label': 'select all tickets' }}
                />
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'ticketId'}
                  direction={orderBy === 'ticketId' ? order : 'asc'}
                  onClick={() => handleRequestSort('ticketId')}
                >
                  Ticket ID
                  {renderSortDirection('ticketId')}
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'subject'}
                  direction={orderBy === 'subject' ? order : 'asc'}
                  onClick={() => handleRequestSort('subject')}
                >
                  Subject
                  {renderSortDirection('subject')}
                </TableSortLabel>
              </TableCell>
              <TableCell>Status</TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'priority'}
                  direction={orderBy === 'priority' ? order : 'asc'}
                  onClick={() => handleRequestSort('priority')}
                >
                  Priority
                  {renderSortDirection('priority')}
                </TableSortLabel>
              </TableCell>
              <TableCell>Category</TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'createdAt'}
                  direction={orderBy === 'createdAt' ? order : 'desc'}
                  onClick={() => handleRequestSort('createdAt')}
                >
                  Created
                  {renderSortDirection('createdAt')}
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'updatedAt'}
                  direction={orderBy === 'updatedAt' ? order : 'desc'}
                  onClick={() => handleRequestSort('updatedAt')}
                >
                  Last Updated
                  {renderSortDirection('updatedAt')}
                </TableSortLabel>
              </TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 3 }}>
                  <Box display="flex" flexDirection="column" alignItems="center">
                    <CircularProgress size={24} sx={{ mb: 1 }} />
                    <Typography>Loading tickets...</Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : tickets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 3 }}>
                  <Typography variant="body1" color="textSecondary" gutterBottom>
                    No tickets found
                  </Typography>
                  <Button 
                    component={Link} 
                    to="/support/tickets/new"
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                  >
                    Create New Ticket
                  </Button>
                </TableCell>
              </TableRow>
            ) : (
              tickets.map((ticket) => {
                const isItemSelected = isSelected(ticket._id);
                const labelId = `ticket-${ticket._id}`;
                
                return (
                  <TableRow 
                    key={ticket._id} 
                    hover
                    role="checkbox"
                    aria-checked={isItemSelected}
                    selected={isItemSelected}
                    onClick={(event) => handleSelectTicket(event, ticket._id)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        color="primary"
                        checked={isItemSelected}
                        inputProps={{ 'aria-labelledby': labelId }}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </TableCell>
                    <TableCell component="th" id={labelId} scope="row">
                      <Typography variant="body2" color="primary">
                        #{ticket.ticketId}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="subtitle2" component="div" noWrap>
                          {ticket.subject}
                        </Typography>
                        <Typography variant="body2" color="textSecondary" noWrap>
                          {ticket.description.substring(0, 60)}{ticket.description.length > 60 ? '...' : ''}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={ticket.status.replace('-', ' ')} 
                        color={statusColors[ticket.status] || 'default'}
                        size="small"
                        variant={isItemSelected ? 'filled' : 'outlined'}
                        sx={{ 
                          textTransform: 'capitalize',
                          minWidth: 100,
                          '& .MuiChip-label': {
                            px: 1,
                            fontWeight: 500
                          }
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={ticket.priority} 
                        color={priorityColors[ticket.priority] || 'default'}
                        size="small"
                        variant={isItemSelected ? 'filled' : 'outlined'}
                        sx={{ 
                          textTransform: 'capitalize',
                          minWidth: 80,
                          '& .MuiChip-label': {
                            px: 1,
                            fontWeight: 500
                          }
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={ticket.category}
                        size="small"
                        variant={isItemSelected ? 'filled' : 'outlined'}
                        color="default"
                      />
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2">
                          {format(new Date(ticket.createdAt), 'MMM d, yyyy')}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {format(new Date(ticket.createdAt), 'h:mm a')}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2">
                          {format(new Date(ticket.updatedAt), 'MMM d, yyyy')}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {format(new Date(ticket.updatedAt), 'h:mm a')}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Button 
                        component={Link}
                        to={`/support/tickets/${ticket._id}`}
                        size="small"
                        variant="outlined"
                        onClick={(e) => e.stopPropagation()}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
      
      {/* Pagination */}
      <TablePagination
        rowsPerPageOptions={[10, 25, 50, 100]}
        component="div"
        count={totalTickets}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{
          '& .MuiTablePagination-toolbar': {
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 1,
            p: 1
          },
          '& .MuiTablePagination-actions': {
            margin: 0
          }
        }}
      />
      
      {/* Loading Overlay */}
      <Backdrop
        sx={{
          color: '#fff',
          zIndex: (theme) => theme.zIndex.drawer + 1,
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2
        }}
        open={isProcessing}
      >
        <CircularProgress color="inherit" />
        <Typography variant="h6" color="inherit">
          Processing {selectedTickets.length} tickets...
        </Typography>
      </Backdrop>
    </Box>
  );
};

export default TicketList;
