import React, { useState } from 'react';
import {
  Container,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Box,
  useTheme,
  useMediaQuery,
  Tabs,
  Tab
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SearchIcon from '@mui/icons-material/Search';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../../../contexts/AuthContext';

const ownerFaqs = [
  {
    question: 'How do I list a new property?',
    answer: 'Go to the dashboard, click on "Add Property", fill in property details (location, rent, photos, availability), and save.'
  },
  {
    question: 'Can I edit or update my property details after listing?',
    answer: 'Yes, you can update rent, amenities, photos, or availability anytime from the "Manage Properties" section.'
  },
  {
    question: 'How do I know if someone is interested in my property?',
    answer: 'You will get instant notifications on your dashboard and email/SMS when a tenant sends an enquiry, schedules a visit, or requests booking.'
  },
  {
    question: 'Can I temporarily hide my property listing?',
    answer: 'Yes, you can enable/disable property visibility without deleting it.'
  },
  {
    question: 'How can I respond to tenant enquiries?',
    answer: 'All tenant enquiries appear in the "Enquiries" tab. You can reply directly through the in-app chat or accept/reject requests.'
  },
  {
    question: 'Is there an option to schedule property visits with tenants?',
    answer: 'Yes, you can set available time slots, and tenants can book a visit. You will be notified for confirmation.'
  },
  {
    question: 'How do I manage rent pricing and deposits?',
    answer: 'From the dashboard, you can edit rent, security deposit, and payment terms for each property anytime.'
  },
  {
    question: 'Can I see tenant profiles before confirming booking?',
    answer: 'Yes, you can view tenant details, documents (if uploaded), and previous reviews (if available) before approving.'
  },
  {
    question: 'What happens after a tenant books my property?',
    answer: 'You will receive a booking request notification. You can approve/reject it, and once approved, both parties get booking confirmation.'
  },
  {
    question: 'How do I track my active and past tenants?',
    answer: 'Your dashboard has a "Tenancy History" section where you can see current tenants, past rentals, and feedback given by tenants.'
  }
];

const tenantFaqs = [
  {
    question: 'How do I search for accommodations that fit my budget and location?',
    answer: 'Use the filters for rent range, city/area, property type, and amenities to find the best match.'
  },
  {
    question: 'Can I schedule a visit before booking a property?',
    answer: 'Yes, you can request a Schedule Visit with the owner to see the property in person before making a decision.'
  },
  {
    question: 'How do I contact the property owner?',
    answer: 'Click Enquiry / Contact Owner on the property page to start a chat or call (if the owner has enabled it).'
  },
  {
    question: 'Are all the listings verified?',
    answer: 'Many properties are verified by our team. Look for the Verified Badge on listings for extra security.'
  },
  {
    question: 'Can I negotiate the rent with the owner?',
    answer: 'Yes, you can discuss rent, deposit, and terms directly with the owner using the chat or during visits.'
  },
  {
    question: 'How do I know if a property is available immediately?',
    answer: 'Each listing shows the availability date. You can also ask the owner directly for confirmation.'
  },
  {
    question: 'Is there a way to save or bookmark properties I like?',
    answer: 'Yes, you can click the Save/Bookmark button on a property to view it later in your dashboard.'
  },
  {
    question: 'Do I need to pay any charges to book a property?',
    answer: 'Most bookings are free, but some owners may require a token advance. Payments (if any) are shown clearly before confirmation.'
  },
  {
    question: 'What happens if I book and the owner cancels?',
    answer: 'In such cases, you\'ll be notified immediately, and if you\'ve made any payment, it will be refunded as per our policy.'
  },
  {
    question: 'How do I report a suspicious or fake listing?',
    answer: 'Use the Report Listing button on the property page, and our support team will investigate.'
  }
];

const FaqPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expanded, setExpanded] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { user } = useAuth();

  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  // Determine which FAQs to show based on user role
  const currentFaqs = user?.role === 'owner' ? ownerFaqs : tenantFaqs;
  const userRoleTitle = user?.role === 'owner' ? 'Property Owner' : 'Tenant';

  const filteredFaqs = currentFaqs.filter(faq => 
    faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Helmet>
        <title>Frequently Asked Questions | Accommodation Finder</title>
        <meta name="description" content="Find answers to common questions about finding and booking accommodations on Accommodation Finder." />
        <meta name="keywords" content="FAQ, help, support, accommodation, booking, questions" />
      </Helmet>
      
      <Box textAlign="center" mb={4}>
        <Typography variant="h4" component="h1" gutterBottom>
          Frequently Asked Questions
        </Typography>
        <Typography color="text.secondary" paragraph>
          {user?.role === 'owner' 
            ? 'Find answers to common questions about managing your properties' 
            : 'Find answers to common questions about finding and booking accommodations'
          }
        </Typography>
        
        {/* Role-specific title */}
        <Typography variant="h6" color="primary" sx={{ mb: 2 }}>
          {userRoleTitle} FAQ
        </Typography>
        
        <Box sx={{ maxWidth: 600, mx: 'auto', mt: 3, mb: 4 }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search questions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ color: 'action.active', mr: 1 }} />,
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                bgcolor: 'background.paper',
                boxShadow: theme.shadows[1],
              },
            }}
          />
        </Box>
      </Box>

      <Box>
        {filteredFaqs.length > 0 ? (
          filteredFaqs.map((faq, index) => (
            <Accordion 
              key={index} 
              expanded={expanded === `panel${index}`}
              onChange={handleChange(`panel${index}`)}
              elevation={2}
              sx={{
                mb: 2,
                borderRadius: 2,
                '&:before': {
                  display: 'none',
                },
                '&.Mui-expanded': {
                  my: 2,
                },
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                aria-controls={`panel${index}bh-content`}
                id={`panel${index}bh-header`}
                sx={{
                  '&:hover': {
                    bgcolor: 'action.hover',
                  },
                  '&.Mui-expanded': {
                    borderBottomLeftRadius: 0,
                    borderBottomRightRadius: 0,
                  },
                }}
              >
                <Typography sx={{ fontWeight: 'medium' }}>{faq.question}</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ bgcolor: 'background.paper', borderRadius: '0 0 8px 8px' }}>
                <Typography color="text.secondary">
                  {faq.answer}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))
        ) : (
          <Box textAlign="center" py={4}>
            <SearchIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No FAQs found matching "{searchTerm}"
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={1}>
              Try different keywords or check back later.
            </Typography>
          </Box>
        )}
      </Box>
    </Container>
  );
};

export default FaqPage;