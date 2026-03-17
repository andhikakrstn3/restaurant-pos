import { Outlet } from 'react-router-dom';
import { Box } from '@mui/material';

export default function Layout() {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f3f4f6' }}>
      <Outlet />
    </Box>
  );
}
