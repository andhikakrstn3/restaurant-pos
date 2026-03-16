import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Grid, Paper, Typography, Button, IconButton, List,
  ListItem, ListItemText, Divider, Chip, CircularProgress,
  TextField, InputAdornment, Card, CardContent, CardActions,
  ToggleButton, ToggleButtonGroup, Alert,
} from '@mui/material';
import { Add, Remove, Delete, Search, Print, Close } from '@mui/icons-material';
import api from '../services/api';
import { formatRupiah } from '../utils/format';
import { useSnackbar } from '../contexts/SnackbarContext';

const categories = ['appetizers', 'main_course', 'desserts', 'beverages', 'salads'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const { showSnackbar } = useSnackbar();

  const fetchOrder = () => {
    api.get(`/orders/${id}`)
      .then((res) => setOrder(res.data.data))
      .catch(() => navigate('/orders'))
      .finally(() => setLoading(false));
  };

  const fetchMenu = () => {
    const params = { is_available: true };
    if (search) params.search = search;
    if (category) params.category = category;
    api.get('/menu-items', { params })
      .then((res) => setMenuItems(res.data.data));
  };

  useEffect(() => { fetchOrder(); }, [id]);
  useEffect(() => { fetchMenu(); }, [search, category]);

  const addItem = async (menuItemId) => {
    await api.post(`/orders/${id}/items`, { menu_item_id: menuItemId, quantity: 1 });
    fetchOrder();
  };

  const updateQuantity = async (orderItem, delta) => {
    const newQty = orderItem.quantity + delta;
    if (newQty <= 0) {
      await api.delete(`/orders/${id}/items/${orderItem.id}`);
    } else {
      await api.put(`/orders/${id}/items/${orderItem.id}`, { quantity: newQty });
    }
    fetchOrder();
  };

  const removeItem = async (orderItemId) => {
    await api.delete(`/orders/${id}/items/${orderItemId}`);
    fetchOrder();
  };

  const closeOrder = async () => {
    if (!confirm('Close this order and free the table?')) return;
    try {
      await api.put(`/orders/${id}/close`);
      showSnackbar('Order closed successfully', 'success');
      fetchOrder();
    } catch (err) {
      showSnackbar(err.response?.data?.message || 'Failed to close order', 'error');
    }
  };

  const downloadReceipt = async () => {
    try {
      const response = await api.get(`/orders/${id}/receipt`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `receipt-order-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      showSnackbar('Failed to download receipt', 'error');
    }
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  }

  if (!order) return null;

  const currentTotal = order.items?.reduce((sum, item) => sum + item.subtotal, 0) || 0;
  const isClosed = order.status === 'closed';

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Typography variant="h5">Order #{order.id}</Typography>
        <Chip label={`Table ${order.table?.number}`} />
        <Chip label={order.status} color={isClosed ? 'success' : 'warning'} />
        <Box sx={{ flexGrow: 1 }} />
        <Button variant="outlined" onClick={() => navigate('/orders')}>Back</Button>
      </Box>

      <Grid container spacing={3}>
        {/* Left: Menu browser */}
        {!isClosed && (
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>Add Items</Typography>
              <TextField
                fullWidth size="small" placeholder="Search menu..." value={search}
                onChange={(e) => setSearch(e.target.value)} sx={{ mb: 2 }}
                InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
              />
              <ToggleButtonGroup
                value={category} exclusive size="small" sx={{ mb: 2, flexWrap: 'wrap' }}
                onChange={(_, val) => setCategory(val || '')}
              >
                <ToggleButton value="">All</ToggleButton>
                {categories.map(c => (
                  <ToggleButton key={c} value={c}>{c.replace('_', ' ')}</ToggleButton>
                ))}
              </ToggleButtonGroup>
              <Box sx={{ maxHeight: 400, overflowY: 'auto' }}>
                {menuItems.map((item) => (
                  <Card key={item.id} variant="outlined" sx={{ mb: 1 }}>
                    <CardContent sx={{ py: 1, '&:last-child': { pb: 1 } }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">{item.name}</Typography>
                          <Typography variant="caption" color="text.secondary">{formatRupiah(item.price)}</Typography>
                        </Box>
                        <IconButton size="small" color="primary" onClick={() => addItem(item.id)}>
                          <Add />
                        </IconButton>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            </Paper>
          </Grid>
        )}

        {/* Right: Current order */}
        <Grid size={{ xs: 12, md: isClosed ? 12 : 6 }}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>Order Items</Typography>
            {order.items?.length === 0 && (
              <Alert severity="info">No items yet. Add items from the menu.</Alert>
            )}
            <List disablePadding>
              {order.items?.map((item) => (
                <Box key={item.id}>
                  <ListItem
                    disableGutters
                    secondaryAction={
                      !isClosed && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <IconButton size="small" onClick={() => updateQuantity(item, -1)}><Remove /></IconButton>
                          <Typography sx={{ minWidth: 24, textAlign: 'center' }}>{item.quantity}</Typography>
                          <IconButton size="small" onClick={() => updateQuantity(item, 1)}><Add /></IconButton>
                          <IconButton size="small" color="error" onClick={() => removeItem(item.id)}><Delete /></IconButton>
                        </Box>
                      )
                    }
                  >
                    <ListItemText
                      primary={item.menu_item?.name}
                      secondary={
                        <>
                          {formatRupiah(item.unit_price)} x {item.quantity} = {formatRupiah(item.subtotal)}
                        </>
                      }
                    />
                  </ListItem>
                  <Divider />
                </Box>
              ))}
            </List>

            <Box sx={{ mt: 2, pt: 2, borderTop: '2px solid', borderColor: 'divider' }}>
              <Typography variant="h5" align="right">
                Total: {formatRupiah(isClosed ? order.total_amount : currentTotal)}
              </Typography>
            </Box>

            <Box sx={{ mt: 2, display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              {isClosed ? (
                <Button variant="contained" startIcon={<Print />} onClick={downloadReceipt}>
                  Download Receipt
                </Button>
              ) : (
                <Button
                  variant="contained" color="error" startIcon={<Close />}
                  onClick={closeOrder} disabled={!order.items?.length}
                >
                  Close Order
                </Button>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
