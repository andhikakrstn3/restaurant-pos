import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Paper, CircularProgress, Dialog, DialogTitle,
  DialogContent, DialogActions, Button, TextField,
} from '@mui/material';
import { GridView, ViewList } from '@mui/icons-material';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useSnackbar } from '../contexts/SnackbarContext';

const statusColors = {
  available: { bg: '#c8d8c8', text: '#4a6a4a', label: 'Available' },
  occupied: { bg: '#6b7280', text: '#ffffff', label: 'Occupied' },
};

export default function DashboardPage() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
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

  // Group tables into rows of 6
  const rows = [];
  for (let i = 0; i < tables.length; i += 6) {
    rows.push(tables.slice(i, i + 6));
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Table Management</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="contained" size="small" startIcon={<GridView />}
            sx={{ bgcolor: '#1f2937', '&:hover': { bgcolor: '#374151' }, textTransform: 'none' }}>
            Floor Plan
          </Button>
          <Button variant="outlined" size="small" startIcon={<ViewList />}
            sx={{ color: '#6b7280', borderColor: '#d1d5db', textTransform: 'none' }}>
            List View
          </Button>
        </Box>
      </Box>

      {/* Legend */}
      <Paper sx={{ p: 3, mb: 0, borderRadius: '12px 12px 0 0', bgcolor: '#f9fafb', border: '1px solid #e5e7eb', borderBottom: 'none' }}>
        <Typography variant="subtitle2" sx={{ mb: 1.5, color: '#374151' }}>Table Status</Typography>
        <Box sx={{ display: 'flex', gap: 3 }}>
          {Object.entries(statusColors).map(([key, val]) => (
            <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
              <Box sx={{ width: 12, height: 12, borderRadius: '2px', bgcolor: val.bg }} />
              <Typography variant="caption" sx={{ color: '#6b7280' }}>{val.label}</Typography>
            </Box>
          ))}
        </Box>
      </Paper>

      {/* Main content: Table grid + Quick Stats side by side */}
      <Paper sx={{ p: 3, borderRadius: '0 0 12px 12px', border: '1px solid #e5e7eb', borderTop: 'none' }}>
        <Box sx={{ display: 'flex', gap: 3 }}>
          {/* Table Grid */}
          <Box sx={{ flex: 1 }}>
            {rows.map((row, rowIdx) => (
              <Box key={rowIdx} sx={{ display: 'flex', gap: 1.5, mb: 1.5 }}>
                {row.map((table) => {
                  const colors = statusColors[table.status] || statusColors.available;
                  return (
                    <Box
                      key={table.id}
                      onClick={() => handleTableClick(table)}
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: '10px',
                        bgcolor: colors.bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: user ? 'pointer' : 'default',
                        transition: 'all 0.2s',
                        '&:hover': user ? { transform: 'scale(1.05)', boxShadow: 3 } : {},
                      }}
                    >
                      <Typography variant="h6" sx={{ color: colors.text, fontWeight: 600 }}>
                        {table.number}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            ))}
          </Box>

          {/* Quick Stats */}
          <Box sx={{ width: 180, flexShrink: 0 }}>
            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>Quick Stats</Typography>
            <Paper variant="outlined" sx={{ p: 2, mb: 1.5, borderRadius: '8px' }}>
              <Typography variant="h5" fontWeight="bold">{available}</Typography>
              <Typography variant="caption" color="text.secondary">Available Tables</Typography>
            </Paper>
            <Paper variant="outlined" sx={{ p: 2, mb: 1.5, borderRadius: '8px' }}>
              <Typography variant="h5" fontWeight="bold">{occupied}</Typography>
              <Typography variant="caption" color="text.secondary">Occupied Tables</Typography>
            </Paper>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
              <Typography variant="h5" fontWeight="bold">{tables.length}</Typography>
              <Typography variant="caption" color="text.secondary">Total Tables</Typography>
            </Paper>
          </Box>
        </Box>
      </Paper>

      {/* Dialog */}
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
    </Box>
  );
}
