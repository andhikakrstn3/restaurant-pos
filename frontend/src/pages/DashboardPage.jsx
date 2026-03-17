import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Paper, CircularProgress, Dialog, DialogTitle,
  DialogContent, DialogActions, Button, TextField, Avatar,
  InputAdornment, Chip,
} from '@mui/material';
import { GridView, ViewList, Search, Login, Logout } from '@mui/icons-material';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useSnackbar } from '../contexts/SnackbarContext';

const COLS = 6;

const legendItems = [
  { color: '#9ca3af', label: 'Available' },
  { color: '#6b7280', label: 'Occupied' },
  { color: '#4b5563', label: 'Reserved' },
  { color: '#d1d5db', label: 'Inactive' },
];

const tableColors = {
  available: { bg: '#9ca3af', text: '#374151' },
  occupied:  { bg: '#6b7280', text: '#f3f4f6' },
  reserved:  { bg: '#4b5563', text: '#e5e7eb' },
  inactive:  { bg: '#d1d5db', text: '#9ca3af' },
};

export default function DashboardPage() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [notes, setNotes] = useState('');
  const { user } = useAuth();
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const fetchTables = () => {
    api.get('/tables')
      .then((res) => setTables(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTables(); }, []);

  const available = tables.filter(t => t.status === 'available').length;
  const occupied = tables.filter(t => t.status === 'occupied').length;
  const reserved = tables.filter(t => t.status === 'reserved').length;
  const inactive = tables.filter(t => t.status === 'inactive').length;

  const handleTableClick = (table) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (table.status === 'occupied' && table.current_order) {
      navigate(`/orders/${table.current_order.id}`);
    } else if (table.status === 'available') {
      setSelectedTable(table);
      setNotes('');
      setDialogOpen(true);
    } else {
      setSelectedTable(table);
      setStatusDialogOpen(true);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await api.put(`/tables/${selectedTable.id}`, { status: newStatus });
      showSnackbar(`Table ${selectedTable.number} set to ${newStatus}`, 'success');
      setStatusDialogOpen(false);
      fetchTables();
    } catch (err) {
      showSnackbar(err.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  const handleCreateOrder = async () => {
    try {
      const res = await api.post('/orders', {
        table_id: selectedTable.id,
        notes: notes || null,
      });
      setDialogOpen(false);
      navigate(`/orders/${res.data.id}`);
    } catch (err) {
      showSnackbar(err.response?.data?.message || 'Failed to create order', 'error');
    }
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  }

  const rows = [];
  for (let i = 0; i < tables.length; i += COLS) {
    rows.push(tables.slice(i, i + COLS));
  }

  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch {}
    window.location.reload();
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1280, mx: 'auto' }}>
      {/* Top Bar */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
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
        <TextField
          size="small" placeholder="Search table..."
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: '#9ca3af', fontSize: 20 }} /></InputAdornment> }}
          sx={{
            width: 240,
            '& .MuiOutlinedInput-root': { borderRadius: '8px', bgcolor: '#fff' },
          }}
        />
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

      {/* Table Management Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Table Management</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="contained" size="small" startIcon={<GridView />}
            sx={{ bgcolor: '#1f2937', '&:hover': { bgcolor: '#374151' }, textTransform: 'none', borderRadius: '8px', px: 2 }}>
            Floor Plan
          </Button>
          <Button variant="outlined" size="small" startIcon={<ViewList />}
            sx={{ color: '#6b7280', borderColor: '#d1d5db', textTransform: 'none', borderRadius: '8px', px: 2 }}>
            List View
          </Button>
        </Box>
      </Box>

      {/* Legend Card */}
      <Paper sx={{ borderRadius: '12px', border: '1px solid #e5e7eb', px: 3, py: 2, mb: 2 }}>
        <Typography sx={{ mb: 1, fontWeight: 700, color: '#111827', fontSize: '0.85rem' }}>
          Table Status
        </Typography>
        <Box sx={{ display: 'flex', gap: 2.5 }}>
          {legendItems.map((item) => (
            <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
              <Box sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: item.color }} />
              <Typography sx={{ fontSize: '0.75rem', color: '#6b7280' }}>{item.label}</Typography>
            </Box>
          ))}
        </Box>
      </Paper>

      {/* Grid + Quick Stats Card */}
      <Paper sx={{ borderRadius: '12px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        <Box sx={{ display: 'flex', p: 3, gap: 3 }}>
          {/* Table Grid - takes remaining space */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            {rows.map((row, rowIdx) => (
              <Box
                key={rowIdx}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${COLS}, 1fr)`,
                  gap: 1.5,
                  mb: rowIdx < rows.length - 1 ? 1.5 : 0,
                }}
              >
                {row.map((table) => {
                  const c = tableColors[table.status] || tableColors.available;
                  return (
                    <Box
                      key={table.id}
                      onClick={() => handleTableClick(table)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        if (!user) return;
                        setSelectedTable(table);
                        setStatusDialogOpen(true);
                      }}
                      sx={{
                        aspectRatio: '1.5',
                        borderRadius: '12px',
                        bgcolor: c.bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: user ? 'pointer' : 'default',
                        transition: 'all 0.15s ease',
                        '&:hover': user ? { transform: 'scale(1.04)', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' } : {},
                      }}
                    >
                      <Typography sx={{ color: c.text, fontWeight: 600, fontSize: '1.1rem' }}>
                        {table.number}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            ))}
          </Box>

          {/* Quick Stats - fixed width beside grid */}
          <Box sx={{ width: 160, flexShrink: 0 }}>
            <Typography sx={{ fontWeight: 700, mb: 1.5, fontSize: '0.95rem' }}>
              Quick Stats
            </Typography>
            {[
              { value: available, label: 'Available Tables' },
              { value: occupied, label: 'Occupied Tables' },
              { value: reserved, label: 'Reserved Tables' },
              { value: inactive, label: 'Inactive Tables' },
            ].map((stat) => (
              <Box
                key={stat.label}
                sx={{
                  bgcolor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  p: 1.5,
                  mb: 1.5,
                  '&:last-child': { mb: 0 },
                }}
              >
                <Typography sx={{ fontWeight: 700, fontSize: '1.3rem', lineHeight: 1.2 }}>
                  {stat.value}
                </Typography>
                <Typography sx={{ fontSize: '0.7rem', color: '#6b7280', mt: 0.3 }}>
                  {stat.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Paper>

      {/* New Order Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Open New Order - Table {selectedTable?.number}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth label="Notes (optional)" margin="normal" multiline rows={2}
            value={notes} onChange={(e) => setNotes(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateOrder}>Open Order</Button>
        </DialogActions>
      </Dialog>

      {/* Change Status Dialog */}
      <Dialog open={statusDialogOpen} onClose={() => setStatusDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Table {selectedTable?.number} — Change Status</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: '0.85rem', color: '#6b7280', mb: 2 }}>
            Current status: <Chip size="small" label={selectedTable?.status} sx={{ ml: 0.5 }} />
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {['available', 'reserved', 'inactive'].filter(s => s !== selectedTable?.status).map((status) => {
              const c = tableColors[status];
              return (
                <Button
                  key={status}
                  variant="outlined"
                  fullWidth
                  onClick={() => handleStatusChange(status)}
                  sx={{
                    justifyContent: 'flex-start', textTransform: 'none',
                    borderColor: '#e5e7eb', color: '#374151', borderRadius: '10px',
                    py: 1.2, gap: 1.5,
                    '&:hover': { borderColor: c.bg, bgcolor: `${c.bg}15` },
                  }}
                >
                  <Box sx={{ width: 14, height: 14, borderRadius: '3px', bgcolor: c.bg }} />
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              );
            })}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialogOpen(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
