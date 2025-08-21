import React from 'react';
import { 
  Box, 
  Typography, 
  Grid, 
  Paper, 
  Button
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import ListAltIcon from '@mui/icons-material/ListAlt';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import TranslateIcon from '@mui/icons-material/Translate';

const SupportHome = () => {
  const navigate = useNavigate();

  const supportCards = [
    {
      title: 'Chat with Support',
      description: 'Get immediate help from our support team via live chat',
      icon: <QuestionAnswerIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      path: '/support/chat',
      buttonText: 'Start Chat'
    },
    {
      title: 'My Tickets',
      description: 'View and manage your support tickets',
      icon: <ListAltIcon sx={{ fontSize: 40, color: 'secondary.main' }} />,
      path: '/support/tickets',
      buttonText: 'View Tickets'
    },
    {
      title: 'FAQs',
      description: 'Find answers to common questions',
      icon: <HelpOutlineIcon sx={{ fontSize: 40, color: 'success.main' }} />,
      path: '/support/faq',
      buttonText: 'Browse FAQs'
    },
    {
      title: 'Expert Help',
      description: 'Connect with our certified experts',
      icon: <SupportAgentIcon sx={{ fontSize: 40, color: 'warning.main' }} />,
      path: '/support/experts',
      buttonText: 'Find Experts'
    }
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ 
        textAlign: 'center', 
        mb: 6,
        p: { xs: 3, md: 5 },
        borderRadius: 3,
        color: 'common.white',
        background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
        boxShadow: 2
      }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
          How can we help you today?
        </Typography>
        <Typography variant="body1" sx={{ maxWidth: 700, mx: 'auto', opacity: 0.9 }}>
          Our support team is here to help you with any questions or issues you might have. 
          Choose an option below to get started.
        </Typography>
      </Box>

      <Grid container spacing={3} justifyContent="center">
        {supportCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
            <Paper 
              elevation={0} 
              sx={{ 
                p: 3, 
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                position: 'relative',
                overflow: 'hidden',
                transition: 'transform 0.25s ease, box-shadow 0.25s ease',
                '&:before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 4,
                  background: (theme) => index % 2 === 0 ? theme.palette.primary.main : theme.palette.secondary.main,
                },
                '&:hover': {
                  transform: 'translateY(-6px)',
                  boxShadow: 6
                }
              }}
            >
              <Box sx={{ mb: 2 }}>{card.icon}</Box>
              <Typography variant="h6" component="h2" gutterBottom sx={{ fontWeight: 600 }}>
                {card.title}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2, flexGrow: 1 }}>
                {card.description}
              </Typography>
              <Button 
                variant="contained" 
                fullWidth 
                onClick={card.onClick || (() => navigate(card.path))}
                sx={{
                  py: 1.25,
                  fontWeight: 600,
                  background: (theme) => `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  boxShadow: 'none',
                  '&:hover': {
                    boxShadow: 2,
                    filter: 'brightness(0.95)'
                  }
                }}
              >
                {card.buttonText}
              </Button>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Language Support Section */}
      <Box sx={{ mt: 6, maxWidth: 900, mx: 'auto', textAlign: 'center' }}>
        <Typography variant="h5" component="h2" gutterBottom sx={{ mb: 3, fontWeight: 700 }}>
          Language Support for International Tenants
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
          Get assistance in your preferred language. Our multilingual support team is here to help international tenants with translation and communication needs.
        </Typography>
        <Button 
          variant="contained" 
          size="large"
          startIcon={<TranslateIcon />}
          onClick={() => navigate('/support/language-help')}
          sx={{ 
            mt: 2,
            px: 4,
            py: 1.5,
            fontWeight: 600,
            background: (theme) => `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            '&:hover': {
              boxShadow: 6,
              transform: 'translateY(-2px)',
              transition: 'all 0.2s ease-in-out'
            }
          }}
        >
          Get Language Support
        </Button>
      </Box>
    </Box>
  );
};

export default SupportHome;
