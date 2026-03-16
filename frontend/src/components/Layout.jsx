import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItemButton,
  ListItemIcon, ListItemText, IconButton, Divider, Button,
} from '@mui/material';
import {
  Menu as MenuIcon, Dashboard, Restaurant, Receipt,
  MenuBook, Logout, Login,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const drawerWidth = 240;

const allMenuItems = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/', public: true },
  { text: 'Menu Items', icon: <MenuBook />, path: '/menu-items', public: false },
  { text: 'Orders', icon: <Receipt />, path: '/orders', public: false },
];

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const visibleMenuItems = allMenuItems.filter(item => item.public || user);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const drawer = (
    <Box>
      <Toolbar>
        <Restaurant sx={{ mr: 1 }} />
        <Typography variant="h6" noWrap>POS System</Typography>
      </Toolbar>
      <Divider />
      <List>
        {visibleMenuItems.map((item) => (
          <ListItemButton
            key={item.text}
            selected={location.pathname === item.path}
            onClick={() => { navigate(item.path); setMobileOpen(false); }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItemButton>
        ))}
      </List>
      <Divider />
      <Box sx={{ p: 2 }}>
        {user ? (
          <>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {user.name}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
              {user.role?.toUpperCase()}
            </Typography>
            <Button size="small" startIcon={<Logout />} onClick={handleLogout}>
              Logout
            </Button>
          </>
        ) : (
          <Button size="small" variant="contained" startIcon={<Login />} onClick={() => navigate('/login')}>
            Login
          </Button>
        )}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ width: { sm: `calc(100% - ${drawerWidth}px)` }, ml: { sm: `${drawerWidth}px` } }}>
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={() => setMobileOpen(!mobileOpen)} sx={{ mr: 2, display: { sm: 'none' } }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap>
            {allMenuItems.find(i => i.path === location.pathname)?.text || 'Restaurant POS'}
          </Typography>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { width: drawerWidth } }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{ display: { xs: 'none', sm: 'block' }, '& .MuiDrawer-paper': { width: drawerWidth } }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${drawerWidth}px)` } }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
