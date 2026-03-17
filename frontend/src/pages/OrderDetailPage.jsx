import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, IconButton, CircularProgress,
  TextField, InputAdornment, Avatar, Chip,
} from '@mui/material';
import {
  Add, Remove, Delete, Search, ArrowBack, Send, Save, Print,
  ContentCopy,
} from '@mui/icons-material';
import api from '../services/api';
import { formatRupiah } from '../utils/format';
import { useAuth } from '../contexts/AuthContext';
import { useSnackbar } from '../contexts/SnackbarContext';

const categories = ['appetizers', 'main_course', 'desserts', 'beverages', 'salads'];
const categoryLabels = {
  appetizers: 'Appetizers',
  main_course: 'Main Course',
  desserts: 'Desserts',
  beverages: 'Beverages',
  salads: 'Salads',
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('appetizers');
  const { user } = useAuth();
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
  const orderDate = new Date(order.created_at).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Top Bar */}
      <Box sx={{ display: 'flex', alignItems: 'center', px: 3, py: 2 }}>
        <IconButton onClick={() => navigate('/')} sx={{ mr: 1 }}>
          <ArrowBack />
        </IconButton>
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: '1.2rem', lineHeight: 1.2 }}>
            Table {order.table?.number}
          </Typography>
          <Chip
            label={isClosed ? 'Closed' : 'New Order'}
            size="small"
            sx={{
              height: 20, fontSize: '0.65rem', fontWeight: 600,
              bgcolor: isClosed ? '#d1fae5' : '#f3f4f6',
              color: isClosed ? '#065f46' : '#374151',
            }}
          />
        </Box>
        <Box sx={{ flexGrow: 1 }} />
        {user && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar sx={{ width: 32, height: 32, bgcolor: '#6b7280', fontSize: '0.8rem' }}>
              {user.name?.charAt(0)}
            </Avatar>
            <Typography sx={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151' }}>
              {user.name}
            </Typography>
          </Box>
        )}
      </Box>

      {/* Main Content */}
      <Box sx={{ display: 'flex', flex: 1, borderTop: '1px solid #e5e7eb' }}>
        {/* Left: Menu Browser */}
        {!isClosed && (
          <Box sx={{ flex: 1, borderRight: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column' }}>
            {/* Category Tabs */}
            <Box sx={{ display: 'flex', gap: 0.5, px: 3, pt: 2, pb: 1, flexWrap: 'wrap' }}>
              {categories.map((c) => (
                <Button
                  key={c}
                  onClick={() => setCategory(c)}
                  sx={{
                    textTransform: 'none',
                    borderRadius: '20px',
                    px: 2, py: 0.5,
                    fontSize: '0.85rem',
                    fontWeight: category === c ? 600 : 400,
                    bgcolor: category === c ? '#1f2937' : 'transparent',
                    color: category === c ? '#fff' : '#6b7280',
                    '&:hover': {
                      bgcolor: category === c ? '#374151' : '#f3f4f6',
                    },
                  }}
                >
                  {categoryLabels[c]}
                </Button>
              ))}
            </Box>

            {/* Search */}
            <Box sx={{ px: 3, py: 1 }}>
              <TextField
                fullWidth size="small" placeholder="Search menu items..."
                value={search} onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ color: '#9ca3af', fontSize: 20 }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
              />
            </Box>

            {/* Menu Items List */}
            <Box sx={{ flex: 1, overflowY: 'auto', px: 3, pb: 2 }}>
              {menuItems.map((item) => (
                <Box
                  key={item.id}
                  sx={{
                    border: '1px solid #e5e7eb',
                    borderRadius: '10px',
                    p: 2, mb: 1.5,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Box>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.95rem', color: '#111827' }}>
                      {item.name}
                    </Typography>
                    <Typography sx={{ fontSize: '0.8rem', color: '#9ca3af', mb: 0.5 }}>
                      {item.description}
                    </Typography>
                    <Typography sx={{ fontWeight: 600, fontSize: '0.95rem', color: '#111827' }}>
                      {formatRupiah(item.price)}
                    </Typography>
                  </Box>
                  <IconButton
                    onClick={() => addItem(item.id)}
                    sx={{
                      bgcolor: '#1f2937', color: '#fff', width: 36, height: 36,
                      '&:hover': { bgcolor: '#374151' },
                    }}
                  >
                    <Add fontSize="small" />
                  </IconButton>
                </Box>
              ))}
              {menuItems.length === 0 && (
                <Typography sx={{ textAlign: 'center', color: '#9ca3af', mt: 4 }}>
                  No menu items found
                </Typography>
              )}
            </Box>
          </Box>
        )}

        {/* Right: Current Order */}
        <Box sx={{
          width: isClosed ? '100%' : 480,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          bgcolor: '#fff',
        }}>
          {/* Order Header */}
          <Box sx={{ px: 3, pt: 3, pb: 2 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', color: '#111827' }}>
              Current Order
            </Typography>
            <Typography sx={{ fontSize: '0.8rem', color: '#9ca3af' }}>
              Table {order.table?.number} • {orderDate}
            </Typography>
          </Box>

          {/* Order Items */}
          <Box sx={{ flex: 1, overflowY: 'auto', px: 3 }}>
            {order.items?.length === 0 && (
              <Typography sx={{ color: '#9ca3af', fontSize: '0.9rem', mt: 2 }}>
                No items yet. Add items from the menu.
              </Typography>
            )}
            {order.items?.map((item) => (
              <Box key={item.id} sx={{ mb: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography sx={{ fontWeight: 600, fontSize: '0.95rem', color: '#111827' }}>
                    {item.menu_item?.name}
                  </Typography>
                  <Typography sx={{ fontWeight: 600, fontSize: '0.95rem', color: '#111827' }}>
                    {formatRupiah(item.subtotal)}
                  </Typography>
                </Box>
                {!isClosed && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <IconButton
                      size="small" onClick={() => updateQuantity(item, -1)}
                      sx={{
                        border: '1px solid #e5e7eb', borderRadius: '6px',
                        width: 28, height: 28,
                      }}
                    >
                      <Remove sx={{ fontSize: 16 }} />
                    </IconButton>
                    <Typography sx={{
                      minWidth: 28, textAlign: 'center', fontSize: '0.85rem',
                      fontWeight: 600, color: '#374151',
                    }}>
                      {item.quantity}
                    </Typography>
                    <IconButton
                      size="small" onClick={() => updateQuantity(item, 1)}
                      sx={{
                        border: '1px solid #e5e7eb', borderRadius: '6px',
                        width: 28, height: 28,
                      }}
                    >
                      <Add sx={{ fontSize: 16 }} />
                    </IconButton>
                    <IconButton size="small" sx={{ color: '#9ca3af', ml: 0.5 }}>
                      <ContentCopy sx={{ fontSize: 16 }} />
                    </IconButton>
                    <IconButton size="small" onClick={() => removeItem(item.id)} sx={{ color: '#9ca3af' }}>
                      <Delete sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Box>
                )}
              </Box>
            ))}
          </Box>

          {/* Footer: Total + Actions */}
          <Box sx={{ px: 3, pb: 3, pt: 2, borderTop: '1px solid #e5e7eb' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '1.1rem' }}>Total:</Typography>
              <Typography sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
                {formatRupiah(isClosed ? order.total_amount : currentTotal)}
              </Typography>
            </Box>

            {isClosed ? (
              <Button
                fullWidth variant="contained" startIcon={<Print />}
                onClick={downloadReceipt}
                sx={{
                  bgcolor: '#1f2937', color: '#fff', textTransform: 'none',
                  borderRadius: '10px', py: 1.3, fontWeight: 600, fontSize: '0.95rem',
                  '&:hover': { bgcolor: '#374151' },
                }}
              >
                Download Receipt
              </Button>
            ) : (
              <>
                <Button
                  fullWidth variant="contained" startIcon={<Send />}
                  onClick={closeOrder} disabled={!order.items?.length}
                  sx={{
                    bgcolor: '#1f2937', color: '#fff', textTransform: 'none',
                    borderRadius: '10px', py: 1.3, fontWeight: 600, fontSize: '0.95rem',
                    mb: 1.5,
                    '&:hover': { bgcolor: '#374151' },
                    '&.Mui-disabled': { bgcolor: '#d1d5db', color: '#9ca3af' },
                  }}
                >
                  Send to Kitchen
                </Button>
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                  <Button
                    fullWidth variant="outlined" startIcon={<Save />}
                    sx={{
                      textTransform: 'none', borderRadius: '10px', py: 1,
                      borderColor: '#e5e7eb', color: '#374151', fontWeight: 500,
                      '&:hover': { borderColor: '#d1d5db', bgcolor: '#f9fafb' },
                    }}
                  >
                    Save Draft
                  </Button>
                  <Button
                    fullWidth variant="outlined" startIcon={<Print />}
                    onClick={downloadReceipt}
                    sx={{
                      textTransform: 'none', borderRadius: '10px', py: 1,
                      borderColor: '#e5e7eb', color: '#374151', fontWeight: 500,
                      '&:hover': { borderColor: '#d1d5db', bgcolor: '#f9fafb' },
                    }}
                  >
                    Print Bill
                  </Button>
                </Box>
              </>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
