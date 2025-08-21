import React from 'react';
import { Container, Box, Tabs, Tab, useMediaQuery, useTheme } from '@mui/material';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TicketList from '../../components/support/tickets/TicketList';
import TicketStats from '../../components/support/tickets/TicketStats';
import { useAuth } from '../../contexts/AuthContext';

const TicketsPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // Get the current tab from the URL
  const getCurrentTab = () => {
    const path = location.pathname;
    if (path.includes('/tickets/new')) return 1;
    if (path.includes('/faq')) return 2;
    if (path.includes('/tickets/')) return 3; // For individual ticket view
    return 0; // Default to list view
  };

  const handleTabChange = (event, newValue) => {
    switch (newValue) {
      case 0:
        navigate('/support/tickets');
        break;
      case 1:
        navigate('/support/tickets/new');
        break;
      case 2:
        navigate('/support/faq');
        break;
      default:
        navigate('/support/tickets');
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Helmet>
        <title>Support Tickets | Accommodation Finder</title>
      </Helmet>

      <Box mb={4}>
        <Tabs
          value={getCurrentTab()}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant={isMobile ? 'fullWidth' : 'standard'}
          centered={!isMobile}
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            mb: 3
          }}
        >
          <Tab label="My Tickets" />
          <Tab label="New Ticket" />
          <Tab label="FAQ" />
        </Tabs>

        {/* Show stats only on the main tickets page */}
        {getCurrentTab() === 0 && location.pathname === '/support/tickets' && (
          <TicketStats />
        )}

        {/* Render the appropriate child route */}
        <Outlet />
        
        {/* Show TicketList only on the main tickets page */}
        {getCurrentTab() === 0 && location.pathname === '/support/tickets' && (
          <TicketList />
        )}
      </Box>
    </Container>
  );
};

export default TicketsPage;
