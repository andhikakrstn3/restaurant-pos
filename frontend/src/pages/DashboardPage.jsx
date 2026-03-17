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

const legendItems = [
  { color: '#b0bfaa', label: 'Available' },
  { color: '#6b7280', label: 'Occupied' },
  { color: '#4b5563', label: 'Reserved' },
  { color: '#d1d5db', label: 'Inactive' },
];

const tableColors = {
  available: { bg: '#b0bfaa', text: '#3d5a3d' },
  occupied:  { bg: '#6b7280', text: '#f3f4f6' },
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
            sx={{ bgcolor: '#1f2937', '&:hover': { bgcolor: '#374151' }, textTransform: 'none', borderRadius: '8px', px: 2 }}>
            Floor Plan
          </Button>
          <Button variant="outlined" size="small" startIcon={<ViewList />}
            sx={{ color: '#6b7280', borderColor: '#d1d5db', textTransform: 'none', borderRadius: '8px', px: 2 }}>
            List View
          </Button>
        </Box>
      </Box>

      {/* Main Card */}
      <Paper sx={{ borderRadius: '12px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        {/* Legend */}
        <Box sx={{ px: 3, pt: 2.5, pb: 2, bgcolor: '#ffffff' }}>
          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: '#111827', fontSize: '0.8rem' }}>
            Table Status
          </Typography>
          <Box sx={{ display: 'flex', gap: 2.5 }}>
            {legendItems.map((item) => (
              <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                <Box sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: item.color }} />
                <Typography sx={{ fontSize: '0.7rem', color: '#6b7280' }}>{item.label}</Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Grid + Quick Stats */}
        <Box sx={{ display: 'flex', bgcolor: '#f9fafb', borderTop: '1px solid #f3f4f6' }}>
          {/* Table Grid */}
          <Box sx={{ flex: 1, p: 3 }}>
            {rows.map((row, rowIdx) => (
              <Box key={rowIdx} sx={{ display: 'flex', gap: 1.5, mb: rowIdx < rows.length - 1 ? 1.5 : 0 }}>
                {row.map((table) => {
                  const c = tableColors[table.status] || tableColors.available;
                  return (
                    <Box
                      key={table.id}
                      onClick={() => handleTableClick(table)}
                      sx={{
                        width: 88,
                        height: 76,
                        borderRadius: '10px',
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

          {/* Quick Stats */}
          <Box sx={{ width: 170, flexShrink: 0, p: 3, pl: 0 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1.5, fontSize: '0.95rem' }}>
              Quick Stats
            </Typography>
            {[
              { value: available, label: 'Available Tables' },
              { value: occupied, label: 'Occupied Tables' },
              { value: tables.length, label: 'Total Tables' },
            ].map((stat) => (
              <Box
                key={stat.label}
                sx={{
                  bgcolor: '#e5e7eb',
                  borderRadius: '8px',
                  p: 1.5,
                  mb: 1.5,
                  '&:last-child': { mb: 0 },
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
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
