import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid, Card, CardContent, Typography, Box, Chip, Paper,
  CircularProgress, Dialog, DialogTitle, DialogContent,
  DialogActions, Button, TextField,
} from '@mui/material';
import { TableBar, CheckCircle } from '@mui/icons-material';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useSnackbar } from '../contexts/SnackbarContext';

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

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <Paper sx={{ p: 2, flex: 1, textAlign: 'center' }}>
          <Typography variant="h4" color="success.main">{available}</Typography>
          <Typography color="text.secondary">Available</Typography>
        </Paper>
        <Paper sx={{ p: 2, flex: 1, textAlign: 'center' }}>
          <Typography variant="h4" color="text.disabled">{occupied}</Typography>
          <Typography color="text.secondary">Occupied</Typography>
        </Paper>
        <Paper sx={{ p: 2, flex: 1, textAlign: 'center' }}>
          <Typography variant="h4">{tables.length}</Typography>
          <Typography color="text.secondary">Total</Typography>
        </Paper>
      </Box>

      <Grid container spacing={2}>
        {tables.map((table) => (
          <Grid size={{ xs: 6, sm: 4, md: 3 }} key={table.id}>
            <Card
              sx={{
                cursor: user ? 'pointer' : 'default',
                bgcolor: table.status === 'available' ? 'success.light' : 'grey.300',
                '&:hover': user ? { opacity: 0.85 } : {},
                transition: 'opacity 0.2s',
              }}
              onClick={() => handleTableClick(table)}
            >
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <TableBar sx={{ fontSize: 36, color: table.status === 'available' ? 'success.dark' : 'grey.600' }} />
                <Typography variant="h6" sx={{ mt: 1 }}>Table {table.number}</Typography>
                <Chip
                  size="small"
                  label={table.status}
                  icon={table.status === 'available' ? <CheckCircle /> : undefined}
                  color={table.status === 'available' ? 'success' : 'default'}
                  sx={{ mt: 1 }}
                />
                <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                  Capacity: {table.capacity}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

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
