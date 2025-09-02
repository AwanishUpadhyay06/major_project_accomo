import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  Paper, 
  Button, 
  Grid, 
  Avatar, 
  Rating, 
  Tabs, 
  Tab, 
  Divider,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Chip
} from '@mui/material';
import { 
  CalendarMonth, 
  LocationOn, 
  Work, 
  Star, 
  Chat, 
  VideoCall, 
  Phone, 
  ArrowBack,
  CheckCircle,
  StarBorder
} from '@mui/icons-material';

const ExpertDetailPage = () => {
  const { expertId } = useParams();
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState('about');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');

  // Mock data - in a real app, this would come from an API
  const expert = {
    id: expertId,
    name: 'Dr. Sarah Johnson',
    title: 'Property Investment Specialist',
    experience: '10+ years',
    location: 'New York, USA',
    rating: 4.8,
    reviews: 124,
    responseRate: '98%',
    responseTime: '2 hours',
    languages: ['English', 'Spanish'],
    about: 'With over a decade of experience in real estate investment, I help clients build and manage profitable property portfolios. My expertise includes market analysis, property valuation, and investment strategy development.',
    education: [
      { degree: 'MBA in Real Estate', university: 'Columbia Business School', year: '2010' },
      { degree: 'BSc in Finance', university: 'New York University', year: '2008' }
    ],
    certifications: [
      'Certified Commercial Investment Member (CCIM)',
      'Certified Property Manager (CPM)',
      'Real Estate Broker License'
    ],
    specialties: [
      'Investment Strategy',
      'Market Analysis',
      'Portfolio Management',
      'Risk Assessment',
      'Financial Modeling'
    ],
    availability: [
      { date: '2023-06-15', times: ['09:00 AM', '11:00 AM', '02:00 PM'] },
      { date: '2023-06-16', times: ['10:00 AM', '01:00 PM', '03:00 PM'] },
      { date: '2023-06-17', times: ['09:30 AM', '11:30 AM', '04:00 PM'] }
    ],
    reviewsList: [
      { 
        id: 1, 
        user: 'Michael T.', 
        rating: 5, 
        date: '2023-05-20',
        comment: 'Sarah provided invaluable insights into the NYC real estate market. Her advice helped me make an informed investment decision.'
      },
      { 
        id: 2, 
        user: 'Jennifer L.', 
        rating: 4, 
        date: '2023-04-15',
        comment: 'Very knowledgeable and professional. The only reason I didn\'t give 5 stars is because the session started 10 minutes late.'
      }
    ],
    image: 'https://randomuser.me/api/portraits/women/44.jpg',
    rate: '₹12,000/hr',
    sessionTypes: [
      { type: 'Video Call', price: '₹12,000', duration: '60 min' },
      { type: 'Phone Call', price: '₹9,600', duration: '45 min' },
      { type: 'In-Person', price: '₹16,000', duration: '60 min' }
    ]
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleBookSession = () => {
    // In a real app, this would submit the booking
    alert(`Booking confirmed with ${expert.name} on ${selectedDate} at ${selectedTime}`);
    navigate('/support/booking-confirmation');
  };

  return (
    <Box sx={{ 
      p: 3,
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh'
    }}>
      <Button 
        startIcon={<ArrowBack />} 
        onClick={() => navigate('/support/experts')}
        sx={{ 
          mb: 2,
          background: 'rgba(255, 255, 255, 0.9)',
          color: '#667eea',
          fontWeight: 600,
          borderRadius: 2,
          px: 3,
          py: 1,
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          '&:hover': {
            background: 'rgba(255, 255, 255, 1)',
            transform: 'translateY(-2px)',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
          }
        }}
      >
        Back to Experts
      </Button>

      <Paper elevation={0} sx={{ 
        p: 3, 
        mb: 3,
        borderRadius: 3,
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)'
      }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Avatar 
                src={expert.image} 
                alt={expert.name}
                sx={{ width: 200, height: 200, mb: 2 }}
              />
              <Typography 
                variant="h4" 
                component="h1" 
                align="center" 
                gutterBottom
                sx={{
                  fontWeight: 700,
                  background: 'linear-gradient(45deg, #667eea, #764ba2)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  color: 'transparent'
                }}
              >
                {expert.name}
              </Typography>
              <Typography 
                variant="h6" 
                align="center" 
                gutterBottom
                sx={{
                  color: '#667eea',
                  fontWeight: 600,
                  mb: 2
                }}
              >
                {expert.title}
              </Typography>
              
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Rating value={expert.rating} precision={0.1} readOnly />
                <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                  {expert.rating} ({expert.reviews} reviews)
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <CheckCircle color="success" fontSize="small" sx={{ mr: 0.5 }} />
                <Typography variant="body2" color="text.secondary">
                  Response rate: {expert.responseRate} • {expert.responseTime} avg. response time
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                <Button 
                  variant="contained" 
                  startIcon={<VideoCall />}
                  sx={{
                    background: 'linear-gradient(45deg, #667eea, #764ba2)',
                    borderRadius: 2,
                    px: 3,
                    py: 1,
                    fontWeight: 600,
                    textTransform: 'none',
                    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #5a6fd8, #6a4190)',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 6px 20px rgba(102, 126, 234, 0.6)'
                    }
                  }}
                >
                  Video Call
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<Chat />}
                  sx={{
                    borderColor: '#667eea',
                    color: '#667eea',
                    borderRadius: 2,
                    px: 3,
                    py: 1,
                    fontWeight: 600,
                    textTransform: 'none',
                    '&:hover': {
                      borderColor: '#5a6fd8',
                      background: 'rgba(102, 126, 234, 0.1)',
                      transform: 'translateY(-1px)'
                    }
                  }}
                >
                  Message
                </Button>
              </Box>
              
              <Box sx={{ width: '100%', textAlign: 'left' }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  <LocationOn fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5 }} />
                  {expert.location}
                </Typography>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  <Work fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5 }} />
                  {expert.experience} experience
                </Typography>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  <Star fontSize="small" sx={{ verticalAlign: 'middle', mr: 0.5 }} />
                  {expert.languages.join(', ')}
                </Typography>
              </Box>
            </Box>
          </Grid>
          
          <Grid item xs={12} md={8}>
            <Tabs 
              value={tabValue} 
              onChange={handleTabChange} 
              sx={{ 
                borderBottom: 1, 
                borderColor: 'divider', 
                mb: 3,
                '& .MuiTab-root': {
                  fontWeight: 600,
                  textTransform: 'none',
                  fontSize: '1rem',
                  '&.Mui-selected': {
                    color: '#667eea'
                  }
                },
                '& .MuiTabs-indicator': {
                  background: 'linear-gradient(45deg, #667eea, #764ba2)',
                  height: 3,
                  borderRadius: '3px 3px 0 0'
                }
              }}
            >
              <Tab label="About" value="about" />
              <Tab label="Availability" value="availability" />
              <Tab label="Reviews" value="reviews" />
              <Tab label="Pricing" value="pricing" />
            </Tabs>
            
            {tabValue === 'about' && (
              <Box>
                <Typography variant="h6" gutterBottom>About Me</Typography>
                <Typography paragraph>{expert.about}</Typography>
                
                <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>Specialties</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                  {expert.specialties.map((specialty, index) => (
                    <Chip 
                      key={index} 
                      label={specialty} 
                      sx={{
                        background: 'linear-gradient(45deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))',
                        border: '1px solid rgba(102, 126, 234, 0.3)',
                        color: '#667eea',
                        fontWeight: 500,
                        '&:hover': {
                          background: 'linear-gradient(45deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2))'
                        }
                      }}
                    />
                  ))}
                </Box>
                
                <Typography variant="h6" gutterBottom>Education</Typography>
                <List>
                  {expert.education.map((edu, index) => (
                    <ListItem key={index} disableGutters>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          <StarBorder />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText 
                        primary={edu.degree} 
                        secondary={`${edu.university} • ${edu.year}`} 
                      />
                    </ListItem>
                  ))}
                </List>
                
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>Certifications</Typography>
                <List>
                  {expert.certifications.map((cert, index) => (
                    <ListItem key={index} disableGutters>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'success.main' }}>
                          <CheckCircle />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText primary={cert} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
            
            {tabValue === 'availability' && (
              <Box>
                <Typography variant="h6" gutterBottom>Book a Session</Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  Select a date and time for your consultation
                </Typography>
                
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" gutterBottom>Select Date</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                      {expert.availability.map((avail, index) => (
                        <Button
                          key={index}
                          variant={selectedDate === avail.date ? 'contained' : 'outlined'}
                          onClick={() => setSelectedDate(avail.date)}
                          sx={{
                            borderRadius: 2,
                            px: 2,
                            py: 1,
                            fontWeight: 600,
                            textTransform: 'none',
                            ...(selectedDate === avail.date ? {
                              background: 'linear-gradient(45deg, #667eea, #764ba2)',
                              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
                            } : {
                              borderColor: '#667eea',
                              color: '#667eea',
                              '&:hover': {
                                borderColor: '#5a6fd8',
                                background: 'rgba(102, 126, 234, 0.1)'
                              }
                            })
                          }}
                        >
                          {new Date(avail.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </Button>
                      ))}
                    </Box>
                    
                    {selectedDate && (
                      <>
                        <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>Available Times</Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                          {expert.availability
                            .find(avail => avail.date === selectedDate)
                            ?.times.map((time, index) => (
                              <Button
                                key={index}
                                variant={selectedTime === time ? 'contained' : 'outlined'}
                                onClick={() => setSelectedTime(time)}
                                sx={{
                                  borderRadius: 2,
                                  px: 2,
                                  py: 1,
                                  fontWeight: 600,
                                  textTransform: 'none',
                                  ...(selectedTime === time ? {
                                    background: 'linear-gradient(45deg, #667eea, #764ba2)',
                                    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
                                  } : {
                                    borderColor: '#667eea',
                                    color: '#667eea',
                                    '&:hover': {
                                      borderColor: '#5a6fd8',
                                      background: 'rgba(102, 126, 234, 0.1)'
                                    }
                                  })
                                }}
                              >
                                {time}
                              </Button>
                          ))}
                        </Box>
                      </>
                    )}
                    
                    <Button 
                      variant="contained" 
                      fullWidth 
                      size="large" 
                      sx={{ 
                        mt: 2,
                        background: 'linear-gradient(45deg, #667eea, #764ba2)',
                        borderRadius: 2,
                        py: 1.5,
                        fontWeight: 600,
                        textTransform: 'none',
                        fontSize: '1.1rem',
                        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                        '&:hover': {
                          background: 'linear-gradient(45deg, #5a6fd8, #6a4190)',
                          transform: 'translateY(-2px)',
                          boxShadow: '0 6px 20px rgba(102, 126, 234, 0.6)'
                        },
                        '&:disabled': {
                          background: 'rgba(0, 0, 0, 0.12)',
                          color: 'rgba(0, 0, 0, 0.26)'
                        }
                      }}
                      disabled={!selectedDate || !selectedTime}
                      onClick={handleBookSession}
                    >
                      Book Session for {selectedDate && new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      {selectedTime && ` at ${selectedTime}`}
                    </Button>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" gutterBottom>Session Types</Typography>
                    <List>
                      {expert.sessionTypes.map((session, index) => (
                        <ListItem 
                          key={index} 
                          secondaryAction={
                            <Typography variant="subtitle1">{session.price}</Typography>
                          }
                          divider
                        >
                          <ListItemText 
                            primary={session.type}
                            secondary={session.duration}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Grid>
                </Grid>
              </Box>
            )}
            
            {tabValue === 'reviews' && (
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6">Reviews ({expert.reviews})</Typography>
                  <Button variant="outlined" size="small">Write a Review</Button>
                </Box>
                
                {expert.reviewsList.map((review) => (
                  <Box key={review.id} sx={{ mb: 3, pb: 2, borderBottom: 1, borderColor: 'divider' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="subtitle1">{review.user}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(review.date).toLocaleDateString()}
                      </Typography>
                    </Box>
                    <Rating value={review.rating} readOnly size="small" />
                    <Typography variant="body1" sx={{ mt: 1 }}>{review.comment}</Typography>
                  </Box>
                ))}
                
                <Button variant="outlined" fullWidth>Load More Reviews</Button>
              </Box>
            )}
            
            {tabValue === 'pricing' && (
              <Box>
                <Typography variant="h6" gutterBottom>Session Types & Pricing</Typography>
                <List>
                  {expert.sessionTypes.map((session, index) => (
                    <ListItem 
                      key={index} 
                      secondaryAction={
                        <Button variant="contained" size="small">
                          Book {session.type}
                        </Button>
                      }
                      divider
                    >
                      <ListItemText 
                        primary={
                          <>
                            <Typography component="span" variant="subtitle1">
                              {session.type}
                            </Typography>
                            <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                              ({session.duration})
                            </Typography>
                          </>
                        }
                        secondary={
                          <Typography variant="h6" color="primary">
                            {session.price}
                          </Typography>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
                
                <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2, fontStyle: 'italic' }}>
                  * All sessions are conducted via secure video call unless otherwise specified.
                </Typography>
              </Box>
            )}
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default ExpertDetailPage;
