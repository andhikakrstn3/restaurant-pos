import { useState, useEffect } from 'react';
import {
  Box, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, MenuItem, Chip,
  Typography, CircularProgress, InputAdornment, Select,
  FormControl, InputLabel, Switch, FormControlLabel,
} from '@mui/material';
import { Add, Edit, Delete, Search } from '@mui/icons-material';
import api from '../services/api';
import { formatRupiah } from '../utils/format';
import { useSnackbar } from '../contexts/SnackbarContext';
import TopBar from '../components/TopBar';

const categories = ['appetizers', 'main_course', 'desserts', 'beverages', 'salads'];

const emptyItem = { name: '', description: '', price: '', category: 'main_course', is_available: true };

export default function MenuItemsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyItem);
  const [saving, setSaving] = useState(false);
  const { showSnackbar } = useSnackbar();

  const fetchItems = () => {
    const params = {};
    if (search) params.search = search;
    if (categoryFilter) params.category = categoryFilter;
    api.get('/menu-items', { params })
      .then((res) => setItems(res.data.data))
      .catch(() => showSnackbar('Failed to load menu items', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, [search, categoryFilter]);

  const openDialog = (item = null) => {
    if (item) {
      setEditItem(item);
      setForm({ name: item.name, description: item.description || '', price: item.price, category: item.category, is_available: item.is_available });
    } else {
      setEditItem(null);
      setForm(emptyItem);
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editItem) {
        await api.put(`/menu-items/${editItem.id}`, form);
        showSnackbar('Menu item updated', 'success');
      } else {
        await api.post('/menu-items', form);
        showSnackbar('Menu item created', 'success');
      }
      setDialogOpen(false);
      fetchItems();
    } catch (err) {
      showSnackbar(err.response?.data?.message || 'Failed to save', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this menu item?')) return;
    try {
      await api.delete(`/menu-items/${id}`);
      showSnackbar('Menu item deleted', 'success');
      fetchItems();
    } catch (err) {
      showSnackbar(err.response?.data?.message || 'Failed to delete', 'error');
    }
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1280, mx: 'auto' }}>
      <TopBar />
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          size="small" placeholder="Search..." value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
          sx={{ minWidth: 200 }}
        />
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Category</InputLabel>
          <Select value={categoryFilter} label="Category" onChange={(e) => setCategoryFilter(e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {categories.map(c => <MenuItem key={c} value={c}>{c.replace('_', ' ')}</MenuItem>)}
          </Select>
        </FormControl>
        <Box sx={{ flexGrow: 1 }} />
        <Button variant="contained" startIcon={<Add />} onClick={() => openDialog()}>Add Item</Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Category</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <Typography fontWeight="medium">{item.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{item.description}</Typography>
                </TableCell>
                <TableCell>
                  <Chip size="small" label={item.category.replace('_', ' ')} />
                </TableCell>
                <TableCell align="right">{formatRupiah(item.price)}</TableCell>
                <TableCell>
                  <Chip size="small" label={item.is_available ? 'Available' : 'Unavailable'}
                    color={item.is_available ? 'success' : 'default'} />
                </TableCell>
                <TableCell align="center">
                  <IconButton size="small" onClick={() => openDialog(item)}><Edit /></IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(item.id)}><Delete /></IconButton>
                </TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow><TableCell colSpan={5} align="center">No menu items found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editItem ? 'Edit Menu Item' : 'Add Menu Item'}</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Name" margin="normal" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <TextField fullWidth label="Description" margin="normal" multiline rows={2}
            value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <TextField fullWidth label="Price" margin="normal" type="number"
            value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
          <FormControl fullWidth margin="normal">
            <InputLabel>Category</InputLabel>
            <Select value={form.category} label="Category"
              onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map(c => <MenuItem key={c} value={c}>{c.replace('_', ' ')}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControlLabel
            control={<Switch checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} />}
            label="Available"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
