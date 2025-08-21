import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Container, Box, Typography, Button } from '@mui/material';
import ChatContainer from '../../components/support/chat/ChatContainer';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const ChatPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (!user) {
      navigate('/login', { state: { from: '/support/chat' } });
    }
  }, [user, navigate]);

  if (!user) {
    return null; // Or a loading spinner
  }

  return (
    <>
      <Helmet>
        <title>Support Chat | Accommodation Finder</title>
        <meta name="description" content="Get help and support from our team" />
      </Helmet>

      <Box sx={{
        backgroundColor: 'background.default',
        minHeight: '100vh',
        py: 4
      }}>
        <Container maxWidth="xl">
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
              Support Center
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Our team is here to help you with any questions or issues you may have.
            </Typography>
          </Box>

          <Box sx={{
            backgroundColor: 'background.paper',
            borderRadius: 2,
            boxShadow: 1,
            overflow: 'hidden',
            height: 'calc(100vh - 200px)',
            minHeight: '600px',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <ChatContainer />
          </Box>

          <Box sx={{
            mt: 4,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2,
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center'
          }}>
            <Typography variant="body2" color="text.secondary">
              Can't find what you're looking for?
            </Typography>
            <Button 
              variant="outlined" 
              color="primary"
              onClick={() => navigate('/support/faq')}
            >
              Visit Help Center
            </Button>
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default ChatPage;
