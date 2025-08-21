import React from 'react';
import { Outlet } from 'react-router-dom';
import { Box } from '@mui/material';

const SupportLayout = () => {
  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Box
        component="main"
        sx={{
          width: '100%',
          p: 3,
          minHeight: '100vh',
          backgroundImage: 'linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%)'
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default SupportLayout;
