import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Paper, Chip, Typography, CircularProgress, ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import api from '../services/api';
import { formatRupiah, formatDate } from '../utils/format';
import { useSnackbar } from '../contexts/SnackbarContext';
import TopBar from '../components/TopBar';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();

  useEffect(() => {
    const params = {};
    if (statusFilter) params.status = statusFilter;
    api.get('/orders', { params })
      .then((res) => setOrders(res.data.data))
      .catch(() => showSnackbar('Failed to load orders', 'error'))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1280, mx: 'auto' }}>
      <TopBar />
      <Box sx={{ mb: 3 }}>
        <ToggleButtonGroup
          value={statusFilter} exclusive size="small"
          onChange={(_, val) => { setStatusFilter(val || ''); setLoading(true); }}
        >
          <ToggleButton value="">All</ToggleButton>
          <ToggleButton value="open">Open</ToggleButton>
          <ToggleButton value="closed">Closed</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Order #</TableCell>
              <TableCell>Table</TableCell>
              <TableCell>Server</TableCell>
              <TableCell>Items</TableCell>
              <TableCell align="right">Total</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Created</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow
                key={order.id} hover sx={{ cursor: 'pointer' }}
                onClick={() => navigate(`/orders/${order.id}`)}
              >
                <TableCell>#{order.id}</TableCell>
                <TableCell>Table {order.table?.number}</TableCell>
                <TableCell>{order.user?.name}</TableCell>
                <TableCell>{order.items?.length || 0} items</TableCell>
                <TableCell align="right">{formatRupiah(order.total_amount)}</TableCell>
                <TableCell>
                  <Chip size="small" label={order.status}
                    color={order.status === 'open' ? 'warning' : 'success'} />
                </TableCell>
                <TableCell>{formatDate(order.created_at)}</TableCell>
              </TableRow>
            ))}
            {orders.length === 0 && (
              <TableRow><TableCell colSpan={7} align="center">No orders found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
