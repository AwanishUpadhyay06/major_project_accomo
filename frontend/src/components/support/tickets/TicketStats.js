import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Grid, 
  Typography, 
  Paper, 
  LinearProgress, 
  useTheme,
  useMediaQuery,
  Tooltip,
  IconButton
} from '@mui/material';
import { 
  Refresh as RefreshIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import ticketService from '../../../services/ticketService';

const StatCard = ({ title, value, icon, color, loading }) => {
  const theme = useTheme();
  
  return (
    <Paper 
      elevation={2} 
      sx={{ 
        p: 2, 
        height: '100%',
        borderLeft: `4px solid ${theme.palette[color].main}`
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography color="textSecondary" variant="body2" gutterBottom>
            {title}
          </Typography>
          {loading ? (
            <LinearProgress sx={{ width: '60%', mt: 1 }} />
          ) : (
            <Typography variant="h5" component="div">
              {value}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            backgroundColor: `${theme.palette[color].light}80`,
            color: theme.palette[color].dark,
            borderRadius: '50%',
            width: 48,
            height: 48,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {React.cloneElement(icon, { 
            fontSize: 'large',
            color: 'inherit'
          })}
        </Box>
      </Box>
    </Paper>
  );
};

const TicketStats = () => {
  const [stats, setStats] = useState({
    open: 0,
    inProgress: 0,
    resolved: 0,
    total: 0,
    avgResponseTime: 0,
    loading: true
  });
  
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const fetchStats = async () => {
    try {
      setStats(prev => ({ ...prev, loading: true }));
      const data = await ticketService.getTicketStats();
      setStats({
        ...data,
        loading: false
      });
    } catch (error) {
      console.error('Error fetching ticket stats:', error);
      setStats(prev => ({ ...prev, loading: false }));
    }
  };
  
  useEffect(() => {
    fetchStats();
  }, []);
  
  const statItems = [
    {
      title: 'Open Tickets',
      value: stats.open,
      icon: <PendingIcon />,
      color: 'info'
    },
    {
      title: 'In Progress',
      value: stats.inProgress,
      icon: <WarningIcon />,
      color: 'warning'
    },
    {
      title: 'Resolved',
      value: stats.resolved,
      icon: <CheckCircleIcon />,
      color: 'success'
    },
    {
      title: 'Avg. Response',
      value: stats.avgResponseTime ? `${stats.avgResponseTime}h` : 'N/A',
      icon: <ErrorIcon />,
      color: 'secondary'
    }
  ];

  return (
    <Box sx={{ mb: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6" component="h2">
          Ticket Statistics
        </Typography>
        <Tooltip title="Refresh">
          <IconButton 
            onClick={fetchStats}
            disabled={stats.loading}
            size="small"
          >
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Box>
      
      <Grid container spacing={2}>
        {statItems.map((item, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <StatCard
              title={item.title}
              value={item.value}
              icon={item.icon}
              color={item.color}
              loading={stats.loading}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default TicketStats;
