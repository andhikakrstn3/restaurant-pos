import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Button, Avatar, Typography, TextField, InputAdornment,
} from '@mui/material';
import { Login, Dashboard, MenuBook, Receipt } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const navItems = [
  { text: 'Dashboard', icon: <Dashboard fontSize="small" />, path: '/' },
  { text: 'Menu Items', icon: <MenuBook fontSize="small" />, path: '/menu-items', auth: true },
  { text: 'Orders', icon: <Receipt fontSize="small" />, path: '/orders', auth: true },
];

export default function TopBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const visibleItems = navItems.filter(item => !item.auth || user);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 1.5 }}>
      <Button
        sx={{
          bgcolor: '#1f2937', color: '#fff', fontWeight: 700, textTransform: 'none',
          borderRadius: '8px', px: 2, py: 0.8, fontSize: '0.9rem',
          '&:hover': { bgcolor: '#374151' },
        }}
        onClick={() => navigate('/')}
      >
        RestaurantPOS
      </Button>

      {/* Nav links */}
      {visibleItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Button
            key={item.text}
            startIcon={item.icon}
            onClick={() => navigate(item.path)}
            sx={{
              textTransform: 'none', fontSize: '0.8rem', borderRadius: '8px', px: 1.5,
              color: isActive ? '#1f2937' : '#9ca3af',
              fontWeight: isActive ? 600 : 400,
              bgcolor: isActive ? '#f3f4f6' : 'transparent',
              '&:hover': { bgcolor: '#f3f4f6' },
            }}
          >
            {item.text}
          </Button>
        );
      })}

      <Box sx={{ flexGrow: 1 }} />

      {user ? (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar sx={{ width: 36, height: 36, bgcolor: '#6b7280', fontSize: '0.85rem' }}>
            {user.name?.charAt(0)}
          </Avatar>
          <Box sx={{ textAlign: 'left' }}>
            <Typography sx={{ fontSize: '0.85rem', fontWeight: 600, color: '#111827', lineHeight: 1.3 }}>
              {user.name}
            </Typography>
            <Typography sx={{ fontSize: '0.7rem', color: '#9ca3af', lineHeight: 1.2 }}>
              {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
            </Typography>
          </Box>
        </Box>
      ) : (
        <Button
          variant="contained" size="small" startIcon={<Login />}
          onClick={() => navigate('/login')}
          sx={{ textTransform: 'none', bgcolor: '#1f2937', borderRadius: '8px', '&:hover': { bgcolor: '#374151' } }}
        >
          Login
        </Button>
      )}
    </Box>
  );
}
