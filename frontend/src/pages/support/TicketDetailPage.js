import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Paper, Button, CircularProgress } from '@mui/material';
import TicketDetail from '../../components/support/tickets/TicketDetail';

const TicketDetailPage = () => {
  const { ticketId } = useParams();
  const navigate = useNavigate();

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h1">
          Ticket #{ticketId}
        </Typography>
        <Button
          variant="outlined"
          onClick={() => navigate('/support/tickets')}
        >
          Back to Tickets
        </Button>
      </Box>
      <Paper sx={{ p: 3, mb: 3 }}>
        <TicketDetail ticketId={ticketId} />
      </Paper>
    </Box>
  );
};

export default TicketDetailPage;
