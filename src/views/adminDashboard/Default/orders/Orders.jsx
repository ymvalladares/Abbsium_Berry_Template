import { useState, useEffect, useMemo } from 'react';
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
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import KeyIcon from '@mui/icons-material/Key';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import FilterListIcon from '@mui/icons-material/FilterList';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import PersonIcon from '@mui/icons-material/Person';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import InfoIcon from '@mui/icons-material/Info';
import LinkIcon from '@mui/icons-material/Link';
import { useColorScheme } from '@mui/material/styles';

import api from '../../../../services/AxiosService';
import { useNotification } from 'contexts/NotificationContext';
import { gridSpacing } from 'store/constant';

const STATUS_COLORS = {
  Pending: { bg: 'rgba(6,182,212,0.08)', color: '#06b6d4', border: 'rgba(6,182,212,0.2)' },
  Completed: { bg: 'rgba(34,197,94,0.08)', color: '#16a34a', border: 'rgba(34,197,94,0.2)' },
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
    date: ''
  });
  const [search, setSearch] = useState('');

  // Dialogs
  const [openDelete, setOpenDelete] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [openReset, setOpenReset] = useState(false);
  const [orderToReset, setOrderToReset] = useState(null);
  const [openDetails, setOpenDetails] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  // Action menu
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuOrder, setMenuOrder] = useState(null);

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

  const handleOpenDetails = async (order) => {
    setSelectedOrder(order);
    setOpenDetails(true);
    if (order.planMode === 'subscription' && order.id) {
      setLoadingPayments(true);
      try {
        const res = await api.get('/Order/payment-history', { params: { orderId: order.id, pageSize: 50 } });
        setPaymentHistory(res.data.payments || []);
      } catch (err) {
        console.error('Error fetching payment history:', err);
        setPaymentHistory([]);
      } finally {
        setLoadingPayments(false);
      }
    } else {
      setPaymentHistory([]);
    }
  };

  const handleCloseDetails = () => {
    setOpenDetails(false);
    setSelectedOrder(null);
    setPaymentHistory([]);
    setCopiedField(null);
  };

  const handleCopy = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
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

  const formatDateShort = (date) => {
    if (!date) return '—';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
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
                  Next Billing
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
                      <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                        <Typography sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: '0.8125rem' }}>—</Typography>
                      </TableCell>
                      <TableCell align="right" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                        <IconButton size="small" disabled sx={{ color: isDark ? '#475569' : '#94a3b8' }}><MoreVertIcon fontSize="small" /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                : paginatedOrders.map((order) => {
                    const statusStyle = STATUS_COLORS[order.status] || STATUS_COLORS.Pending;
                    const customerName = order.user_data?.userName || order.userId || '—';
                    const customerEmail = order.user_data?.email || order.stripeCustomerEmail || '—';

                    return (
                      <TableRow 
                        key={order.id} 
                        hover 
                        sx={{ '&:hover': { bgcolor: isDark ? '#0f172a' : '#fafafa' }, cursor: 'pointer' }}
                        onClick={() => handleOpenDetails(order)}
                      >
                        <TableCell padding="checkbox" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                          <Checkbox
                            checked={selectedOrders.includes(order.id)}
                            onChange={(e) => {
                              e.stopPropagation();
                              handleSelectOrder(order.id);
                            }}
                            onClick={(e) => e.stopPropagation()}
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
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`, fontSize: '0.8125rem', color: isDark ? '#cbd5e1' : '#475569' }}>
                          {order.planMode === 'subscription' && order.nextBillingDate ? formatDateShort(order.nextBillingDate) : '—'}
                        </TableCell>
                        <TableCell align="right" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                          <IconButton size="small" onClick={(e) => {
                            e.stopPropagation();
                            handleOpenAction(e, order);
                          }} sx={{ color: isDark ? '#94a3b8' : '#64748b' }}>
                            <MoreVertIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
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

      {/* Order Details Dialog */}
      <Dialog
        open={openDetails}
        onClose={handleCloseDetails}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: { xs: 0, sm: 4 },
            bgcolor: '#ffffff',
            maxWidth: { xs: '100%', sm: '94%', md: '860px' },
            maxHeight: { xs: '100%', sm: '90vh' },
            overflow: 'auto',
            boxShadow: isDark
              ? '0 25px 60px rgba(0,0,0,0.5)'
              : '0 25px 60px rgba(0,0,0,0.12)'
          }
        }}
      >
        <DialogContent sx={{ px: { xs: 2, sm: 2.5 }, py: 0, '&:last-child': { pb: 0 } }}>
          <Box sx={{ pb: { xs: 2, sm: 2.5 } }}>
            {/* Success Banner */}
            <Box sx={{
              px: { xs: 2, sm: 2.5 },
              py: { xs: 2, sm: 2.5 },
              background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 50%, #bfdbfe 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 3,
              border: '1px solid #e5e7eb',
              mb: 2.5
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2 } }}>
                <Box sx={{
                  width: { xs: 44, sm: 52 },
                  height: { xs: 44, sm: 52 },
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(34,197,94,0.3)'
                }}>
                  <CheckCircleIcon sx={{ fontSize: { xs: 24, sm: 30 }, color: '#fff' }} />
                </Box>
                <Box>
                  <Typography sx={{
                    fontSize: { xs: '1.125rem', sm: '1.375rem' },
                    fontWeight: 800,
                    color: '#166534',
                    lineHeight: 1.2,
                    letterSpacing: '-0.02em'
                  }}>
                    Payment Successful!
                  </Typography>
                  <Typography sx={{
                    fontSize: { xs: '0.75rem', sm: '0.8125rem' },
                    color: '#15803d',
                    mt: 0.25,
                    fontWeight: 400
                  }}>
                    Your payment has been processed successfully through Stripe.
                  </Typography>
                </Box>
              </Box>
              <Typography sx={{
                fontSize: { xs: '1rem', sm: '1.25rem' },
                fontWeight: 800,
                color: 'rgba(30,64,175,0.6)',
                letterSpacing: '-0.03em',
                display: { xs: 'none', sm: 'block' },
                flexShrink: 0
              }}>
                stripe
              </Typography>
            </Box>

            {selectedOrder && (
              <>
              <Grid container spacing={0.5} alignItems="stretch">
              {/* Left Column */}
              <Grid size={{ xs: 12, md: 7 }} sx={{ display: 'flex' }}>
                {/* Order Information Card */}
                <Box sx={{
                  p: { xs: 2, sm: 2 },
                  borderRadius: 3,
                  border: `1px solid ${isDark ? '#d1d5db' : '#e5e7eb'}`,
                  bgcolor: isDark ? '#ffffff' : '#ffffff',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%'
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                    <Box sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #60a5fa, #3b82f6)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 8px rgba(59,130,246,0.25)'
                    }}>
                      <ReceiptLongIcon sx={{ fontSize: 17, color: '#fff' }} />
                    </Box>
                    <Typography sx={{
                      fontSize: '1rem',
                      fontWeight: 800,
                      color: '#1e3a5f',
                      letterSpacing: '-0.02em'
                    }}>
                      Order Information
                    </Typography>
                  </Box>

                  {/* Info Rows */}
                  {[
                    { label: 'Order ID', value: selectedOrder.id, mono: true, copyable: true, copyKey: 'orderId' }
                  ].map((item, idx) => (
                    <Box key={idx} sx={{
                      display: 'flex',
                      alignItems: 'center',
                      py: 1.25,
                      borderTop: idx > 0 ? `1px solid #f1f5f9` : 'none'
                    }}>
                      <Typography sx={{
                        fontSize: '0.8125rem',
                        color: '#6b7280',
                        fontWeight: 500,
                        width: 130,
                        flexShrink: 0
                      }}>
                        {item.label}
                      </Typography>
                      <Typography sx={{
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        fontFamily: item.mono ? "'JetBrains Mono', 'Fira Code', monospace" : 'inherit',
                        color: '#1e293b',
                        flex: 1,
                        textAlign: 'left',
                        mr: 1,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {item.value || '—'}
                      </Typography>
                      {item.copyable && (
                        <IconButton
                          size="small"
                          onClick={() => handleCopy(item.value, item.copyKey)}
                          sx={{
                            color: copiedField === item.copyKey ? '#22c55e' : '#9ca3af',
                            p: 0.5,
                            borderRadius: 1.5,
                            transition: 'all 0.2s',
                            '&:hover': { bgcolor: '#f1f5f9' }
                          }}
                        >
                          {copiedField === item.copyKey ? (
                            <CheckCircleIcon sx={{ fontSize: 16 }} />
                          ) : (
                            <ContentCopyIcon sx={{ fontSize: 15 }} />
                          )}
                        </IconButton>
                      )}
                    </Box>
                  ))}

                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    py: 1.25,
                    borderTop: '1px solid #f1f5f9'
                  }}>
                    <Typography sx={{
                      fontSize: '0.8125rem',
                      color: '#6b7280',
                      fontWeight: 500,
                      width: 130,
                      flexShrink: 0
                    }}>
                      Email
                    </Typography>
                    <Typography sx={{
                      fontSize: '0.8125rem',
                      fontWeight: 500,
                      color: '#1e293b'
                    }}>
                      {selectedOrder.user_data?.email || selectedOrder.stripeCustomerEmail || '—'}
                    </Typography>
                  </Box>

                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    py: 1.25,
                    borderTop: '1px solid #f1f5f9'
                  }}>
                    <Typography sx={{
                      fontSize: '0.8125rem',
                      color: '#6b7280',
                      fontWeight: 500,
                      width: 130,
                      flexShrink: 0
                    }}>
                      Payment Method
                    </Typography>
                    <CreditCardIcon sx={{ fontSize: 16, color: '#9ca3af', mr: 0.75 }} />
                    <Typography sx={{
                      fontSize: '0.8125rem',
                      fontWeight: 500,
                      color: '#1e293b'
                    }}>
                      {selectedOrder.stripeBrand ? `${selectedOrder.stripeBrand} •••• ${selectedOrder.stripeLast4}` : '—'}
                    </Typography>
                  </Box>

                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    py: 1.25,
                    borderTop: '1px solid #f1f5f9'
                  }}>
                    <Typography sx={{
                      fontSize: '0.8125rem',
                      color: '#6b7280',
                      fontWeight: 500,
                      width: 130,
                      flexShrink: 0
                    }}>
                      Payment Date
                    </Typography>
                    <CalendarMonthIcon sx={{ fontSize: 16, color: '#9ca3af', mr: 0.75 }} />
                    <Typography sx={{
                      fontSize: '0.8125rem',
                      fontWeight: 500,
                      color: '#1e293b'
                    }}>
                      {formatDate(selectedOrder.createdAt)}
                    </Typography>
                  </Box>

                  <Box sx={{
                    display: 'flex',
                    alignItems: 'center',
                    py: 1.25,
                    borderTop: '1px solid #f1f5f9'
                  }}>
                    <Typography sx={{
                      fontSize: '0.8125rem',
                      color: '#6b7280',
                      fontWeight: 500,
                      width: 130,
                      flexShrink: 0
                    }}>
                      Status
                    </Typography>
                    <Chip
                      label={selectedOrder.status || 'Pending'}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        height: 28,
                        borderRadius: 1.5,
                        bgcolor: 'rgba(34,197,94,0.12)',
                        color: '#16a34a',
                        border: '1px solid rgba(34,197,94,0.2)'
                      }}
                    />
                  </Box>
                </Box>


              </Grid>

              {/* Right Column */}
              <Grid size={{ xs: 12, md: 5 }} sx={{ display: 'flex' }}>
                {/* Plan Summary Card */}
                <Box sx={{
                  p: { xs: 2, sm: 2 },
                  borderRadius: 3,
                  border: `1px solid ${isDark ? '#d1d5db' : '#e5e7eb'}`,
                  bgcolor: '#ffffff',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%'
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                      <Box sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #60a5fa, #3b82f6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(59,130,246,0.25)'
                      }}>
                        <WorkspacePremiumIcon sx={{ fontSize: 17, color: '#fff' }} />
                    </Box>
                    <Typography sx={{
                      fontSize: '1rem',
                      fontWeight: 800,
                      color: '#1e3a5f',
                      letterSpacing: '-0.02em'
                    }}>
                      Plan Summary
                    </Typography>
                  </Box>

                  <Typography sx={{
                    fontSize: '1.0625rem',
                    fontWeight: 800,
                    color: '#1e3a5f',
                    mb: 0.25,
                    letterSpacing: '-0.02em'
                  }}>
                    {(selectedOrder.serviceType || selectedOrder.planMode || '—').replace('subscription', '').trim()}
                  </Typography>
                  <Typography sx={{
                    fontSize: '0.75rem',
                    color: '#6b7280',
                    mb: 1.5,
                    lineHeight: 1.4,
                    fontWeight: 400
                  }}>
                    Unlock more features and grow your presence across social platforms.
                  </Typography>

                  <Box sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    py: 1.25,
                    borderTop: '1px solid #f1f5f9',
                    borderBottom: '1px solid #f1f5f9',
                    mb: 1.25
                  }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CalendarMonthIcon sx={{ fontSize: 14, color: '#9ca3af' }} />
                      <Typography sx={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 500 }}>Billing Cycle</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CalendarMonthIcon sx={{ fontSize: 14, color: '#9ca3af' }} />
                      <Typography sx={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: '#1e293b'
                      }}>
                        {selectedOrder.billingCycle || 'Monthly'}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                    <Typography sx={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 500 }}>Subtotal</Typography>
                    <Typography sx={{ fontSize: '0.8125rem', fontWeight: 600, color: '#1e293b' }}>
                      ${((selectedOrder.amount || 0) * 0.92).toFixed(2)}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Typography sx={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 500 }}>Sales Tax</Typography>
                    <Typography sx={{ fontSize: '0.8125rem', fontWeight: 600, color: '#1e293b' }}>
                      ${((selectedOrder.amount || 0) * 0.08).toFixed(2)}
                    </Typography>
                  </Box>

                  <Box sx={{
                    py: 1.25,
                    px: 1.5,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(59,130,246,0.04))',
                    border: '1px solid rgba(59,130,246,0.15)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <Typography sx={{
                      fontSize: '0.9375rem',
                      fontWeight: 800,
                      color: '#2563eb',
                      letterSpacing: '-0.01em'
                    }}>
                      Total Paid
                    </Typography>
                    <Typography sx={{
                      fontSize: '1.25rem',
                      fontWeight: 800,
                      color: '#2563eb',
                      letterSpacing: '-0.02em'
                    }}>
                      {formatCurrency(selectedOrder.amount)}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              </Grid>

              {/* Payment History Card - Full Width */}
              {selectedOrder.planMode === 'subscription' && (
                <Box sx={{ mt: 2 }}>
                <Box sx={{
                  p: { xs: 2, sm: 2 },
                  borderRadius: 3,
                  border: `1px solid ${isDark ? '#d1d5db' : '#e5e7eb'}`,
                  bgcolor: '#ffffff',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                    <Box sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #60a5fa, #3b82f6)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 8px rgba(59,130,246,0.25)'
                    }}>
                      <ReceiptLongIcon sx={{ fontSize: 17, color: '#fff' }} />
                  </Box>
                  <Typography sx={{
                    fontSize: '1rem',
                    fontWeight: 800,
                    color: '#1e3a5f',
                    letterSpacing: '-0.02em'
                  }}>
                    Payment History
                  </Typography>
                </Box>

                {loadingPayments ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                    <Typography sx={{ fontSize: '0.8125rem', color: '#6b7280' }}>Loading payments...</Typography>
                  </Box>
                ) : paymentHistory.length === 0 ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                    <Typography sx={{ fontSize: '0.8125rem', color: '#6b7280' }}>No payments recorded</Typography>
                  </Box>
                ) : (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {paymentHistory.map((payment, idx) => (
                      <Box key={payment.id || idx} sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        py: 1.25,
                        px: 1.5,
                        borderRadius: 2,
                        bgcolor: '#f8fafc',
                        border: '1px solid #f1f5f9'
                      }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1 }}>
                          <Box sx={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            bgcolor: payment.status === 'paid' ? 'rgba(34,197,94,0.1)' : payment.status === 'failed' ? 'rgba(239,68,68,0.1)' : 'rgba(100,116,139,0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            {payment.status === 'paid' ? (
                              <CheckCircleIcon sx={{ fontSize: 16, color: '#16a34a' }} />
                            ) : payment.status === 'failed' ? (
                              <CloseIcon sx={{ fontSize: 16, color: '#ef4444' }} />
                            ) : (
                              <InfoIcon sx={{ fontSize: 16, color: '#64748b' }} />
                            )}
                          </Box>
                          <Box>
                            <Typography sx={{ fontSize: '0.8125rem', fontWeight: 600, color: '#1e293b' }}>
                              {payment.description || 'Payment'}
                            </Typography>
                            <Typography sx={{ fontSize: '0.7rem', color: '#6b7280' }}>
                              {formatDate(payment.paidAt || payment.createdAt)}
                            </Typography>
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, color: '#1e293b' }}>
                            {formatCurrency(payment.amount)}
                          </Typography>
                          <Chip
                            label={payment.status || 'pending'}
                            size="small"
                            sx={{
                              fontWeight: 600,
                              fontSize: '0.65rem',
                              height: 22,
                              borderRadius: 1.5,
                              bgcolor: STATUS_COLORS[payment.status]?.bg || 'rgba(100,116,139,0.08)',
                              color: STATUS_COLORS[payment.status]?.color || '#64748b',
                              textTransform: 'capitalize'
                            }}
                          />
                          {payment.stripeInvoiceUrl && (
                            <LinkIcon
                              sx={{
                                fontSize: 16,
                                color: '#3b82f6',
                                cursor: 'pointer',
                                '&:hover': { color: '#1d4ed8' }
                              }}
                              onClick={() => window.open(payment.stripeInvoiceUrl, '_blank')}
                            />
                          )}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
                </Box>
                </Box>
              )}
              </>
            )}
        </Box>
        </DialogContent>

        {/* Footer */}
        <Box sx={{
          px: { xs: 2, sm: 2.5 },
          py: { xs: 2, sm: 2.5 },
          display: 'flex',
          justifyContent: 'flex-end',
          borderTop: `1px solid ${isDark ? '#d1d5db' : '#e5e7eb'}`,
          bgcolor: '#f8fafc',
          borderRadius: { xs: 0, sm: '0 0 1rem 1rem' }
        }}>
          <Button
            onClick={handleCloseDetails}
            variant="contained"
            endIcon={<CloseIcon />}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
              borderRadius: 2.5,
              px: 3.5,
              py: 1.2,
              bgcolor: '#1d4ed8',
              color: '#fff',
              boxShadow: '0 4px 12px rgba(29,78,216,0.3)',
              '&:hover': {
                bgcolor: '#1e40af',
                boxShadow: '0 6px 16px rgba(29,78,216,0.4)'
              }
            }}
          >
            Close
          </Button>
        </Box>
      </Dialog>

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
