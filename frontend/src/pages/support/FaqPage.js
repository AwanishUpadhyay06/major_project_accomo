import React from 'react';
import { Box, Typography, Paper, Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const faqs = [
  {
    question: 'How do I create a new support ticket?',
    answer: 'You can create a new support ticket by clicking on the "New Ticket" button in the Tickets section of the support dashboard.'
  },
  {
    question: 'What is the typical response time for support requests?',
    answer: 'Our team typically responds to support requests within 24 hours. For urgent issues, please indicate the priority when creating your ticket.'
  },
  {
    question: 'How can I check the status of my ticket?',
    answer: 'You can check the status of your tickets in the "My Tickets" section of the support dashboard.'
  },
  {
    question: 'What information should I include when creating a ticket?',
    answer: 'Please include as much detail as possible, including steps to reproduce the issue, any error messages, and screenshots if applicable.'
  },
  {
    question: 'How do I contact an expert directly?',
    answer: 'You can browse available experts in the "Experts" section and book a consultation directly from their profile.'
  }
];

const FaqPage = () => {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Frequently Asked Questions
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Find answers to common questions about our support services.
      </Typography>
      
      <Paper elevation={0} sx={{ mb: 4 }}>
        {faqs.map((faq, index) => (
          <Accordion key={index} defaultExpanded={index === 0}>
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              aria-controls={`faq-${index}-content`}
              id={`faq-${index}-header`}
            >
              <Typography variant="subtitle1">{faq.question}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary">
                {faq.answer}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Paper>
      
      <Typography variant="body1" sx={{ mt: 4, textAlign: 'center' }}>
        Can't find what you're looking for?{' '}
        <a href="/support/chat" style={{ color: 'primary.main', textDecoration: 'none' }}>
          Chat with our support team
        </a>
      </Typography>
    </Box>
  );
};

export default FaqPage;
