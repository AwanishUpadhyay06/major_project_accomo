import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Paper, Button } from '@mui/material';
import NewTicketForm from '../../components/support/tickets/NewTicketForm';

const NewTicketPage = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    navigate('/support/tickets');
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h1">
          Create New Support Ticket
        </Typography>
        <Button
          variant="outlined"
          onClick={() => navigate('/support/tickets')}
        >
          Back to Tickets
        </Button>
      </Box>
      <Paper sx={{ p: 3 }}>
        <NewTicketForm onSuccess={handleSuccess} />
      </Paper>
    </Box>
  );
};

export default NewTicketPage;
