import React from 'react';
import { Box, Typography, Grid, Card, CardContent, CardMedia, Button, Chip, Rating } from '@mui/material';
import { CalendarMonth, LocationOn, Work } from '@mui/icons-material';

const experts = [
  {
    id: 1,
    name: 'Dr. Sarah Johnson',
    title: 'Property Investment Specialist',
    experience: '10+ years',
    location: 'New York, USA',
    rating: 4.8,
    reviews: 124,
    specialties: ['Investment Strategy', 'Market Analysis', 'Portfolio Management'],
    image: 'https://randomuser.me/api/portraits/women/44.jpg',
    availability: 'Available Today',
    rate: '₹12,000/hr'
  },
  {
    id: 2,
    name: 'Michael Chen',
    title: 'Real Estate Legal Expert',
    experience: '15+ years',
    location: 'San Francisco, USA',
    rating: 4.9,
    reviews: 89,
    specialties: ['Legal Consultation', 'Contract Review', 'Dispute Resolution'],
    image: 'https://randomuser.me/api/portraits/men/32.jpg',
    availability: 'Available Tomorrow',
    rate: '₹16,000/hr'
  },
  {
    id: 3,
    name: 'Emily Rodriguez',
    title: 'Mortgage Advisor',
    experience: '8+ years',
    location: 'Miami, USA',
    rating: 4.7,
    reviews: 67,
    specialties: ['Loan Options', 'Refinancing', 'First-time Buyers'],
    image: 'https://randomuser.me/api/portraits/women/68.jpg',
    availability: 'Available Now',
    rate: '₹9,600/hr'
  },
  {
    id: 4,
    name: 'David Kim',
    title: 'Property Management Expert',
    experience: '12+ years',
    location: 'Chicago, USA',
    rating: 4.9,
    reviews: 143,
    specialties: ['Tenant Relations', 'Maintenance', 'Rent Optimization'],
    image: 'https://randomuser.me/api/portraits/men/91.jpg',
    availability: 'Available This Week',
    rate: '₹14,400/hr'
  }
];

const ExpertsPage = () => {
  return (
    <Box sx={{ 
      p: 3,
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh'
    }}>
      <Box sx={{ 
        mb: 4, 
        textAlign: 'center',
        py: 4,
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: 3,
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
        backdropFilter: 'blur(10px)'
      }}>
        <Typography 
          variant="h3" 
          component="h1" 
          gutterBottom
          sx={{
            fontWeight: 700,
            background: 'linear-gradient(45deg, #667eea, #764ba2)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'transparent',
            mb: 2
          }}
        >
          Connect with Our Experts
        </Typography>
        <Typography 
          variant="h6" 
          sx={{
            color: '#666',
            fontWeight: 400,
            maxWidth: '600px',
            mx: 'auto'
          }}
        >
          Book a consultation with our certified real estate professionals and get expert guidance for your property needs.
        </Typography>
      </Box>

      <Box sx={{ 
        mb: 4, 
        display: 'flex', 
        gap: 2, 
        justifyContent: 'center',
        flexWrap: 'wrap',
        background: 'rgba(255, 255, 255, 0.9)',
        p: 2,
        borderRadius: 2,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
      }}>
        <Button 
          variant="contained" 
          sx={{
            background: 'linear-gradient(45deg, #667eea, #764ba2)',
            borderRadius: 3,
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
          All Experts
        </Button>
        <Button 
          variant="outlined" 
          sx={{
            borderColor: '#667eea',
            color: '#667eea',
            borderRadius: 3,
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
          Available Now
        </Button>
        <Button 
          variant="outlined"
          sx={{
            borderColor: '#667eea',
            color: '#667eea',
            borderRadius: 3,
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
          Investment
        </Button>
        <Button 
          variant="outlined"
          sx={{
            borderColor: '#667eea',
            color: '#667eea',
            borderRadius: 3,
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
          Legal
        </Button>
        <Button 
          variant="outlined"
          sx={{
            borderColor: '#667eea',
            color: '#667eea',
            borderRadius: 3,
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
          Finance
        </Button>
      </Box>

      <Grid container spacing={3}>
        {experts.map((expert) => (
          <Grid item xs={12} md={6} key={expert.id}>
            <Card sx={{ 
              display: 'flex', 
              height: '100%',
              borderRadius: 3,
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-8px)',
                boxShadow: '0 16px 48px rgba(0, 0, 0, 0.2)',
                '& .expert-image': {
                  transform: 'scale(1.05)'
                }
              }
            }}>
              <CardMedia
                component="img"
                className="expert-image"
                sx={{ 
                  width: 150, 
                  objectFit: 'cover',
                  transition: 'transform 0.3s ease',
                  borderRadius: '12px 0 0 12px'
                }}
                image={expert.image}
                alt={expert.name}
              />
              <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                <CardContent sx={{ flex: '1 0 auto' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography 
                      component="div" 
                      variant="h6"
                      sx={{
                        fontWeight: 700,
                        color: '#2c3e50',
                        mb: 0.5
                      }}
                    >
                      {expert.name}
                    </Typography>
                    <Chip 
                      label={expert.availability} 
                      sx={{
                        background: 'linear-gradient(45deg, #4CAF50, #45a049)',
                        color: 'white',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        '& .MuiChip-label': {
                          px: 1.5
                        }
                      }}
                      size="small"
                    />
                  </Box>
                  <Typography 
                      variant="subtitle2" 
                      component="div"
                      sx={{
                        color: '#667eea',
                        fontWeight: 600,
                        mb: 1
                      }}
                    >
                    {expert.title}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', my: 1 }}>
                    <Rating value={expert.rating} precision={0.1} readOnly size="small" />
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                      {expert.rating} ({expert.reviews} reviews)
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Work fontSize="small" color="action" sx={{ mr: 0.5 }} />
                    <Typography variant="body2" color="text.secondary">
                      {expert.experience} experience
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                    <LocationOn fontSize="small" color="action" sx={{ mr: 0.5 }} />
                    <Typography variant="body2" color="text.secondary">
                      {expert.location}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                    {expert.specialties.map((specialty, index) => (
                      <Chip 
                        key={index} 
                        label={specialty} 
                        size="small" 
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
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography 
                      variant="h6" 
                      sx={{
                        background: 'linear-gradient(45deg, #667eea, #764ba2)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        color: 'transparent',
                        fontWeight: 700
                      }}
                    >
                      {expert.rate}
                    </Typography>
                    <Button 
                      variant="contained" 
                      size="small"
                      startIcon={<CalendarMonth />}
                      onClick={() => window.location.href = `/support/experts/${expert.id}`}
                      sx={{
                        background: 'linear-gradient(45deg, #667eea, #764ba2)',
                        borderRadius: 2,
                        px: 2,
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
                      Book Session
                    </Button>
                  </Box>
                </CardContent>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ExpertsPage;
