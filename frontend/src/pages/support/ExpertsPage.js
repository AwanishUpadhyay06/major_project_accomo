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
    rate: '$150/hr'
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
    rate: '$200/hr'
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
    rate: '$120/hr'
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
    rate: '$180/hr'
  }
];

const ExpertsPage = () => {
  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Connect with Our Experts
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Book a consultation with our certified real estate professionals.
        </Typography>
      </Box>

      <Box sx={{ mb: 4, display: 'flex', gap: 2 }}>
        <Button variant="contained" color="primary">All Experts</Button>
        <Button variant="outlined">Available Now</Button>
        <Button variant="outlined">Investment</Button>
        <Button variant="outlined">Legal</Button>
        <Button variant="outlined">Finance</Button>
      </Box>

      <Grid container spacing={3}>
        {experts.map((expert) => (
          <Grid item xs={12} md={6} key={expert.id}>
            <Card sx={{ display: 'flex', height: '100%' }}>
              <CardMedia
                component="img"
                sx={{ width: 150, objectFit: 'cover' }}
                image={expert.image}
                alt={expert.name}
              />
              <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                <CardContent sx={{ flex: '1 0 auto' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography component="div" variant="h6">
                      {expert.name}
                    </Typography>
                    <Chip 
                      label={expert.availability} 
                      color="success" 
                      size="small"
                      variant="outlined"
                    />
                  </Box>
                  <Typography variant="subtitle2" color="text.secondary" component="div">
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
                        variant="outlined"
                        color="primary"
                      />
                    ))}
                  </Box>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" color="primary">
                      {expert.rate}
                    </Typography>
                    <Button 
                      variant="contained" 
                      size="small"
                      startIcon={<CalendarMonth />}
                      onClick={() => window.location.href = `/support/experts/${expert.id}`}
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
