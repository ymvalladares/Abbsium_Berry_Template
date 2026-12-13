import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Stack,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  TablePagination,
  CircularProgress,
  Tooltip,
  InputAdornment,
  Avatar,
  Checkbox,
  useMediaQuery,
  ToggleButton,
  ToggleButtonGroup,
  Skeleton,
  CardContent,
  LinearProgress
} from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import { useTheme } from '@mui/material/styles';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import CancelIcon from '@mui/icons-material/Cancel';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SearchIcon from '@mui/icons-material/Search';
import DownloadIcon from '@mui/icons-material/Download';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import ReceiptIcon from '@mui/icons-material/Receipt';
import SyncIcon from '@mui/icons-material/Sync';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import TuneIcon from '@mui/icons-material/Tune';
import ScheduleIcon from '@mui/icons-material/Schedule';
import HistoryIcon from '@mui/icons-material/History';
import LinkIcon from '@mui/icons-material/Link';
import PersonIcon from '@mui/icons-material/Person';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import axios from 'axios';

import {
  glassCard,
  glassInput,
  subtleCard,
  gradientText,
  gradientIconBox,
  glowShadow,
  GRADIENT_PRIMARY,
  GRADIENT_DANGER,
  AuroraLayer
} from './aiUi';

const API_BASE = (import.meta.env.VITE_API_URL || 'https://localhost:44328').replace(/\/+$/, '');

const PRIMARY = '#6366f1';
const PRIMARY_RGB = '99,102,241';

const statusConfig = {
  Completed: {
    bg: '#dcfce7',
    text: '#15803d',
    dark: '#4ade80',
    darkBg: 'rgba(74,222,128,0.12)',
    icon: <CheckCircleIcon sx={{ fontSize: 14 }} />
  },
  Pending: {
    bg: '#fef9c3',
    text: '#a16207',
    dark: '#facc15',
    darkBg: 'rgba(250,204,21,0.12)',
    icon: <AccessTimeIcon sx={{ fontSize: 14 }} />
  },
  'Payment Failed': {
    bg: '#fee2e2',
    text: '#b91c1c',
    dark: '#f87171',
    darkBg: 'rgba(248,113,113,0.12)',
    icon: <WarningAmberIcon sx={{ fontSize: 14 }} />
  },
  Cancelled: {
    bg: '#f1f5f9',
    text: '#475569',
    dark: '#94a3b8',
    darkBg: 'rgba(148,163,184,0.12)',
    icon: <CancelIcon sx={{ fontSize: 14 }} />
  },
  'Past Due': {
    bg: '#fef2f2',
    text: '#991b1b',
    dark: '#fb7185',
    darkBg: 'rgba(251,113,133,0.12)',
    icon: <WarningAmberIcon sx={{ fontSize: 14 }} />
  },
  Refunded: {
    bg: '#e0e7ff',
    text: '#4338ca',
    dark: '#a5b4fc',
    darkBg: 'rgba(165,180,252,0.12)',
    icon: <AttachMoneyIcon sx={{ fontSize: 14 }} />
  },
  Suspended: {
    bg: '#fecdd3',
    text: '#9f1239',
    dark: '#fda4af',
    darkBg: 'rgba(253,164,175,0.12)',
    icon: <CancelIcon sx={{ fontSize: 14 }} />
  },
  Trialing: {
    bg: '#dbeafe',
    text: '#1e40af',
    dark: '#93c5fd',
    darkBg: 'rgba(147,197,253,0.12)',
    icon: <PlayArrowIcon sx={{ fontSize: 14 }} />
  },
  Unpaid: {
    bg: '#fef3c7',
    text: '#92400e',
    dark: '#fcd34d',
    darkBg: 'rgba(252,211,77,0.12)',
    icon: <WarningAmberIcon sx={{ fontSize: 14 }} />
  }
};

const paymentStatusConfig = {
  paid: {
    bg: '#dcfce7',
    text: '#15803d',
    dark: '#4ade80',
    darkBg: 'rgba(74,222,128,0.12)',
    icon: <CheckCircleIcon sx={{ fontSize: 14 }} />
  },
  failed: {
    bg: '#fee2e2',
    text: '#b91c1c',
    dark: '#f87171',
    darkBg: 'rgba(248,113,113,0.12)',
    icon: <WarningAmberIcon sx={{ fontSize: 14 }} />
  },
  suspended: {
    bg: '#fecdd3',
    text: '#9f1239',
    dark: '#fda4af',
    darkBg: 'rgba(253,164,175,0.12)',
    icon: <CancelIcon sx={{ fontSize: 14 }} />
  },
  pending: {
    bg: '#fef9c3',
    text: '#a16207',
    dark: '#facc15',
    darkBg: 'rgba(250,204,21,0.12)',
    icon: <AccessTimeIcon sx={{ fontSize: 14 }} />
  }
};

const toggleSx = (isDark) => ({
  '& .MuiToggleButton-root': {
    borderRadius: '10px',
    textTransform: 'none',
    border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
    bgcolor: isDark ? 'rgba(15,23,42,0.4)' : '#fff',
    py: 0.75,
    px: 1.5,
    m: 0,
    color: isDark ? '#94a3b8' : '#64748b',
    fontSize: '0.8rem',
    fontWeight: 600,
    transition: 'all 0.2s',
    '&:hover': {
      bgcolor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(99,102,241,0.04)'
    },
    '&.Mui-selected': {
      bgcolor: isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.08)',
      color: '#6366f1',
      fontWeight: 700,
      borderColor: 'transparent',
      '&:hover': { bgcolor: isDark ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.12)' }
    }
  },
  '&:not(:first-of-type)': { ml: 0.5 }
});

const fieldSx = (isDark) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    bgcolor: isDark ? 'rgba(15,23,42,0.5)' : '#fff',
    transition: 'all 0.2s',
    '& fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(99,102,241,0.3)' },
    '&.Mui-focused fieldset': { borderColor: PRIMARY, borderWidth: '2px', boxShadow: `0 0 0 3px rgba(${PRIMARY_RGB},0.08)` },
    '& input': { py: 1.25, fontSize: '0.9rem', fontWeight: 500, color: isDark ? '#f1f5f9' : '#1e293b' }
  }
});

const cardSx = (isDark) => ({
  border: `1px solid ${isDark ? '#374151' : '#E5E7EB'}`,
  borderRadius: 2,
  overflow: 'hidden',
  boxShadow: 'none',
  background: isDark ? '#111827' : '#fff'
});

const headCellSx = (isDark) => ({
  color: isDark ? '#e2e8f0' : '#374151',
  fontWeight: 600,
  fontSize: '0.875rem',
  borderBottom: `1px solid ${isDark ? '#374151' : '#E5E7EB'}`,
  py: 1.5,
  px: 2,
  bgcolor: isDark ? '#0f172a' : '#F9FAFB'
});

const bodyCellSx = (isDark) => ({
  borderBottom: `1px solid ${isDark ? '#374151' : '#E5E7EB'}`,
  py: 1.5,
  px: 2
});

const dialogSx = (isDark) => ({
  borderRadius: '20px',
  border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`,
  background: isDark ? 'linear-gradient(180deg, #1a1640 0%, #0f172a 100%)' : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
  boxShadow: isDark ? '0 32px 64px -16px rgba(0,0,0,0.8)' : '0 32px 64px -16px rgba(99,102,241,0.2)'
});

const StatusBadge = ({ status, isDark }) => {
  const cfg = statusConfig[status] || statusConfig['Pending'];
  return (
    <Chip
      icon={cfg.icon}
      label={status}
      size="small"
      sx={{
        fontWeight: 600,
        fontSize: '0.72rem',
        height: 26,
        bgcolor: isDark ? cfg.darkBg : cfg.bg,
        color: isDark ? cfg.dark : cfg.text,
        border: 'none',
        '& .MuiChip-icon': { color: 'inherit' }
      }}
    />
  );
};

const PaymentStatusBadge = ({ status, isDark }) => {
  const cfg = paymentStatusConfig[status] || paymentStatusConfig['pending'];
  return (
    <Chip
      icon={cfg.icon}
      label={status.charAt(0).toUpperCase() + status.slice(1)}
      size="small"
      sx={{
        fontWeight: 600,
        fontSize: '0.72rem',
        height: 26,
        bgcolor: isDark ? cfg.darkBg : cfg.bg,
        color: isDark ? cfg.dark : cfg.text,
        border: 'none',
        '& .MuiChip-icon': { color: 'inherit' }
      }}
    />
  );
};

const StatCard = ({ title, value, subtitle, icon, color, colorRgb, trend, trendValue, isDark }) => {
  const isPositive = trend === 'up';
  return (
    <Card elevation={0} sx={glassCard(isDark)}>
      <CardContent sx={{ p: '22px 20px !important' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1.5 }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
                fontWeight: 700,
                fontSize: '0.72rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase'
              }}
            >
              {title}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mt: 0.75, flexWrap: 'wrap' }}>
              <Typography variant="h4" sx={{ ...gradientText, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                {value}
              </Typography>
              {trendValue && (
                <Box
                  component="span"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.25,
                    px: 0.75,
                    py: 0.35,
                    borderRadius: 1.5,
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    color: isPositive ? (isDark ? '#34d399' : '#059669') : isDark ? '#fb7185' : '#dc2626',
                    bgcolor: isPositive ? 'rgba(52,211,153,0.14)' : 'rgba(251,113,133,0.14)',
                    boxShadow: glowShadow(isPositive ? '52,211,153' : '251,113,133', 0.4, 10)
                  }}
                >
                  {isPositive ? <TrendingUpIcon sx={{ fontSize: 12 }} /> : <TrendingDownIcon sx={{ fontSize: 12 }} />}
                  {trendValue}
                </Box>
              )}
            </Box>
            {subtitle && (
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box sx={gradientIconBox()}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

const TimelineItem = ({ icon, color, title, subtitle, time, isLast, isDark }) => (
  <Box sx={{ display: 'flex', gap: 2, position: 'relative' }}>
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          bgcolor: `${color}15`,
          border: `2px solid ${color}40`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 0 0 4px ${color}08`,
          zIndex: 1
        }}
      >
        {icon}
      </Box>
      {!isLast && (
        <Box
          sx={{
            width: 2,
            flex: 1,
            minHeight: 32,
            background: `linear-gradient(180deg, ${color}40 0%, ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'} 100%)`,
            my: 0.5
          }}
        />
      )}
    </Box>
    <Box sx={{ pb: isLast ? 0 : 2.5, flex: 1, pt: 0.5 }}>
      <Box
        sx={{
          p: 1.5,
          borderRadius: '12px',
          bgcolor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
          border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color: isDark ? '#f1f5f9' : '#0f172a', lineHeight: 1.3 }}>
              {title}
            </Typography>
            {subtitle && (
              <Typography sx={{ fontSize: '0.78rem', color: isDark ? '#94a3b8' : '#64748b', mt: 0.25, fontFamily: 'monospace' }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          {time && (
            <Chip
              label={time}
              size="small"
              sx={{
                height: 22,
                fontSize: '0.68rem',
                fontWeight: 500,
                bgcolor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                color: isDark ? '#94a3b8' : '#64748b',
                border: 'none'
              }}
            />
          )}
        </Stack>
      </Box>
    </Box>
  </Box>
);

const Orders = () => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('orders');
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [paymentHistoryLoading, setPaymentHistoryLoading] = useState(false);
  const [paymentHistoryPage, setPaymentHistoryPage] = useState(0);
  const [paymentHistoryPageSize] = useState(25);
  const [paymentHistoryTotal, setPaymentHistoryTotal] = useState(0);
  const [paymentHistoryFilters, setPaymentHistoryFilters] = useState({ status: '', userId: '' });
  const [selectedPayments, setSelectedPayments] = useState([]);
  const [paymentOverview, setPaymentOverview] = useState(null);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(15);
  const [totalOrders, setTotalOrders] = useState(0);
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [filters, setFilters] = useState({ status: '', planMode: '', search: '' });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [noteText, setNoteText] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
    setTimeout(() => setSnackbar((s) => ({ ...s, open: false })), 3000);
  };

  const activeFilterCount = [filters.status, filters.planMode, filters.search].filter(Boolean).length;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({ page: page + 1, pageSize, ...filters });
      const res = await axios.get(`${API_BASE}/Order?${params}`, { headers: { Authorization: `Bearer ${token}` } });
      setOrders(res.data.orders || []);
      setTotalOrders(res.data.total || 0);
    } catch {
      showSnackbar('Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, filters]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_BASE}/Order/stats`, { headers: { Authorization: `Bearer ${token}` } });
      setStats(res.data);
    } catch {
      /* ignore */
    }
  };

  const fetchPaymentHistory = useCallback(async () => {
    setPaymentHistoryLoading(true);
    setSelectedPayments([]);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({ page: paymentHistoryPage + 1, pageSize: paymentHistoryPageSize, ...paymentHistoryFilters });
      const res = await axios.get(`${API_BASE}/Order/payment-history?${params}`, { headers: { Authorization: `Bearer ${token}` } });
      setPaymentHistory(res.data.payments || []);
      setPaymentHistoryTotal(res.data.total || 0);
      const overviewRes = await axios.get(
        `${API_BASE}/Order/payment-overview?${new URLSearchParams({ status: paymentHistoryFilters.status })}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPaymentOverview(overviewRes.data);
    } catch {
      showSnackbar('Failed to load payment history', 'error');
    } finally {
      setPaymentHistoryLoading(false);
    }
  }, [paymentHistoryPage, paymentHistoryPageSize, paymentHistoryFilters]);

  useEffect(() => {
    if (viewMode === 'orders') {
      fetchOrders();
      fetchStats();
    } else {
      fetchPaymentHistory();
    }
  }, [viewMode, fetchOrders, fetchPaymentHistory]);

  const syncSubscription = async (order) => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_BASE}/Order/sync-subscription/${order.id}`, null, { headers: { Authorization: `Bearer ${token}` } });
      showSnackbar('Subscription synced with Stripe');
      fetchOrders();
    } catch (error) {
      console.error('=== SYNC ERROR ===');
      console.error('Status:', error.response?.status);
      console.error('Data:', error.response?.data);
      showSnackbar(error.response?.data?.message || 'Failed to sync subscription', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const exportToCSV = () => {
    const headers = [
      'Order ID',
      'User',
      'Email',
      'Dealer',
      'Plan',
      'Amount',
      'Status',
      'Type',
      'Subscription ID',
      'Next Billing',
      'Created'
    ];
    const rows = orders.map((o) => [
      o.id,
      o.user_data?.userName || o.userId,
      o.user_data?.email || '',
      o.dealer?.name || '-',
      o.serviceType,
      o.amount?.toFixed(2),
      o.status,
      o.planMode,
      o.subscriptionId || '-',
      o.nextBillingDate ? new Date(o.nextBillingDate).toLocaleDateString() : '-',
      new Date(o.createdAt).toLocaleDateString()
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showSnackbar('Orders exported successfully');
  };

  const handleCancelSubscription = async () => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_BASE}/Order/cancel-subscription/${selectedOrder.id}`,
        { reason: cancelReason, invoiceNow: true, prorate: true },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCancelOpen(false);
      setDetailOpen(false);
      fetchOrders();
      fetchStats();
      showSnackbar('Subscription cancelled successfully');
    } catch {
      showSnackbar('Failed to cancel subscription', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReactivate = async () => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_BASE}/Order/reactivate-subscription/${selectedOrder.id}`, null, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDetailOpen(false);
      fetchOrders();
      fetchStats();
      showSnackbar('Subscription reactivated successfully');
    } catch {
      showSnackbar('Failed to reactivate subscription', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddNote = async () => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_BASE}/Order/add-note/${selectedOrder.id}`,
        { note: noteText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNoteOpen(false);
      setNoteText('');
      fetchOrders();
      showSnackbar('Note added successfully');
    } catch {
      showSnackbar('Failed to add note', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const openDetail = async (order) => {
    setSelectedOrder(order);
    setDetailOpen(true);
  };

  const handleSelectAll = (checked) => {
    setSelectedOrders(checked ? orders.map((o) => o.id) : []);
  };

  const handleSelectOrder = (id) => {
    setSelectedOrders((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSelectAllPayments = (checked) => {
    setSelectedPayments(checked ? paymentHistory.map((p) => p.id) : []);
  };

  const handleSelectPayment = (id) => {
    setSelectedPayments((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const fmt = {
    currency: (v) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v || 0),
    date: (d) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '-'),
    dateTime: (d) =>
      d
        ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
        : '-',
    relative: (d) => {
      if (!d) return '-';
      const now = Date.now();
      const target = new Date(d).getTime();
      const diff = Math.floor((target - now) / 86400000);
      const past = Math.floor((now - target) / 86400000);
      if (diff === 0) return 'Today';
      if (diff === 1) return 'Tomorrow';
      if (diff > 1 && diff < 30) return `In ${diff} days`;
      if (past === 0) return 'Today';
      if (past === 1) return 'Yesterday';
      if (past < 7) return `${past}d ago`;
      if (past < 30) return `${Math.floor(past / 7)}w ago`;
      if (past < 365) return `${Math.floor(past / 30)}mo ago`;
      return new Date(d).toLocaleDateString();
    },
    daysUntil: (d) => {
      if (!d) return null;
      const diff = Math.floor((new Date(d).getTime() - Date.now()) / 86400000);
      return diff;
    }
  };

  const getBillingProgress = (order) => {
    if (!order.currentPeriodStart || !order.currentPeriodEnd) return null;
    const start = new Date(order.currentPeriodStart).getTime();
    const end = new Date(order.currentPeriodEnd).getTime();
    const now = Date.now();
    if (now < start || now > end) return null;
    return Math.round(((now - start) / (end - start)) * 100);
  };

  const checkboxSx = { color: PRIMARY, '&.Mui-checked': { color: PRIMARY } };

  const copyToClipboard = (text, label = 'Copied') => {
    navigator.clipboard.writeText(text);
    showSnackbar(`${label} copied to clipboard`);
  };

  return (
    <Box sx={{ position: 'relative', mb: 2 }}>
      {/* ===== AURORA BACKGROUND ===== */}
      <AuroraLayer isDark={isDark} />

      <Box sx={{ position: 'relative', zIndex: 1, p: { xs: 2, md: 3 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3, flexWrap: 'wrap', gap: 1.5 }}>
          <Box>
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: { xs: '1.5rem', md: '1.75rem' },
                color: isDark ? '#f1f5f9' : '#0f172a',
                letterSpacing: '-0.02em'
              }}
            >
              Orders & Billing
            </Typography>
            <Typography sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: '0.875rem', mt: 0.25 }}>
              Manage subscriptions, payments and customer billing
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap', gap: 0.5 }}>
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(e, val) => {
                if (val) setViewMode(val);
              }}
              size="small"
              sx={toggleSx(isDark)}
            >
              <ToggleButton value="orders">
                <ShoppingBagIcon sx={{ fontSize: 16, mr: { xs: 0, sm: 0.5 } }} />
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                  Orders
                </Box>
              </ToggleButton>
              <ToggleButton value="history">
                <ReceiptIcon sx={{ fontSize: 16, mr: { xs: 0, sm: 0.5 } }} />
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                  Payments
                </Box>
              </ToggleButton>
            </ToggleButtonGroup>
            <Tooltip title="Refresh">
              <IconButton
                onClick={() => {
                  if (viewMode === 'orders') {
                    fetchOrders();
                    fetchStats();
                  } else {
                    fetchPaymentHistory();
                  }
                }}
                sx={{
                  color: isDark ? '#94a3b8' : '#64748b',
                  borderRadius: '10px',
                  '&:hover': { bgcolor: isDark ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.06)' }
                }}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            {viewMode === 'orders' && (
              <Tooltip title="Export CSV">
                <IconButton
                  onClick={exportToCSV}
                  sx={{
                    color: isDark ? '#94a3b8' : '#64748b',
                    borderRadius: '10px',
                    '&:hover': { bgcolor: isDark ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.06)' }
                  }}
                >
                  <DownloadIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        </Stack>

        {viewMode === 'orders' && (
          <>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card elevation={0} sx={glassCard(isDark)}>
                      <CardContent sx={{ p: '20px !important' }}>
                        <Skeleton variant="text" width="60%" height={20} sx={{ mb: 1, bgcolor: 'rgba(99,102,241,0.08)' }} />
                        <Skeleton variant="text" width="80%" height={36} sx={{ mb: 0.5, bgcolor: 'rgba(99,102,241,0.08)' }} />
                        <Skeleton variant="text" width="50%" height={16} sx={{ bgcolor: 'rgba(99,102,241,0.08)' }} />
                      </CardContent>
                    </Card>
                  </Grid>
                ))
              ) : (
                <>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                      title="Total Revenue"
                      value={fmt.currency(stats.totalRevenue)}
                      subtitle={`${stats.totalOrders || 0} orders`}
                      icon={<AttachMoneyIcon sx={{ fontSize: 22, color: '#fff' }} />}
                      color="#10b981"
                      trend="up"
                      trendValue="+12%"
                      isDark={isDark}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                      title="Active Subs"
                      value={stats.activeSubscriptions || 0}
                      subtitle={`$${(stats.monthlyRevenue || 0).toFixed(2)}/mo`}
                      icon={<AutorenewIcon sx={{ fontSize: 22, color: '#fff' }} />}
                      color="#6366f1"
                      trend="up"
                      trendValue="+3"
                      isDark={isDark}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                      title="Pending / Failed"
                      value={`${stats.pendingOrders || 0} / ${stats.failedPayments || 0}`}
                      subtitle="Needs attention"
                      icon={<WarningAmberIcon sx={{ fontSize: 22, color: '#fff' }} />}
                      color="#f59e0b"
                      isDark={isDark}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                      title="Cancelled"
                      value={stats.cancelledSubscriptions || 0}
                      subtitle="Churned subs"
                      icon={<CancelIcon sx={{ fontSize: 22, color: '#fff' }} />}
                      color="#ef4444"
                      trend="down"
                      trendValue="-2"
                      isDark={isDark}
                    />
                  </Grid>
                </>
              )}
            </Grid>

            <Card elevation={0} sx={{ ...glassCard(isDark), mb: 2.5, borderRadius: '16px' }}>
              <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }}>
                  <TextField
                    fullWidth
                    placeholder="Search orders..."
                    value={filters.search}
                    onChange={(e) => {
                      setFilters((f) => ({ ...f, search: e.target.value }));
                      setPage(0);
                    }}
                    sx={fieldSx(isDark)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: 20 }} />
                        </InputAdornment>
                      )
                    }}
                  />
                  <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
                    <ToggleButtonGroup
                      value={filters.status || ''}
                      exclusive
                      onChange={(e, val) => {
                        setFilters((f) => ({ ...f, status: val }));
                        setPage(0);
                      }}
                      size="small"
                      sx={toggleSx(isDark)}
                    >
                      <ToggleButton value="">
                        <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
                          All
                        </Box>
                        <Box component="span" sx={{ display: { xs: 'inline', md: 'none' } }}>
                          <TuneIcon sx={{ fontSize: 16 }} />
                        </Box>
                      </ToggleButton>
                      <ToggleButton value="Completed">Active</ToggleButton>
                      <ToggleButton value="Pending">Pending</ToggleButton>
                      <ToggleButton value="Cancelled">Cancelled</ToggleButton>
                    </ToggleButtonGroup>
                    <ToggleButtonGroup
                      value={filters.planMode || ''}
                      exclusive
                      onChange={(e, val) => {
                        setFilters((f) => ({ ...f, planMode: val }));
                        setPage(0);
                      }}
                      size="small"
                      sx={toggleSx(isDark)}
                    >
                      <ToggleButton value="">
                        <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
                          All
                        </Box>
                        <Box component="span" sx={{ display: { xs: 'inline', md: 'none' } }}>
                          <ShoppingBagIcon sx={{ fontSize: 16 }} />
                        </Box>
                      </ToggleButton>
                      <ToggleButton value="subscription">Subs</ToggleButton>
                      <ToggleButton value="payment">1-time</ToggleButton>
                    </ToggleButtonGroup>
                  </Stack>
                </Stack>
                {activeFilterCount > 0 && (
                  <Box sx={{ mt: 1.5, display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                      size="small"
                      onClick={() => {
                        setFilters({ status: '', planMode: '', search: '' });
                        setPage(0);
                      }}
                      sx={{
                        textTransform: 'none',
                        color: PRIMARY,
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        '&:hover': { bgcolor: isDark ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.04)' }
                      }}
                    >
                      Clear filters ({activeFilterCount})
                    </Button>
                  </Box>
                )}
              </Box>
            </Card>

            <Card elevation={0} sx={cardSx(isDark)}>
              <TableContainer>
                {loading ? (
                  <Box sx={{ p: 6, textAlign: 'center' }}>
                    <CircularProgress size={32} sx={{ color: PRIMARY }} />
                  </Box>
                ) : orders.length === 0 ? (
                  <Box sx={{ p: 8, textAlign: 'center' }}>
                    <ShoppingBagIcon sx={{ fontSize: 56, color: isDark ? '#334155' : '#cbd5e1', mb: 2 }} />
                    <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', color: isDark ? '#94a3b8' : '#64748b', mb: 0.5 }}>
                      No orders found
                    </Typography>
                    <Typography sx={{ color: isDark ? '#64748b' : '#94a3b8', fontSize: '0.875rem' }}>Try adjusting your filters</Typography>
                  </Box>
                ) : (
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell padding="checkbox" sx={headCellSx(isDark)}>
                          <Checkbox
                            sx={checkboxSx}
                            size="small"
                            checked={orders.length > 0 && selectedOrders.length === orders.length}
                            indeterminate={selectedOrders.length > 0 && selectedOrders.length < orders.length}
                            onChange={(e) => handleSelectAll(e.target.checked)}
                          />
                        </TableCell>
                        <TableCell sx={headCellSx(isDark)}>Customer</TableCell>
                        {!isTablet && <TableCell sx={headCellSx(isDark)}>Dealer</TableCell>}
                        <TableCell sx={headCellSx(isDark)}>Plan</TableCell>
                        <TableCell sx={headCellSx(isDark)}>Amount</TableCell>
                        <TableCell sx={headCellSx(isDark)}>Status</TableCell>
                        {!isMobile && <TableCell sx={headCellSx(isDark)}>Billing</TableCell>}
                        <TableCell align="right" sx={headCellSx(isDark)}>
                          Actions
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {orders.map((order) => {
                        const billingProgress = getBillingProgress(order);
                        const daysUntil = fmt.daysUntil(order.nextBillingDate);
                        return (
                          <TableRow
                            key={order.id}
                            hover
                            sx={{
                              '&:hover td': { bgcolor: isDark ? 'rgba(99,102,241,0.03)' : 'rgba(99,102,241,0.02)' },
                              transition: 'background-color 0.15s'
                            }}
                          >
                            <TableCell padding="checkbox" sx={bodyCellSx(isDark)}>
                              <Checkbox
                                sx={checkboxSx}
                                size="small"
                                checked={selectedOrders.includes(order.id)}
                                onChange={() => handleSelectOrder(order.id)}
                              />
                            </TableCell>
                            <TableCell sx={bodyCellSx(isDark)}>
                              <Stack direction="row" spacing={1.5} alignItems="center">
                                <Avatar
                                  sx={{
                                    width: 36,
                                    height: 36,
                                    fontSize: '0.8rem',
                                    bgcolor: isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.08)',
                                    color: PRIMARY,
                                    fontWeight: 700,
                                    border: `1px solid ${PRIMARY}20`
                                  }}
                                >
                                  {(order.user_data?.userName || 'U')[0].toUpperCase()}
                                </Avatar>
                                <Box>
                                  <Typography
                                    sx={{ fontWeight: 600, fontSize: '0.875rem', color: isDark ? '#f1f5f9' : '#0f172a', lineHeight: 1.3 }}
                                  >
                                    {order.user_data?.userName || order.userId}
                                  </Typography>
                                  <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#94a3b8' }}>
                                    {order.user_data?.email || order.stripeCustomerEmail}
                                  </Typography>
                                </Box>
                              </Stack>
                            </TableCell>
                            {!isTablet && (
                              <TableCell sx={bodyCellSx(isDark)}>
                                {order.dealer?.name ? (
                                  <Stack direction="row" spacing={0.75} alignItems="center">
                                    <Box
                                      sx={{
                                        width: 6,
                                        height: 6,
                                        borderRadius: '50%',
                                        bgcolor: order.dealer.isActive ? '#10b981' : '#ef4444'
                                      }}
                                    />
                                    <Typography sx={{ fontSize: '0.85rem', fontWeight: 500, color: isDark ? '#e2e8f0' : '#334155' }}>
                                      {order.dealer.name}
                                    </Typography>
                                  </Stack>
                                ) : (
                                  <Typography sx={{ fontSize: '0.85rem', color: isDark ? '#475569' : '#cbd5e1' }}>-</Typography>
                                )}
                              </TableCell>
                            )}
                            <TableCell sx={bodyCellSx(isDark)}>
                              <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', color: isDark ? '#e2e8f0' : '#334155' }}>
                                {order.serviceType}
                              </Typography>
                              <Chip
                                label={order.planMode === 'subscription' ? 'Monthly' : 'One-time'}
                                size="small"
                                sx={{
                                  mt: 0.5,
                                  fontWeight: 600,
                                  fontSize: '0.68rem',
                                  height: 20,
                                  bgcolor:
                                    order.planMode === 'subscription'
                                      ? isDark
                                        ? 'rgba(99,102,241,0.12)'
                                        : 'rgba(99,102,241,0.08)'
                                      : isDark
                                        ? 'rgba(16,185,129,0.12)'
                                        : 'rgba(16,185,129,0.08)',
                                  color: order.planMode === 'subscription' ? '#818cf8' : '#10b981',
                                  border: 'none'
                                }}
                              />
                            </TableCell>
                            <TableCell sx={bodyCellSx(isDark)}>
                              <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: isDark ? '#f1f5f9' : '#0f172a' }}>
                                {fmt.currency(order.amount)}
                              </Typography>
                            </TableCell>
                            <TableCell sx={bodyCellSx(isDark)}>
                              <StatusBadge status={order.status} isDark={isDark} />
                            </TableCell>
                            {!isMobile && (
                              <TableCell sx={bodyCellSx(isDark)}>
                                {order.planMode === 'subscription' && billingProgress !== null ? (
                                  <Box sx={{ minWidth: 80 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                      <Typography sx={{ fontSize: '0.7rem', color: isDark ? '#64748b' : '#94a3b8' }}>
                                        {daysUntil > 0 ? `${daysUntil}d left` : 'Due'}
                                      </Typography>
                                      <Typography sx={{ fontSize: '0.7rem', fontWeight: 600, color: isDark ? '#94a3b8' : '#64748b' }}>
                                        {billingProgress}%
                                      </Typography>
                                    </Box>
                                    <LinearProgress
                                      variant="determinate"
                                      value={billingProgress}
                                      sx={{
                                        height: 4,
                                        borderRadius: 2,
                                        bgcolor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                                        '& .MuiLinearProgress-bar': {
                                          bgcolor: billingProgress > 80 ? '#f59e0b' : PRIMARY,
                                          borderRadius: 2
                                        }
                                      }}
                                    />
                                  </Box>
                                ) : order.nextBillingDate ? (
                                  <Typography sx={{ fontSize: '0.8rem', color: isDark ? '#94a3b8' : '#64748b' }}>
                                    {fmt.date(order.nextBillingDate)}
                                  </Typography>
                                ) : (
                                  <Typography sx={{ fontSize: '0.8rem', color: isDark ? '#475569' : '#cbd5e1' }}>-</Typography>
                                )}
                              </TableCell>
                            )}
                            <TableCell align="right" sx={bodyCellSx(isDark)}>
                              <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                                <Tooltip title="View details">
                                  <IconButton
                                    size="small"
                                    onClick={() => openDetail(order)}
                                    sx={{
                                      color: PRIMARY,
                                      borderRadius: '8px',
                                      '&:hover': { bgcolor: isDark ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.06)' }
                                    }}
                                  >
                                    <VisibilityIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                {order.notes && (
                                  <Tooltip title="Has notes">
                                    <IconButton
                                      size="small"
                                      onClick={() => {
                                        setSelectedOrder(order);
                                        setNoteOpen(true);
                                      }}
                                      sx={{
                                        color: '#f59e0b',
                                        borderRadius: '8px',
                                        '&:hover': { bgcolor: isDark ? 'rgba(245,158,11,0.1)' : 'rgba(245,158,11,0.06)' }
                                      }}
                                    >
                                      <NoteAddIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                )}
                                {order.subscriptionId && (
                                  <Tooltip title="Sync with Stripe">
                                    <IconButton
                                      size="small"
                                      onClick={() => syncSubscription(order)}
                                      disabled={actionLoading}
                                      sx={{
                                        color: '#06b6d4',
                                        borderRadius: '8px',
                                        '&:hover': { bgcolor: isDark ? 'rgba(6,182,212,0.1)' : 'rgba(6,182,212,0.06)' }
                                      }}
                                    >
                                      <SyncIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                )}
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </TableContainer>
              {!loading && orders.length > 0 && (
                <TablePagination
                  component="div"
                  count={totalOrders}
                  page={page}
                  onPageChange={(e, p) => setPage(p)}
                  rowsPerPage={pageSize}
                  onRowsPerPageChange={(e) => {
                    setPageSize(parseInt(e.target.value, 10));
                    setPage(0);
                  }}
                  rowsPerPageOptions={[10, 15, 25, 50]}
                  sx={{
                    borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`,
                    '& .MuiTablePagination-toolbar': { px: 2 }
                  }}
                />
              )}
            </Card>
          </>
        )}

        {viewMode === 'history' && (
          <>
            {paymentOverview && (
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card elevation={0} sx={{ ...glassCard(isDark), borderRadius: '16px' }}>
                    <Box sx={{ p: 2.5 }}>
                      <Typography
                        sx={{
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          color: isDark ? '#64748b' : '#94a3b8',
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em'
                        }}
                      >
                        Revenue
                      </Typography>
                      <Typography sx={{ fontWeight: 800, fontSize: '1.5rem', color: '#10b981', mt: 0.5 }}>
                        ${paymentOverview.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#94a3b8' }}>
                        {paymentOverview.totalPayments} payment{paymentOverview.totalPayments !== 1 ? 's' : ''}
                      </Typography>
                    </Box>
                  </Card>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card elevation={0} sx={{ ...glassCard(isDark), borderRadius: '16px' }}>
                    <Box sx={{ p: 2.5 }}>
                      <Typography
                        sx={{
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          color: isDark ? '#64748b' : '#94a3b8',
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em'
                        }}
                      >
                        Failed
                      </Typography>
                      <Typography sx={{ fontWeight: 800, fontSize: '1.5rem', color: '#ef4444', mt: 0.5 }}>
                        {paymentOverview.totalFailed}
                      </Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#94a3b8' }}>
                        ${paymentOverview.totalFailedAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                        lost
                      </Typography>
                    </Box>
                  </Card>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card elevation={0} sx={{ ...glassCard(isDark), borderRadius: '16px' }}>
                    <Box sx={{ p: 2.5 }}>
                      <Typography
                        sx={{
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          color: isDark ? '#64748b' : '#94a3b8',
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em'
                        }}
                      >
                        By Plan
                      </Typography>
                      {paymentOverview.byServiceType?.slice(0, 2).map((s, i) => (
                        <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.75 }}>
                          <Typography
                            sx={{ fontSize: '0.8rem', textTransform: 'capitalize', fontWeight: 500, color: isDark ? '#e2e8f0' : '#334155' }}
                          >
                            {s.serviceType}
                          </Typography>
                          <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: isDark ? '#f1f5f9' : '#0f172a' }}>
                            ${s.amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </Card>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card elevation={0} sx={{ ...glassCard(isDark), borderRadius: '16px' }}>
                    <Box sx={{ p: 2.5 }}>
                      <Typography
                        sx={{
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          color: isDark ? '#64748b' : '#94a3b8',
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em'
                        }}
                      >
                        Monthly
                      </Typography>
                      {paymentOverview.byMonth?.slice(-3).map((m, i) => (
                        <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.75 }}>
                          <Typography sx={{ fontSize: '0.8rem', fontWeight: 500, color: isDark ? '#e2e8f0' : '#334155' }}>
                            {m.month}
                          </Typography>
                          <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: isDark ? '#f1f5f9' : '#0f172a' }}>
                            ${m.amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </Card>
                </Grid>
              </Grid>
            )}

            <Card elevation={0} sx={cardSx(isDark)}>
              <Box sx={{ p: 2, borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}` }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                  <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: isDark ? '#f1f5f9' : '#0f172a' }}>Payment History</Typography>
                  <ToggleButtonGroup
                    value={paymentHistoryFilters.status || ''}
                    exclusive
                    onChange={(e, val) => {
                      setPaymentHistoryFilters((f) => ({ ...f, status: val }));
                      setPaymentHistoryPage(0);
                    }}
                    size="small"
                    sx={toggleSx(isDark)}
                  >
                    <ToggleButton value="">All</ToggleButton>
                    <ToggleButton value="paid">Paid</ToggleButton>
                    <ToggleButton value="failed">Failed</ToggleButton>
                    <ToggleButton value="suspended">Suspended</ToggleButton>
                  </ToggleButtonGroup>
                </Stack>
              </Box>
              <TableContainer>
                {paymentHistoryLoading ? (
                  <Box sx={{ p: 6, textAlign: 'center' }}>
                    <CircularProgress size={32} sx={{ color: PRIMARY }} />
                  </Box>
                ) : paymentHistory.length === 0 ? (
                  <Box sx={{ p: 8, textAlign: 'center' }}>
                    <ReceiptIcon sx={{ fontSize: 56, color: isDark ? '#334155' : '#cbd5e1', mb: 2 }} />
                    <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', color: isDark ? '#94a3b8' : '#64748b' }}>
                      No payment records yet
                    </Typography>
                  </Box>
                ) : (
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell padding="checkbox" sx={headCellSx(isDark)}>
                          <Checkbox
                            sx={checkboxSx}
                            size="small"
                            checked={paymentHistory.length > 0 && selectedPayments.length === paymentHistory.length}
                            indeterminate={selectedPayments.length > 0 && selectedPayments.length < paymentHistory.length}
                            onChange={(e) => handleSelectAllPayments(e.target.checked)}
                          />
                        </TableCell>
                        <TableCell sx={headCellSx(isDark)}>Date</TableCell>
                        <TableCell sx={headCellSx(isDark)}>Description</TableCell>
                        <TableCell sx={headCellSx(isDark)}>Amount</TableCell>
                        <TableCell sx={headCellSx(isDark)}>Status</TableCell>
                        {!isTablet && <TableCell sx={headCellSx(isDark)}>Invoice</TableCell>}
                        <TableCell align="right" sx={headCellSx(isDark)}>
                          Actions
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {paymentHistory.map((payment) => (
                        <TableRow
                          key={payment.id}
                          hover
                          sx={{ '&:hover td': { bgcolor: isDark ? 'rgba(99,102,241,0.03)' : 'rgba(99,102,241,0.02)' } }}
                        >
                          <TableCell sx={bodyCellSx(isDark)}>
                            <Checkbox
                              sx={checkboxSx}
                              size="small"
                              checked={selectedPayments.includes(payment.id)}
                              onChange={() => handleSelectPayment(payment.id)}
                            />
                          </TableCell>
                          <TableCell sx={bodyCellSx(isDark)}>
                            <Typography sx={{ fontSize: '0.85rem', fontWeight: 500, color: isDark ? '#e2e8f0' : '#334155' }}>
                              {fmt.date(payment.createdAt)}
                            </Typography>
                          </TableCell>
                          <TableCell sx={bodyCellSx(isDark)}>
                            <Typography sx={{ fontSize: '0.85rem', color: isDark ? '#e2e8f0' : '#334155' }}>
                              {payment.description}
                            </Typography>
                            {payment.notes && (
                              <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#94a3b8', mt: 0.25 }}>
                                {payment.notes}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell sx={bodyCellSx(isDark)}>
                            <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: isDark ? '#f1f5f9' : '#0f172a' }}>
                              {fmt.currency(payment.amount)}
                            </Typography>
                          </TableCell>
                          <TableCell sx={bodyCellSx(isDark)}>
                            <PaymentStatusBadge status={payment.status} isDark={isDark} />
                          </TableCell>
                          {!isTablet && (
                            <TableCell sx={bodyCellSx(isDark)}>
                              {payment.stripeInvoiceUrl ? (
                                <Button
                                  size="small"
                                  href={payment.stripeInvoiceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                                  sx={{
                                    textTransform: 'none',
                                    color: PRIMARY,
                                    fontWeight: 600,
                                    fontSize: '0.8rem',
                                    '&:hover': { bgcolor: isDark ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.04)' }
                                  }}
                                >
                                  View
                                </Button>
                              ) : (
                                <Typography sx={{ fontSize: '0.8rem', color: isDark ? '#475569' : '#cbd5e1' }}>-</Typography>
                              )}
                            </TableCell>
                          )}
                          <TableCell align="right" sx={bodyCellSx(isDark)}>
                            <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                              {payment.stripeInvoiceUrl && (
                                <Tooltip title="View invoice">
                                  <IconButton
                                    size="small"
                                    component="a"
                                    href={payment.stripeInvoiceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    sx={{
                                      color: PRIMARY,
                                      borderRadius: '8px',
                                      '&:hover': { bgcolor: isDark ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.06)' }
                                    }}
                                  >
                                    <ReceiptIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </TableContainer>
              {!paymentHistoryLoading && paymentHistory.length > 0 && (
                <TablePagination
                  component="div"
                  count={paymentHistoryTotal}
                  page={paymentHistoryPage}
                  onPageChange={(e, p) => setPaymentHistoryPage(p)}
                  rowsPerPage={paymentHistoryPageSize}
                  rowsPerPageOptions={[25, 50, 100]}
                  sx={{ borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}` }}
                />
              )}
            </Card>
          </>
        )}

        {/* Detail Dialog */}
        <Dialog
          open={detailOpen}
          onClose={() => setDetailOpen(false)}
          maxWidth="md"
          fullScreen={isMobile}
          PaperProps={{ sx: { ...dialogSx(isDark), width: isMobile ? '100%' : '90%', maxWidth: 860, m: isMobile ? 0 : 'auto' } }}
        >
          {selectedOrder && (
            <>
              <DialogTitle
                sx={{
                  px: { xs: 2.5, sm: 3 },
                  pt: 2.5,
                  pb: 2,
                  borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                  <Stack direction="row" spacing={2} alignItems="center" flex={1}>
                    <Box
                      sx={{
                        width: 52,
                        height: 52,
                        borderRadius: '14px',
                        bgcolor: '#DBEAFE',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {selectedOrder.planMode === 'subscription' ? (
                        <ShoppingBagIcon sx={{ fontSize: 24, color: '#3b82f6' }} />
                      ) : (
                        <AttachMoneyIcon sx={{ fontSize: 24, color: '#3b82f6' }} />
                      )}
                    </Box>
                    <Box flex={1}>
                      <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap">
                        <Typography sx={{ fontWeight: 700, fontSize: '1.15rem', color: isDark ? '#f1f5f9' : '#0f172a' }}>
                          {selectedOrder.serviceType}
                        </Typography>
                        {selectedOrder.cancelAtPeriodEnd && (
                          <Chip
                            icon={<CancelIcon sx={{ fontSize: 12 }} />}
                            label="Cancels at period end"
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: '0.7rem',
                              bgcolor: 'rgba(245,158,11,0.1)',
                              color: '#f59e0b',
                              fontWeight: 600,
                              border: 'none'
                            }}
                          />
                        )}
                      </Stack>
                      <Typography sx={{ fontSize: '0.8rem', color: isDark ? '#64748b' : '#94a3b8', mt: 0.25 }}>
                        {selectedOrder.planMode === 'subscription' ? 'Subscription' : 'One-time payment'} ·{' '}
                        {fmt.date(selectedOrder.createdAt)}
                      </Typography>
                    </Box>
                  </Stack>
                  <Stack direction="row" spacing={1}>
                    {selectedOrder.subscriptionId && (
                      <Button
                        size="small"
                        startIcon={actionLoading ? <CircularProgress size={14} /> : <SyncIcon />}
                        onClick={() => syncSubscription(selectedOrder)}
                        disabled={actionLoading}
                        sx={{
                          textTransform: 'none',
                          color: '#3b82f6',
                          fontWeight: 600,
                          fontSize: '0.8rem',
                          borderRadius: '8px',
                          border: '1px solid #3b82f630',
                          '&:hover': { bgcolor: 'rgba(59,130,246,0.08)', borderColor: '#3b82f6' }
                        }}
                      >
                        Sync
                      </Button>
                    )}
                  </Stack>
                </Stack>
              </DialogTitle>

              <DialogContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        ...subtleCard(isDark),
                        p: 2,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center'
                      }}
                    >
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '10px',
                            bgcolor: '#DBEAFE',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <AttachMoneyIcon sx={{ fontSize: 20, color: '#3b82f6' }} />
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            sx={{
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              color: isDark ? '#64748b' : '#94a3b8',
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em'
                            }}
                          >
                            Amount
                          </Typography>
                          <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', color: '#3b82f6', lineHeight: 1.2 }}>
                            {fmt.currency(selectedOrder.amount)}
                          </Typography>
                          {selectedOrder.planMode === 'subscription' && (
                            <Typography sx={{ fontSize: '0.7rem', color: isDark ? '#64748b' : '#94a3b8' }}>
                              /{selectedOrder.interval || 'month'}
                            </Typography>
                          )}
                        </Box>
                      </Stack>
                    </Paper>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        ...subtleCard(isDark),
                        p: 2,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center'
                      }}
                    >
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '10px',
                            bgcolor: '#DBEAFE',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <PersonIcon sx={{ fontSize: 20, color: '#3b82f6' }} />
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            sx={{
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              color: isDark ? '#64748b' : '#94a3b8',
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em'
                            }}
                          >
                            Customer
                          </Typography>
                          <Typography
                            sx={{
                              fontWeight: 600,
                              fontSize: '0.88rem',
                              color: isDark ? '#f1f5f9' : '#0f172a',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {selectedOrder.user_data?.userName || 'User'}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '0.7rem',
                              color: isDark ? '#64748b' : '#94a3b8',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {selectedOrder.user_data?.email || selectedOrder.stripeCustomerEmail}
                          </Typography>
                        </Box>
                      </Stack>
                    </Paper>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        ...subtleCard(isDark),
                        p: 2,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center'
                      }}
                    >
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '10px',
                            bgcolor: '#DBEAFE',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <CalendarMonthIcon sx={{ fontSize: 20, color: '#3b82f6' }} />
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            sx={{
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              color: isDark ? '#64748b' : '#94a3b8',
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em'
                            }}
                          >
                            Next Billing
                          </Typography>
                          {selectedOrder.nextBillingDate ? (
                            <>
                              <Typography
                                sx={{
                                  fontWeight: 600,
                                  fontSize: '0.88rem',
                                  color: isDark ? '#f1f5f9' : '#0f172a'
                                }}
                              >
                                {fmt.date(selectedOrder.nextBillingDate)}
                              </Typography>
                              <Typography
                                sx={{
                                  fontSize: '0.7rem',
                                  color: fmt.daysUntil(selectedOrder.nextBillingDate) <= 3 ? '#f59e0b' : isDark ? '#64748b' : '#94a3b8',
                                  fontWeight: 500
                                }}
                              >
                                {fmt.relative(selectedOrder.nextBillingDate)}
                              </Typography>
                            </>
                          ) : (
                            <Typography sx={{ fontSize: '0.85rem', color: isDark ? '#475569' : '#cbd5e1' }}>No scheduled</Typography>
                          )}
                        </Box>
                      </Stack>
                    </Paper>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        ...subtleCard(isDark),
                        p: 2,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center'
                      }}
                    >
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '10px',
                            bgcolor: '#DBEAFE',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <CreditCardIcon sx={{ fontSize: 20, color: '#3b82f6' }} />
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            sx={{
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              color: isDark ? '#64748b' : '#94a3b8',
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em'
                            }}
                          >
                            Payment
                          </Typography>
                          {selectedOrder.stripeBrand ? (
                            <>
                              <Typography
                                sx={{
                                  fontWeight: 600,
                                  fontSize: '0.88rem',
                                  color: isDark ? '#f1f5f9' : '#0f172a',
                                  textTransform: 'capitalize'
                                }}
                              >
                                {selectedOrder.stripeBrand}
                              </Typography>
                              <Typography sx={{ fontSize: '0.7rem', color: isDark ? '#64748b' : '#94a3b8', fontFamily: 'monospace' }}>
                                •••• {selectedOrder.stripeLast4}
                              </Typography>
                            </>
                          ) : (
                            <Typography sx={{ fontSize: '0.85rem', color: isDark ? '#475569' : '#cbd5e1' }}>No card</Typography>
                          )}
                        </Box>
                      </Stack>
                    </Paper>
                  </Grid>
                </Grid>

                <Paper elevation={0} sx={{ ...subtleCard(isDark), mt: 2.5, p: { xs: 2, sm: 2.5 } }}>
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      color: isDark ? '#f1f5f9' : '#0f172a',
                      mb: 2.5,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}
                  >
                    <HistoryIcon sx={{ fontSize: 18, color: '#3b82f6' }} />
                    Timeline
                  </Typography>
                  <Stack spacing={0}>
                    <TimelineItem
                      icon={<CheckCircleIcon sx={{ fontSize: 16, color: '#3b82f6' }} />}
                      color="#3b82f6"
                      title="Order created"
                      subtitle={`Payment of ${fmt.currency(selectedOrder.amount)} processed`}
                      time={fmt.dateTime(selectedOrder.createdAt)}
                      isDark={isDark}
                      isLast={!selectedOrder.subscriptionId}
                    />
                    {selectedOrder.subscriptionId && (
                      <>
                        <TimelineItem
                          icon={<LinkIcon sx={{ fontSize: 16, color: '#3b82f6' }} />}
                          color="#3b82f6"
                          title="Subscription activated"
                          subtitle={`ID: ${selectedOrder.subscriptionId.slice(0, 20)}...`}
                          time={fmt.dateTime(selectedOrder.currentPeriodStart)}
                          isDark={isDark}
                          isLast={selectedOrder.status === 'Cancelled'}
                        />
                        {selectedOrder.status === 'Cancelled' && (
                          <TimelineItem
                            icon={<CancelIcon sx={{ fontSize: 16, color: '#ef4444' }} />}
                            color="#ef4444"
                            title="Subscription cancelled"
                            subtitle={selectedOrder.cancellationReason || 'No reason provided'}
                            time={selectedOrder.cancelledAt ? fmt.dateTime(selectedOrder.cancelledAt) : '-'}
                            isDark={isDark}
                            isLast={true}
                          />
                        )}
                        {selectedOrder.nextBillingDate && selectedOrder.status !== 'Cancelled' && (
                          <TimelineItem
                            icon={<ScheduleIcon sx={{ fontSize: 16, color: '#3b82f6' }} />}
                            color="#3b82f6"
                            title="Next billing date"
                            subtitle={`Will charge ${fmt.currency(selectedOrder.amount)}`}
                            time={fmt.date(selectedOrder.nextBillingDate)}
                            isDark={isDark}
                            isLast={true}
                          />
                        )}
                      </>
                    )}
                  </Stack>
                </Paper>

                <Paper elevation={0} sx={{ ...subtleCard(isDark), mt: 2.5, p: { xs: 2, sm: 2.5 } }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        color: isDark ? '#f1f5f9' : '#0f172a',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1
                      }}
                    >
                      <NoteAddIcon sx={{ fontSize: 18, color: '#3b82f6' }} />
                      Notes
                    </Typography>
                    <Button
                      size="small"
                      startIcon={<NoteAddIcon />}
                      onClick={() => {
                        setNoteOpen(true);
                        setDetailOpen(false);
                      }}
                      sx={{
                        textTransform: 'none',
                        color: '#3b82f6',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        '&:hover': { bgcolor: 'rgba(59,130,246,0.08)' }
                      }}
                    >
                      Add Note
                    </Button>
                  </Stack>
                  {selectedOrder.notes ? (
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: '10px',
                        bgcolor: isDark ? 'rgba(15,23,42,0.4)' : 'rgba(248,250,252,0.8)',
                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`,
                        maxHeight: 120,
                        overflowY: 'auto'
                      }}
                    >
                      {selectedOrder.notes.split('\n').map((note, i) => (
                        <Typography
                          key={i}
                          sx={{
                            fontSize: '0.82rem',
                            color: isDark ? '#cbd5e1' : '#475569',
                            fontFamily: 'monospace',
                            py: 0.25,
                            borderBottom:
                              i < selectedOrder.notes.split('\n').length - 1
                                ? `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)'}`
                                : 'none'
                          }}
                        >
                          {note}
                        </Typography>
                      ))}
                    </Box>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                      <NoteAddIcon sx={{ fontSize: 28, color: isDark ? '#334155' : '#cbd5e1' }} />
                      <Typography sx={{ fontSize: '0.82rem', color: isDark ? '#64748b' : '#94a3b8', mt: 0.5 }}>No notes yet</Typography>
                    </Box>
                  )}
                </Paper>

                <Box sx={{ mt: 2.5, p: 1.5, borderRadius: '10px', bgcolor: '#DBEAFE' }}>
                  <Typography
                    sx={{
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      color: '#64748b',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      mb: 1
                    }}
                  >
                    References
                  </Typography>
                  <Stack spacing={0.75}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Typography sx={{ fontSize: '0.75rem', color: '#64748b' }}>Order ID</Typography>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <Typography sx={{ fontSize: '0.72rem', fontFamily: 'monospace', color: '#64748b' }}>
                          {selectedOrder.id}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => copyToClipboard(selectedOrder.id, 'Order ID')}
                          sx={{ p: 0.25, color: '#64748b', '&:hover': { color: '#3b82f6' } }}
                        >
                          <ContentCopyIcon sx={{ fontSize: 12 }} />
                        </IconButton>
                      </Stack>
                    </Stack>
                    {selectedOrder.subscriptionId && (
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography sx={{ fontSize: '0.75rem', color: '#64748b' }}>Subscription</Typography>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <Typography sx={{ fontSize: '0.72rem', fontFamily: 'monospace', color: '#64748b' }}>
                            {selectedOrder.subscriptionId}
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={() => copyToClipboard(selectedOrder.subscriptionId, 'Subscription ID')}
                            sx={{ p: 0.25, color: '#64748b', '&:hover': { color: '#3b82f6' } }}
                          >
                            <ContentCopyIcon sx={{ fontSize: 12 }} />
                          </IconButton>
                        </Stack>
                      </Stack>
                    )}
                    {selectedOrder.stripeCustomerId && (
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography sx={{ fontSize: '0.75rem', color: '#64748b' }}>Stripe Customer</Typography>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <Typography sx={{ fontSize: '0.72rem', fontFamily: 'monospace', color: '#64748b' }}>
                            {selectedOrder.stripeCustomerId}
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={() => copyToClipboard(selectedOrder.stripeCustomerId, 'Customer ID')}
                            sx={{ p: 0.25, color: '#64748b', '&:hover': { color: '#3b82f6' } }}
                          >
                            <ContentCopyIcon sx={{ fontSize: 12 }} />
                          </IconButton>
                        </Stack>
                      </Stack>
                    )}
                  </Stack>
                </Box>
              </DialogContent>

              <DialogActions
                sx={{
                  px: { xs: 2.5, sm: 3 },
                  py: 2,
                  borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`,
                  gap: 1
                }}
              >
                {selectedOrder.planMode === 'subscription' && selectedOrder.status !== 'Cancelled' && (
                  <Button
                    onClick={() => {
                      setCancelOpen(true);
                      setDetailOpen(false);
                    }}
                    startIcon={<CancelIcon />}
                    sx={{
                      textTransform: 'none',
                      color: '#ef4444',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      borderRadius: '8px',
                      '&:hover': { bgcolor: 'rgba(239,68,68,0.06)' }
                    }}
                  >
                    Cancel Subscription
                  </Button>
                )}
                {selectedOrder.status === 'Cancelled' && selectedOrder.subscriptionId && (
                  <Button
                    variant="contained"
                    onClick={handleReactivate}
                    startIcon={<PlayArrowIcon />}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      borderRadius: '8px',
                      bgcolor: '#3b82f6',
                      '&:hover': { bgcolor: '#2563eb' }
                    }}
                  >
                    Reactivate
                  </Button>
                )}
                <Box sx={{ flex: 1 }} />
                <Button
                  onClick={() => setDetailOpen(false)}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    color: isDark ? '#94a3b8' : '#64748b',
                    borderRadius: '8px',
                    '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' }
                  }}
                >
                  Close
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>

        {/* Cancel Dialog */}
        <Dialog
          open={cancelOpen}
          onClose={() => setCancelOpen(false)}
          PaperProps={{ sx: { ...dialogSx(isDark), borderRadius: '16px', maxWidth: 440 } }}
        >
          <DialogTitle sx={{ fontWeight: 700, px: 3, pt: 2.5, pb: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                background: GRADIENT_DANGER,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <CancelIcon sx={{ fontSize: 18, color: '#fff' }} />
            </Box>
            Cancel Subscription
          </DialogTitle>
          <DialogContent sx={{ px: 3, pb: 2 }}>
            <Typography sx={{ fontSize: '0.875rem', color: isDark ? '#94a3b8' : '#64748b', mb: 2 }}>
              This will cancel the subscription for{' '}
              <strong style={{ color: isDark ? '#f1f5f9' : '#0f172a' }}>{selectedOrder?.dealer?.name || selectedOrder?.serviceType}</strong>
              .
            </Typography>
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Reason (optional)"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              sx={glassInput(isDark)}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setCancelOpen(false)} sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px' }}>
              Back
            </Button>
            <Button
              variant="contained"
              onClick={handleCancelSubscription}
              disabled={actionLoading}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px', bgcolor: '#ef4444', '&:hover': { bgcolor: '#dc2626' } }}
            >
              {actionLoading ? <CircularProgress size={18} /> : 'Confirm Cancel'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Note Dialog */}
        <Dialog
          open={noteOpen}
          onClose={() => setNoteOpen(false)}
          PaperProps={{ sx: { ...dialogSx(isDark), borderRadius: '16px', maxWidth: 440 } }}
        >
          <DialogTitle sx={{ fontWeight: 700, px: 3, pt: 2.5, pb: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                background: GRADIENT_PRIMARY,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <NoteAddIcon sx={{ fontSize: 18, color: '#fff' }} />
            </Box>
            Add Note
          </DialogTitle>
          <DialogContent sx={{ px: 3, pb: 2 }}>
            <TextField
              fullWidth
              multiline
              minRows={4}
              label="Note"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add internal note..."
              sx={glassInput(isDark)}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setNoteOpen(false)} sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px' }}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleAddNote}
              disabled={actionLoading || !noteText.trim()}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px', background: GRADIENT_PRIMARY }}
            >
              {actionLoading ? <CircularProgress size={18} /> : 'Save Note'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar */}
        {snackbar.open && (
          <Paper
            sx={{
              position: 'fixed',
              bottom: 24,
              left: '50%',
              transform: 'translateX(-50%)',
              px: 2.5,
              py: 1.5,
              borderRadius: '12px',
              bgcolor: snackbar.severity === 'error' ? '#ef4444' : '#10b981',
              color: '#fff',
              zIndex: 9999,
              boxShadow: `0 8px 24px -4px ${snackbar.severity === 'error' ? 'rgba(239,68,68,0.4)' : 'rgba(16,185,129,0.4)'}`,
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }}
          >
            {snackbar.severity === 'error' ? <WarningAmberIcon sx={{ fontSize: 18 }} /> : <CheckCircleIcon sx={{ fontSize: 18 }} />}
            <Typography sx={{ fontSize: '0.875rem', fontWeight: 600 }}>{snackbar.message}</Typography>
          </Paper>
        )}
      </Box>
    </Box>
  );
};

export default Orders;
