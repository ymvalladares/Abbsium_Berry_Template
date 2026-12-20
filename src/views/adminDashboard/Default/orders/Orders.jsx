import { useState, useEffect, useMemo, Fragment } from 'react';
import {
  Box,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Checkbox,
  IconButton,
  TextField,
  MenuItem,
  InputAdornment,
  Avatar,
  Chip,
  Menu,
  MenuItem as MuiMenuItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Collapse
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import KeyIcon from '@mui/icons-material/Key';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import FilterListIcon from '@mui/icons-material/FilterList';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import { useColorScheme } from '@mui/material/styles';

import api from '../../../../services/AxiosService';
import { useNotification } from 'contexts/NotificationContext';
import { gridSpacing } from 'store/constant';

const STATUS_COLORS = {
  Pending: { bg: 'rgba(6,182,212,0.08)', color: '#06b6d4', border: 'rgba(6,182,212,0.2)' },
  Completed: { bg: 'rgba(249,115,22,0.08)', color: '#f97316', border: 'rgba(249,115,22,0.2)' },
  Shipped: { bg: 'rgba(59,130,246,0.08)', color: '#3b82f6', border: 'rgba(59,130,246,0.2)' },
  Processing: { bg: 'rgba(139,92,246,0.08)', color: '#8b5cf6', border: 'rgba(139,92,246,0.2)' },
  Cancelled: { bg: 'rgba(239,68,68,0.08)', color: '#ef4444', border: 'rgba(239,68,68,0.2)' },
  Payment: { bg: 'rgba(59,130,246,0.08)', color: '#3b82f6', border: 'rgba(59,130,246,0.2)' },
  'Payment Failed': { bg: 'rgba(239,68,68,0.08)', color: '#ef4444', border: 'rgba(239,68,68,0.2)' },
  Refunded: { bg: 'rgba(100,116,139,0.08)', color: '#64748b', border: 'rgba(100,116,139,0.2)' },
  Trialing: { bg: 'rgba(16,185,129,0.08)', color: '#10b981', border: 'rgba(16,185,129,0.2)' },
  Unpaid: { bg: 'rgba(249,115,22,0.08)', color: '#f97316', border: 'rgba(249,115,22,0.2)' },
  'Past Due': { bg: 'rgba(239,68,68,0.08)', color: '#ef4444', border: 'rgba(239,68,68,0.2)' },
  Suspended: { bg: 'rgba(100,116,139,0.08)', color: '#64748b', border: 'rgba(100,116,139,0.2)' }
};

function Orders() {
  const notify = useNotification();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [filters, setFilters] = useState({
    orderId: '',
    customerName: '',
    status: '',
    amount: '',
    address: '',
    date: ''
  });
  const [search, setSearch] = useState('');

  // Dialogs
  const [openDelete, setOpenDelete] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [openReset, setOpenReset] = useState(false);
  const [orderToReset, setOrderToReset] = useState(null);

  // Action menu
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuOrder, setMenuOrder] = useState(null);

  // Expanded rows
  const [expandedRows, setExpandedRows] = useState([]);

  // Show/hide filters
  const [showFilters, setShowFilters] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/Order', { params: { page: 1, pageSize: 100 } });
      setOrders(response.data.orders || response.data || []);
    } catch (err) {
      console.error('Error fetching orders:', err);
      notify.error('Could not load orders', 'Error');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/Order/stats');
      setStats(response.data || {});
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchStats();
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      // Search filter
      if (search) {
        const q = search.toLowerCase();
        const customerName = (o.user_data?.userName || o.userId || '').toLowerCase();
        const orderId = (o.id || '').toLowerCase();
        const email = (o.user_data?.email || o.stripeCustomerEmail || '').toLowerCase();
        if (!customerName.includes(q) && !orderId.includes(q) && !email.includes(q)) {
          return false;
        }
      }
      
      if (filters.orderId && !o.id?.toLowerCase().includes(filters.orderId.toLowerCase())) return false;
      if (filters.customerName) {
        const name = (o.user_data?.userName || o.userId || '').toLowerCase();
        if (!name.includes(filters.customerName.toLowerCase())) return false;
      }
      if (filters.status && o.status !== filters.status) return false;
      if (filters.amount) {
        const amount = String(o.amount || '');
        if (!amount.includes(filters.amount)) return false;
      }
      if (filters.address) {
        const address = (o.user_data?.address || '').toLowerCase();
        if (!address.includes(filters.address.toLowerCase())) return false;
      }
      if (filters.date) {
        const orderDate = new Date(o.createdAt).toLocaleDateString();
        if (!orderDate.includes(filters.date)) return false;
      }
      return true;
    });
  }, [orders, filters, search]);

  const paginatedOrders = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredOrders.slice(start, start + rowsPerPage);
  }, [filteredOrders, page, rowsPerPage]);

  const handleChangePage = (_, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const handleSelectAll = (e) => {
    setSelectedOrders(e.target.checked ? paginatedOrders.map((o) => o.id) : []);
  };

  const handleSelectOrder = (id) => {
    setSelectedOrders((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleOpenAction = (event, order) => {
    setAnchorEl(event.currentTarget);
    setMenuOrder(order);
  };

  const handleCloseAction = () => {
    setAnchorEl(null);
    setMenuOrder(null);
  };

  const toggleExpand = (orderId) => {
    setExpandedRows((prev) =>
      prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]
    );
  };

  const allSelected = paginatedOrders.length > 0 && paginatedOrders.every((o) => selectedOrders.includes(o.id));

  const handleDeleteOrder = async () => {
    // Implement delete logic here
    setOpenDelete(false);
    setOrderToDelete(null);
  };

  const handleResetPassword = async () => {
    // Implement reset logic here
    setOpenReset(false);
    setOrderToReset(null);
  };

  const formatDate = (date) => {
    if (!date) return '—';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) + ' ' +
      d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);
  };

  return (
    <Grid container spacing={gridSpacing}>
      <Grid size={12}>
        {/* Stats Cards - Estilo Dashboard */}
        <Box sx={{ mb: 3, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 2 }}>
          {/* Total Revenue */}
          <Card sx={{
            p: { xs: 2, sm: 2.5 },
            bgcolor: isDark ? '#0f172a' : '#ffffff',
            borderRadius: 3,
            border: '1px solid',
            borderColor: isDark ? '#1e293b' : '#e2e8f0',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: isDark ? 'none' : '0 1px 3px rgba(0,0,0,0.08)'
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: isDark ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <ShoppingCartIcon sx={{ fontSize: 20, color: '#3b82f6' }} />
              </Box>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                bgcolor: isDark ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)',
                px: 1,
                py: 0.5,
                borderRadius: 1.5
              }}>
                <TrendingUpIcon sx={{ fontSize: 14, color: '#22c55e' }} />
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#22c55e' }}>3.2%</Typography>
              </Box>
            </Box>
            <Typography sx={{ fontSize: '0.8125rem', color: isDark ? '#94a3b8' : '#64748b', mb: 0.5, fontWeight: 500 }}>Total Revenue</Typography>
            <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, color: isDark ? '#ffffff' : '#0f172a', mb: 0.5 }}>${(stats.totalRevenue || 0).toFixed(1)}k</Typography>
            <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#94a3b8' }}>11,960 orders in 2026</Typography>
          </Card>

          {/* Pending Orders */}
          <Card sx={{
            p: { xs: 2, sm: 2.5 },
            bgcolor: isDark ? '#0f172a' : '#ffffff',
            borderRadius: 3,
            border: '1px solid',
            borderColor: isDark ? '#1e293b' : '#e2e8f0',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: isDark ? 'none' : '0 1px 3px rgba(0,0,0,0.08)'
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: isDark ? 'rgba(6, 182, 212, 0.15)' : 'rgba(6, 182, 212, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <ShoppingCartIcon sx={{ fontSize: 20, color: '#06b6d4' }} />
              </Box>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                bgcolor: isDark ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)',
                px: 1,
                py: 0.5,
                borderRadius: 1.5
              }}>
                <TrendingUpIcon sx={{ fontSize: 14, color: '#22c55e' }} />
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#22c55e' }}>9%</Typography>
              </Box>
            </Box>
            <Typography sx={{ fontSize: '0.8125rem', color: isDark ? '#94a3b8' : '#64748b', mb: 0.5, fontWeight: 500 }}>Pending Orders</Typography>
            <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, color: isDark ? '#ffffff' : '#0f172a', mb: 1 }}>{stats.pendingOrders || 0}</Typography>
            {/* Mini Bar Chart */}
            <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 0.5, height: 32 }}>
              {[40, 55, 45, 60, 75, 50, 65, 80, 70, 85, 75, 90].map((h, i) => (
                <Box
                  key={i}
                  sx={{
                    flex: 1,
                    height: `${h}%`,
                    bgcolor: i === 11 ? '#06b6d4' : isDark ? '#334155' : '#cbd5e1',
                    borderRadius: 0.5,
                    minHeight: 4
                  }}
                />
              ))}
            </Box>
          </Card>

          {/* Completed Orders */}
          <Card sx={{
            p: { xs: 2, sm: 2.5 },
            bgcolor: isDark ? '#0f172a' : '#ffffff',
            borderRadius: 3,
            border: '1px solid',
            borderColor: isDark ? '#1e293b' : '#e2e8f0',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: isDark ? 'none' : '0 1px 3px rgba(0,0,0,0.08)'
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: isDark ? 'rgba(249, 115, 22, 0.15)' : 'rgba(249, 115, 22, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <CheckCircleIcon sx={{ fontSize: 20, color: '#f97316' }} />
              </Box>
              <Box sx={{
                px: 1.5,
                py: 0.5,
                borderRadius: 1.5,
                bgcolor: isDark ? 'rgba(249, 115, 22, 0.15)' : 'rgba(249, 115, 22, 0.1)',
                display: 'flex',
                alignItems: 'center',
                gap: 0.5
              }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#f97316' }} />
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#f97316' }}>Completed</Typography>
              </Box>
            </Box>
            <Typography sx={{ fontSize: '0.8125rem', color: isDark ? '#94a3b8' : '#64748b', mb: 0.5, fontWeight: 500 }}>Completed Orders</Typography>
            <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, color: isDark ? '#ffffff' : '#0f172a', mb: 1 }}>{((stats.completedOrders || 0) / 1000).toFixed(1)}k</Typography>
            {/* Progress Bar */}
            <Box sx={{ mb: 0.5 }}>
              <Box sx={{
                height: 6,
                bgcolor: isDark ? '#1e293b' : '#e2e8f0',
                borderRadius: 3,
                overflow: 'hidden'
              }}>
                <Box sx={{
                  height: '100%',
                  width: '74%',
                  bgcolor: '#f97316',
                  borderRadius: 3
                }} />
              </Box>
            </Box>
            <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#94a3b8' }}>74% reviewed in the last 90 days</Typography>
          </Card>

          {/* Shipping Orders */}
          <Card sx={{
            p: { xs: 2, sm: 2.5 },
            bgcolor: isDark ? '#0f172a' : '#ffffff',
            borderRadius: 3,
            border: '1px solid',
            borderColor: isDark ? '#1e293b' : '#e2e8f0',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: isDark ? 'none' : '0 1px 3px rgba(0,0,0,0.08)'
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: isDark ? 'rgba(16, 185, 129, 0.15)' : 'rgba(16, 185, 129, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <LocalShippingIcon sx={{ fontSize: 20, color: '#10b981' }} />
              </Box>
              <Box sx={{
                px: 1.5,
                py: 0.5,
                borderRadius: 1.5,
                bgcolor: isDark ? 'rgba(16, 185, 129, 0.15)' : 'rgba(16, 185, 129, 0.1)',
                display: 'flex',
                alignItems: 'center',
                gap: 0.5
              }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#10b981' }} />
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#10b981' }}>Active</Typography>
              </Box>
            </Box>
            <Typography sx={{ fontSize: '0.8125rem', color: isDark ? '#94a3b8' : '#64748b', mb: 0.5, fontWeight: 500 }}>Shipping Orders</Typography>
            <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, color: isDark ? '#ffffff' : '#0f172a', mb: 0.5 }}>{stats.shippingOrders || 0}</Typography>
            <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#94a3b8', mb: 1 }}>12,514 accounts</Typography>
            {/* Mini Bar Chart */}
            <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 0.5, height: 32 }}>
              {[30, 45, 55, 50, 65, 70, 60, 75, 80, 85, 75, 95].map((h, i) => (
                <Box
                  key={i}
                  sx={{
                    flex: 1,
                    height: `${h}%`,
                    bgcolor: i === 11 ? '#10b981' : isDark ? '#334155' : '#cbd5e1',
                    borderRadius: 0.5,
                    minHeight: 4
                  }}
                />
              ))}
            </Box>
          </Card>
        </Box>
      </Grid>

      {/* Orders Table Section */}
      <Grid size={12}>
        <Card sx={{
          borderRadius: 2,
          border: '1px solid',
          borderColor: isDark ? '#334155' : '#e2e8f0',
          bgcolor: isDark ? '#1e293b' : '#fff',
          p: 3
        }}>
          {/* Toolbar - Search + Filter + Export */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5, mb: 3, flexWrap: 'wrap' }}>
            <TextField
              size="small"
              placeholder="Search orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: 20 }} />
                  </InputAdornment>
                ),
                sx: {
                  bgcolor: isDark ? '#0f172a' : '#fff',
                  color: isDark ? '#e2e8f0' : '#1e293b',
                  borderRadius: 2.5,
                  fontSize: '0.875rem',
                  '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
                  '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
                  '&.Mui-focused fieldset': { borderColor: '#3b82f6' },
                  '& .MuiInputBase-input::placeholder': { color: isDark ? '#64748b' : '#94a3b8', opacity: 1 },
                  minHeight: 42
                }
              }}
              sx={{ width: { xs: '100%', sm: 'auto' }, minWidth: { xs: '100%', sm: 220 }, flex: { sm: 1 } }}
            />
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 1, sm: 1.5 }, justifyContent: { sm: 'flex-end' } }}>
              <Button
                variant="outlined"
                size="small"
                onClick={() => setShowFilters(!showFilters)}
                startIcon={showFilters ? <CloseIcon sx={{ fontSize: 18 }} /> : <FilterListIcon sx={{ fontSize: 18 }} />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 500,
                  fontSize: '0.8125rem',
                  borderRadius: 2.5,
                  borderColor: isDark ? '#334155' : '#e2e8f0',
                  color: isDark ? '#cbd5e1' : '#475569',
                  px: { xs: 1.5, sm: 2.5 },
                  height: 40,
                  flex: { xs: 1, sm: 'none' },
                  '&:hover': { borderColor: isDark ? '#475569' : '#cbd5e1', bgcolor: isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc' }
                }}
              >
                {showFilters ? 'Close' : 'Filter'}
              </Button>
              <Button
                variant="outlined"
                size="small"
                startIcon={<DownloadIcon sx={{ fontSize: 18 }} />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 500,
                  fontSize: '0.8125rem',
                  borderRadius: 2.5,
                  borderColor: isDark ? '#334155' : '#e2e8f0',
                  color: isDark ? '#cbd5e1' : '#475569',
                  px: { xs: 1.5, sm: 2.5 },
                  height: 40,
                  flex: { xs: 1, sm: 'none' },
                  '&:hover': { borderColor: isDark ? '#475569' : '#cbd5e1', bgcolor: isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc' }
                }}
              >
                Export
              </Button>
            </Box>
          </Box>

        {/* Other Filters - collapsible */}
        <Collapse in={showFilters} timeout={200}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
            <TextField
              size="small"
              placeholder="Order ID"
              value={filters.orderId}
              onChange={(e) => setFilters((f) => ({ ...f, orderId: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: isDark ? '#0f172a' : '#fff',
                  '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
                  '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
                  '&.Mui-focused fieldset': { borderColor: '#3b82f6' },
                  '& .MuiInputBase-input::placeholder': { color: isDark ? '#64748b' : '#94a3b8', opacity: 1 }
                }
              }}
            />
            <TextField
              size="small"
              placeholder="Customer Name"
              value={filters.customerName}
              onChange={(e) => setFilters((f) => ({ ...f, customerName: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: isDark ? '#0f172a' : '#fff',
                  '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
                  '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
                  '&.Mui-focused fieldset': { borderColor: '#3b82f6' },
                  '& .MuiInputBase-input::placeholder': { color: isDark ? '#64748b' : '#94a3b8', opacity: 1 }
                }
              }}
            />
            <TextField
              size="small"
              select
              placeholder="Status"
              value={filters.status}
              onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: isDark ? '#0f172a' : '#fff',
                  '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
                  '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
                  '&.Mui-focused fieldset': { borderColor: '#3b82f6' }
                }
              }}
            >
              <MenuItem value="">All</MenuItem>
              {Object.keys(STATUS_COLORS).map((status) => (
                <MenuItem key={status} value={status}>{status}</MenuItem>
              ))}
            </TextField>
            <TextField
              size="small"
              placeholder="Amount"
              value={filters.amount}
              onChange={(e) => setFilters((f) => ({ ...f, amount: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: isDark ? '#0f172a' : '#fff',
                  '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
                  '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
                  '&.Mui-focused fieldset': { borderColor: '#3b82f6' },
                  '& .MuiInputBase-input::placeholder': { color: isDark ? '#64748b' : '#94a3b8', opacity: 1 }
                }
              }}
            />
            <TextField
              size="small"
              placeholder="Address"
              value={filters.address}
              onChange={(e) => setFilters((f) => ({ ...f, address: e.target.value }))}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: isDark ? '#0f172a' : '#fff',
                  '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
                  '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
                  '&.Mui-focused fieldset': { borderColor: '#3b82f6' },
                  '& .MuiInputBase-input::placeholder': { color: isDark ? '#64748b' : '#94a3b8', opacity: 1 }
                }
              }}
            />
            <TextField
              size="small"
              type="date"
              placeholder="Filter Date"
              value={filters.date}
              onChange={(e) => setFilters((f) => ({ ...f, date: e.target.value }))}
              InputLabelProps={{ shrink: true }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <CalendarTodayIcon fontSize="small" sx={{ color: isDark ? '#64748b' : '#94a3b8' }} />
                  </InputAdornment>
                )
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: isDark ? '#0f172a' : '#fff',
                  '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
                  '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
                  '&.Mui-focused fieldset': { borderColor: '#3b82f6' }
                }
              }}
            />
          </Box>
        </Collapse>

        {/* Table */}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: isDark ? '#0f172a' : '#f8fafc' }}>
                <TableCell padding="checkbox" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                  <Checkbox checked={allSelected} onChange={handleSelectAll} size="small" />
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                  ID
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                  Customer
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                  Status
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                  Date
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                  Amount
                </TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                  Address
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, fontSize: '0.8125rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell padding="checkbox" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}><Checkbox disabled size="small" /></TableCell>
                      <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>—</TableCell>
                      <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ width: 32, height: 32, bgcolor: isDark ? '#334155' : '#e2e8f0' }} />
                          <Typography sx={{ color: isDark ? '#64748b' : '#94a3b8' }}>—</Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}><Chip size="small" sx={{ bgcolor: isDark ? '#334155' : '#e2e8f0' }} /></TableCell>
                      <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>—</TableCell>
                      <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>—</TableCell>
                      <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>—</TableCell>
                      <TableCell align="right" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                        <IconButton size="small" disabled sx={{ color: isDark ? '#475569' : '#94a3b8' }}><MoreVertIcon fontSize="small" /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                : paginatedOrders.map((order) => {
                    const statusStyle = STATUS_COLORS[order.status] || STATUS_COLORS.Pending;
                    const isExpanded = expandedRows.includes(order.id);
                    const customerName = order.user_data?.userName || order.userId || '—';
                    const customerEmail = order.user_data?.email || order.stripeCustomerEmail || '—';

                    return (
                      <Fragment key={order.id}>
                        <TableRow hover sx={{ '&:hover': { bgcolor: isDark ? '#0f172a' : '#fafafa' } }}>
                          <TableCell padding="checkbox" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                            <Checkbox
                              checked={selectedOrders.includes(order.id)}
                              onChange={() => handleSelectOrder(order.id)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`, fontSize: '0.8125rem', fontWeight: 500, color: isDark ? '#e2e8f0' : '#1e293b' }}>
                            {order.id?.slice(0, 8) || '—'}
                          </TableCell>
                          <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Avatar
                                sx={{
                                  width: 32,
                                  height: 32,
                                  bgcolor: isDark ? '#334155' : '#f1f5f9',
                                  color: isDark ? '#93c5fd' : '#475569',
                                  fontWeight: 600,
                                  fontSize: '0.75rem'
                                }}
                              >
                                {customerName.charAt(0)}
                              </Avatar>
                              <Box>
                                <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', color: isDark ? '#e2e8f0' : '#1e293b' }}>{customerName}</Typography>
                                <Typography variant="caption" sx={{ color: isDark ? '#94a3b8' : '#64748b' }}>{customerEmail}</Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                            <Chip
                              label={order.status || 'Pending'}
                              size="small"
                              sx={{
                                fontWeight: 600,
                                fontSize: '0.75rem',
                                height: 26,
                                borderRadius: 1.5,
                                bgcolor: statusStyle.bg,
                                color: statusStyle.color,
                                border: `1px solid ${statusStyle.border}`
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`, fontSize: '0.8125rem', color: isDark ? '#cbd5e1' : '#475569' }}>
                            {formatDate(order.createdAt)}
                          </TableCell>
                          <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`, fontSize: '0.875rem', fontWeight: 600, color: isDark ? '#e2e8f0' : '#1e293b' }}>
                            {formatCurrency(order.amount)}
                          </TableCell>
                          <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`, fontSize: '0.8125rem', maxWidth: 200, color: isDark ? '#cbd5e1' : '#475569' }}>
                            {order.user_data?.address || '—'}
                          </TableCell>
                          <TableCell align="right" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                              <IconButton size="small" onClick={() => toggleExpand(order.id)} sx={{ color: isDark ? '#94a3b8' : '#64748b' }}>
                                <ExpandMoreIcon
                                  fontSize="small"
                                  sx={{
                                    transform: isExpanded ? 'rotate(180deg)' : 'none',
                                    transition: 'transform 0.2s'
                                  }}
                                />
                              </IconButton>
                              <IconButton size="small" onClick={(e) => handleOpenAction(e, order)} sx={{ color: isDark ? '#94a3b8' : '#64748b' }}>
                                <MoreVertIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                        {isExpanded && (
                          <TableRow sx={{ bgcolor: isDark ? '#0f172a' : '#fafafa' }}>
                            <TableCell colSpan={8} sx={{ px: 4, py: 2 }}>
                              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
                                <Box>
                                  <Typography variant="caption" sx={{ color: isDark ? '#94a3b8' : '#64748b' }}>Order ID</Typography>
                                  <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: isDark ? '#e2e8f0' : '#1e293b' }}>{order.id}</Typography>
                                </Box>
                                <Box>
                                  <Typography variant="caption" sx={{ color: isDark ? '#94a3b8' : '#64748b' }}>Service Type</Typography>
                                  <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: isDark ? '#e2e8f0' : '#1e293b' }}>{order.serviceType || '—'}</Typography>
                                </Box>
                                <Box>
                                  <Typography variant="caption" sx={{ color: isDark ? '#94a3b8' : '#64748b' }}>Plan Mode</Typography>
                                  <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, color: isDark ? '#e2e8f0' : '#1e293b' }}>{order.planMode || '—'}</Typography>
                                </Box>
                                <Box>
                                  <Typography variant="caption" sx={{ color: isDark ? '#94a3b8' : '#64748b' }}>Subscription ID</Typography>
                                  <Typography sx={{ fontSize: '0.875rem', fontWeight: 500, fontFamily: 'monospace', color: isDark ? '#e2e8f0' : '#1e293b' }}>
                                    {order.subscriptionId || '—'}
                                  </Typography>
                                </Box>
                              </Box>
                            </TableCell>
                          </TableRow>
                        )}
                      </Fragment>
                    );
                  })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <TablePagination
            component="div"
            count={filteredOrders.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Rows per page:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} of ${count}`}
            sx={{
              '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                fontSize: '0.8125rem',
                color: isDark ? '#94a3b8' : '#64748b'
              }
            }}
          />
        </Box>
      </Card>
      </Grid>

      {/* Action Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleCloseAction}>
        <MuiMenuItem onClick={handleCloseAction}>
          <ListItemIcon><EditIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MuiMenuItem>
        <MuiMenuItem
          onClick={() => {
            handleCloseAction();
            setOrderToReset(menuOrder);
            setOpenReset(true);
          }}
        >
          <ListItemIcon><KeyIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Reset Password</ListItemText>
        </MuiMenuItem>
        <MuiMenuItem
          onClick={() => {
            handleCloseAction();
            setOrderToDelete(menuOrder);
            setOpenDelete(true);
          }}
        >
          <ListItemIcon sx={{ color: '#ef4444' }}><DeleteIcon fontSize="small" /></ListItemIcon>
          <ListItemText sx={{ color: '#ef4444' }}>Delete</ListItemText>
        </MuiMenuItem>
      </Menu>

      {/* Delete Dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete order?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Are you sure you want to delete this order?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenDelete(false)} variant="outlined">Cancel</Button>
          <Button onClick={handleDeleteOrder} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Reset Dialog */}
      <Dialog open={openReset} onClose={() => setOpenReset(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Reset password?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            Reset password for this user?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenReset(false)} variant="outlined">Cancel</Button>
          <Button onClick={handleResetPassword} variant="contained">Reset</Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}

export default Orders;
