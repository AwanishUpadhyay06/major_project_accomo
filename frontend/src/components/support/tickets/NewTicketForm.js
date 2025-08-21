import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Box, 
  Button, 
  TextField, 
  Typography, 
  Paper, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  FormHelperText,
  CircularProgress,
  Alert,
  Grid,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import { 
  Description as DescriptionIcon, 
  Category as CategoryIcon,
  PriorityHigh as PriorityHighIcon,
  CheckCircle as CheckCircleIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import ticketService from '../../../services/ticketService';

const validationSchema = Yup.object({
  subject: Yup.string()
    .required('Subject is required')
    .max(100, 'Subject must be at most 100 characters'),
  description: Yup.string()
    .required('Description is required')
    .min(20, 'Description should be at least 20 characters'),
  category: Yup.string()
    .required('Category is required'),
  priority: Yup.string()
    .required('Priority is required')
});

const categories = [
  { value: 'billing', label: 'Billing & Payments' },
  { value: 'technical', label: 'Technical Support' },
  { value: 'account', label: 'Account Issues' },
  { value: 'booking', label: 'Booking Assistance' },
  { value: 'property', label: 'Property Management' },
  { value: 'general', label: 'General Inquiry' },
  { value: 'other', label: 'Other' },
];

const priorities = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

const NewTicketForm = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState('');

  const formik = useFormik({
    initialValues: {
      subject: '',
      description: '',
      category: '',
      priority: 'medium',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setIsSubmitting(true);
        setError('');

        // Create form data for file upload if exists
        const formData = new FormData();
        if (file) {
          formData.append('attachment', file);
        }

        // Add ticket data to form data
        Object.keys(values).forEach(key => {
          formData.append(key, values[key]);
        });

        // Submit the ticket
        const response = await ticketService.createTicket(formData);
        
        // Redirect to the new ticket
        navigate(`/support/tickets/${response._id}`, { 
          state: { ticketCreated: true } 
        });
      } catch (err) {
        console.error('Error creating ticket:', err);
        setError(err.response?.data?.message || 'Failed to create ticket. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      // Check file size (max 5MB)
      if (selectedFile.size > 5 * 1024 * 1024) {
        formik.setFieldError('attachment', 'File size should be less than 5MB');
        return;
      }
      
      setFile(selectedFile);
      setFilePreview(URL.createObjectURL(selectedFile));
    }
  };

  const removeFile = () => {
    setFile(null);
    setFilePreview('');
    // Reset file input
    const fileInput = document.getElementById('attachment');
    if (fileInput) fileInput.value = '';
  };

  return (
    <Box>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2 }}
      >
        Back to Tickets
      </Button>

      <Typography variant="h4" component="h1" gutterBottom>
        Create New Support Ticket
      </Typography>
      
      <Typography color="textSecondary" paragraph>
        Please provide detailed information about your issue. Our support team will get back to you as soon as possible.
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Paper elevation={2} sx={{ p: 3 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={formik.handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    id="subject"
                    name="subject"
                    label="Subject"
                    variant="outlined"
                    value={formik.values.subject}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.subject && Boolean(formik.errors.subject)}
                    helperText={formik.touched.subject && formik.errors.subject}
                    disabled={isSubmitting}
                  />
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl 
                    fullWidth 
                    variant="outlined"
                    error={formik.touched.category && Boolean(formik.errors.category)}
                  >
                    <InputLabel id="category-label">Category</InputLabel>
                    <Select
                      labelId="category-label"
                      id="category"
                      name="category"
                      value={formik.values.category}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      label="Category"
                      disabled={isSubmitting}
                    >
                      <MenuItem value="">
                        <em>Select a category</em>
                      </MenuItem>
                      {categories.map((category) => (
                        <MenuItem key={category.value} value={category.value}>
                          {category.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {formik.touched.category && formik.errors.category && (
                      <FormHelperText>{formik.errors.category}</FormHelperText>
                    )}
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={6}>
                  <FormControl 
                    fullWidth 
                    variant="outlined"
                    error={formik.touched.priority && Boolean(formik.errors.priority)}
                  >
                    <InputLabel id="priority-label">Priority</InputLabel>
                    <Select
                      labelId="priority-label"
                      id="priority"
                      name="priority"
                      value={formik.values.priority}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      label="Priority"
                      disabled={isSubmitting}
                    >
                      {priorities.map((priority) => (
                        <MenuItem key={priority.value} value={priority.value}>
                          {priority.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {formik.touched.priority && formik.errors.priority && (
                      <FormHelperText>{formik.errors.priority}</FormHelperText>
                    )}
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    id="description"
                    name="description"
                    label="Description"
                    multiline
                    rows={8}
                    variant="outlined"
                    value={formik.values.description}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.description && Boolean(formik.errors.description)}
                    helperText={
                      formik.touched.description && formik.errors.description
                        ? formik.errors.description
                        : 'Please provide as much detail as possible about your issue.'
                    }
                    disabled={isSubmitting}
                  />
                </Grid>

                <Grid item xs={12}>
                  <input
                    accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
                    id="attachment"
                    name="attachment"
                    type="file"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                    disabled={isSubmitting}
                  />
                  <label htmlFor="attachment">
                    <Button 
                      variant="outlined" 
                      component="span"
                      startIcon={<DescriptionIcon />}
                      disabled={isSubmitting}
                    >
                      Attach File
                    </Button>
                  </label>
                  
                  {file && (
                    <Box mt={1} display="flex" alignItems="center">
                      <Typography variant="body2" sx={{ mr: 1 }}>
                        {file.name} ({(file.size / 1024).toFixed(1)} KB)
                      </Typography>
                      <Button 
                        size="small" 
                        color="error"
                        onClick={removeFile}
                        disabled={isSubmitting}
                      >
                        Remove
                      </Button>
                    </Box>
                  )}
                  
                  <FormHelperText>
                    You can attach screenshots, documents, or other files (max 5MB)
                  </FormHelperText>
                </Grid>

                <Grid item xs={12} sx={{ mt: 2 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="large"
                    disabled={!formik.isValid || isSubmitting}
                    startIcon={isSubmitting ? <CircularProgress size={24} /> : null}
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Ticket'}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <CheckCircleIcon color="primary" sx={{ mr: 1, verticalAlign: 'middle' }} />
                Tips for getting help faster
              </Typography>
              
              <List dense>
                <ListItem>
                  <ListItemIcon>
                    <DescriptionIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Be specific" 
                    secondary="Provide as much detail as possible about your issue." 
                  />
                </ListItem>
                <Divider component="li" />
                
                <ListItem>
                  <ListItemIcon>
                    <CategoryIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Choose the right category" 
                    secondary="This helps us route your ticket to the right team." 
                  />
                </ListItem>
                <Divider component="li" />
                
                <ListItem>
                  <ListItemIcon>
                    <PriorityHighIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Set appropriate priority" 
                    secondary="Use 'Critical' only for urgent, time-sensitive issues." 
                  />
                </ListItem>
              </List>
              
              <Box mt={2}>
                <Typography variant="body2" color="textSecondary">
                  Our average response time is under 2 hours during business hours.
                </Typography>
              </Box>
            </CardContent>
          </Card>
          
          <Box mt={2}>
            <Typography variant="body2" color="textSecondary">
              Need immediate assistance? Call our support line at +1 (555) 123-4567
            </Typography>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default NewTicketForm;
