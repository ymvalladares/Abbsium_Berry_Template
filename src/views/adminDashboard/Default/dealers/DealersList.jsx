import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Box,
  Card,
  Typography,
  IconButton,
  Checkbox,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Avatar,
  Chip,
  TablePagination,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  InputAdornment,
  Grid,
  Select,
  FormControl,
  InputLabel,
  Divider
} from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import DownloadIcon from '@mui/icons-material/Download';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import StorefrontIcon from '@mui/icons-material/Storefront';
import BusinessIcon from '@mui/icons-material/Business';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CloseIcon from '@mui/icons-material/Close';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import api from 'services/AxiosService';
import { useNotification } from 'contexts/NotificationContext';

function DealersList() {
  const notify = useNotification();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [dealers, setDealers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openDialog, setOpenDialog] = useState(false);
  const [editDealer, setEditDealer] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const fileInputRef = useRef(null);

  // Delete confirmation dialog
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);
  const [dealerToDelete, setDealerToDelete] = useState(null);

  const [dealerForm, setDealerForm] = useState({
    name: '',
    domain: '',
    logo: '',
    primaryColor: '#5E35B1',
    ownerEmail: '',
    isActive: true
  });

  const fetchDealers = async () => {
    setLoading(true);
    try {
      const response = await api.get('Dealer/All-Dealers');
      setDealers(response.data);
    } catch (err) {
      console.error('Error fetching dealers:', err);
      notify.error('Could not load dealers. Please refresh the page.', 'Connection Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDealers();
  }, []);

  const filtered = useMemo(() => {
    return dealers.filter((d) => {
      const q = search.toLowerCase();
      const matchSearch = !search ||
        d.name.toLowerCase().includes(q) ||
        d.domain.toLowerCase().includes(q) ||
        d.ownerEmail.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' ||
        (statusFilter === 'Active' && d.isActive) ||
        (statusFilter === 'Inactive' && !d.isActive);
      return matchSearch && matchStatus;
    });
  }, [dealers, search, statusFilter]);

  const paginated = useMemo(() => {
    const start = page * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  const dealerStats = useMemo(() => {
    const total = dealers.length;
    const active = dealers.filter((d) => d.isActive).length;
    const inactive = total - active;
    const activePercent = total > 0 ? Math.round((active / total) * 100) : 0;
    return { total, active, inactive, activePercent };
  }, [dealers]);

  const handleChangePage = (_, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const handleSelectAll = (e) => {
    setSelected(e.target.checked ? paginated.map((r) => r.id) : []);
  };

  const toggleRow = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const allSelected = paginated.length > 0 && paginated.every((r) => selected.includes(r.id));

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
        setDealerForm((prev) => ({ ...prev, logo: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const openEditDialog = (dealer) => {
    setEditDealer(dealer);
    setLogoPreview(dealer.logo || null);
    setDealerForm({
      name: dealer.name,
      domain: dealer.domain,
      logo: dealer.logo || '',
      primaryColor: dealer.primaryColor || '#5E35B1',
      ownerEmail: dealer.ownerEmail,
      isActive: dealer.isActive
    });
    setOpenDialog(true);
  };

  const handleSubmit = async () => {
    if (!editDealer) return;

    if (!dealerForm.name || !dealerForm.domain || !dealerForm.ownerEmail) {
      notify.error('Please fill in all required fields', 'Missing Information');
      return;
    }

    try {
      await api.post('/Dealer/Upsert', {
        id: editDealer.id,
        ...dealerForm
      });
      notify.success('Dealer has been updated successfully', 'Dealer Updated');
      setOpenDialog(false);
      fetchDealers();
    } catch (err) {
      console.error('Dealer save error:', err);
      notify.error(err.response?.data?.message || 'Could not save dealer', 'Save Failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/Dealer/Delete/${id}`);
      notify.success('Dealer has been removed from the system', 'Dealer Deleted');
      fetchDealers();
      setSelected((prev) => prev.filter((x) => x !== id));
    } catch (err) {
      console.error('Delete dealer error:', err);
      notify.error('Could not delete the dealer. Please try again.', 'Delete Failed');
    }
  };

  const handleAskDelete = (dealer) => {
    setDealerToDelete(dealer);
    setOpenDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (dealerToDelete) {
      await handleDelete(dealerToDelete.id);
    }
    setOpenDeleteConfirm(false);
    setDealerToDelete(null);
  };

  const handleCancelDelete = () => {
    setOpenDeleteConfirm(false);
    setDealerToDelete(null);
  };

  const checkboxSx = { color: '#3b82f6', '&.Mui-checked': { color: '#3b82f6' } };

  return (
    <>
      <Box>
        {/* Stats Cards */}
        <Box sx={{ mb: 3, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 2 }}>
          {/* Total Dealers */}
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
                <StorefrontIcon sx={{ fontSize: 20, color: '#3b82f6' }} />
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
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#22c55e' }}>+12%</Typography>
              </Box>
            </Box>
            <Typography sx={{ fontSize: '0.8125rem', color: isDark ? '#94a3b8' : '#64748b', mb: 0.5, fontWeight: 500 }}>Total Dealers</Typography>
            <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, color: isDark ? '#ffffff' : '#0f172a', mb: 0.5 }}>{dealerStats.total}</Typography>
            <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#94a3b8' }}>All registered</Typography>
          </Card>

          {/* Active Dealers */}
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
                <CheckCircleIcon sx={{ fontSize: 20, color: '#10b981' }} />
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
            <Typography sx={{ fontSize: '0.8125rem', color: isDark ? '#94a3b8' : '#64748b', mb: 0.5, fontWeight: 500 }}>Active Dealers</Typography>
            <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, color: isDark ? '#ffffff' : '#0f172a', mb: 1 }}>{dealerStats.active}</Typography>
            {/* Mini Bar Chart */}
            <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 0.5, height: 32 }}>
              {[40, 55, 45, 60, 75, 50, 65, 80, 70, 85, 75, 90].map((h, i) => (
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

          {/* Inactive Dealers */}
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
                bgcolor: isDark ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <CancelIcon sx={{ fontSize: 20, color: '#ef4444' }} />
              </Box>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                bgcolor: isDark ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.1)',
                px: 1,
                py: 0.5,
                borderRadius: 1.5
              }}>
                <TrendingUpIcon sx={{ fontSize: 14, color: '#ef4444', transform: 'rotate(180deg)' }} />
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#ef4444' }}>-3%</Typography>
              </Box>
            </Box>
            <Typography sx={{ fontSize: '0.8125rem', color: isDark ? '#94a3b8' : '#64748b', mb: 0.5, fontWeight: 500 }}>Inactive Dealers</Typography>
            <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, color: isDark ? '#ffffff' : '#0f172a', mb: 0.5 }}>{dealerStats.inactive}</Typography>
            <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#94a3b8' }}>Suspended or inactive</Typography>
          </Card>

          {/* Active Rate */}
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
                <BusinessIcon sx={{ fontSize: 20, color: '#f97316' }} />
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
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#f97316' }}>Rate</Typography>
              </Box>
            </Box>
            <Typography sx={{ fontSize: '0.8125rem', color: isDark ? '#94a3b8' : '#64748b', mb: 0.5, fontWeight: 500 }}>Active Rate</Typography>
            <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, color: isDark ? '#ffffff' : '#0f172a', mb: 1 }}>{dealerStats.activePercent}%</Typography>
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
                  width: `${dealerStats.activePercent}%`,
                  bgcolor: '#f97316',
                  borderRadius: 3
                }} />
              </Box>
            </Box>
            <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#94a3b8' }}>Of all dealers</Typography>
          </Card>
        </Box>

        {/* Table */}
        <Card sx={{
          borderRadius: 2,
          border: '1px solid',
          borderColor: isDark ? '#334155' : '#e2e8f0',
          bgcolor: isDark ? '#1e293b' : '#fff',
          overflow: 'hidden'
        }}>
          <Box sx={{ p: 3, pb: 0 }}>
            {/* Toolbar */}
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5, mb: 3, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="Search dealers..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(0); }}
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
                <Box sx={{ display: 'flex', gap: { xs: 1, sm: 1.5 } }}>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => setShowFilters(!showFilters)}
                    startIcon={<FilterListIcon sx={{ fontSize: 18 }} />}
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
                      minWidth: 0,
                      '&:hover': { borderColor: isDark ? '#475569' : '#cbd5e1', bgcolor: isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc' }
                    }}
                  >
                    Filter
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
                      minWidth: 0,
                      '&:hover': { borderColor: isDark ? '#475569' : '#cbd5e1', bgcolor: isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc' }
                    }}
                  >
                    Export
                  </Button>
                </Box>
                <Button
                  variant="contained"
                  onClick={() => {
                    setEditDealer(null);
                    setDealerForm({
                      name: '',
                      domain: '',
                      logo: '',
                      primaryColor: '#5E35B1',
                      ownerEmail: '',
                      isActive: true
                    });
                    setLogoPreview(null);
                    setOpenDialog(true);
                  }}
                  startIcon={<AddCircleIcon sx={{ fontSize: 20 }} />}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    fontSize: '0.8125rem',
                    borderRadius: 2.5,
                    bgcolor: '#3b82f6',
                    color: '#fff',
                    px: { xs: 1.5, sm: 2.5 },
                    height: 40,
                    boxShadow: '0 4px 12px -2px rgba(59, 130, 246, 0.3)',
                    '&:hover': { bgcolor: '#2563eb', boxShadow: '0 6px 16px -2px rgba(59, 130, 246, 0.4)' }
                  }}
                >
                  Create Dealer
                </Button>
              </Box>
            </Box>

            {/* Role filters - collapsible */}
            {showFilters && (
              <Box sx={{
                display: 'flex',
                gap: 1,
                mb: 3,
                flexWrap: 'wrap',
                alignItems: 'center',
                p: 1.5,
                bgcolor: isDark ? '#0f172a' : '#f8fafc',
                borderRadius: 2,
                border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`
              }}>
                <Typography sx={{ fontSize: '0.8125rem', fontWeight: 600, color: isDark ? '#94a3b8' : '#64748b', mr: 1 }}>Status:</Typography>
                {['All', 'Active', 'Inactive'].map((status) => (
                  <Button
                    key={status}
                    size="small"
                    onClick={() => { setStatusFilter(status); setPage(0); }}
                    sx={{
                      textTransform: 'none',
                      fontWeight: statusFilter === status ? 700 : 500,
                      fontSize: '0.8125rem',
                      px: 2.5,
                      py: 0.8,
                      borderRadius: 1.5,
                      bgcolor: statusFilter === status ? '#3b82f6' : 'transparent',
                      color: statusFilter === status ? '#fff' : isDark ? '#cbd5e1' : '#475569',
                      boxShadow: statusFilter === status ? '0 4px 12px -2px rgba(59, 130, 246, 0.3)' : 'none',
                      '&:hover': {
                        bgcolor: statusFilter === status ? '#2563eb' : isDark ? 'rgba(59,130,246,0.12)' : 'rgba(59, 130, 246, 0.08)',
                        color: statusFilter === status ? '#fff' : '#3b82f6',
                        transform: 'translateY(-1px)',
                        boxShadow: statusFilter === status ? '0 6px 16px -2px rgba(59, 130, 246, 0.4)' : '0 2px 8px -2px rgba(0, 0, 0, 0.08)'
                      },
                      transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}
                  >
                    {status}
                  </Button>
                ))}
              </Box>
            )}
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: isDark ? '#0f172a' : '#fafafa' }}>
                  <TableCell padding="checkbox" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                    <Checkbox
                      checked={allSelected}
                      indeterminate={selected.length > 0 && !allSelected}
                      onChange={handleSelectAll}
                      size="small"
                      sx={checkboxSx}
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                    ID
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                    Dealer
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                    Domain
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                    API Key
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                    Owner Email
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                    Created
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.8125rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                    Status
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
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>—</TableCell>
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>—</TableCell>
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>—</TableCell>
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>—</TableCell>
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>—</TableCell>
                        <TableCell align="right" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                          <IconButton size="small" disabled sx={{ color: isDark ? '#475569' : '#94a3b8' }}><MoreVertIcon fontSize="small" /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  : paginated.map((item) => (
                      <TableRow
                        key={item.id}
                        hover
                        sx={{ '&:hover': { bgcolor: isDark ? '#0f172a' : '#fafafa' } }}
                      >
                        <TableCell padding="checkbox" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                          <Checkbox
                            checked={selected.includes(item.id)}
                            onChange={() => toggleRow(item.id)}
                            size="small"
                            sx={checkboxSx}
                          />
                        </TableCell>
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`, fontSize: '0.8125rem', fontWeight: 500, fontFamily: 'monospace', color: isDark ? '#94a3b8' : '#64748b' }}>
                          {item.id.toString().slice(0, 8)}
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
                              {item.name?.charAt(0) || '?'}
                            </Avatar>
                            <Box>
                              <Typography sx={{ fontWeight: 600, fontSize: '0.875rem', color: isDark ? '#e2e8f0' : '#1e293b' }}>
                                {item.name}
                              </Typography>
                              {item.primaryColor && (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                                  <Box
                                    sx={{
                                      width: 10,
                                      height: 10,
                                      borderRadius: 0.5,
                                      bgcolor: item.primaryColor,
                                      border: `1px solid ${isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)'}`
                                    }}
                                  />
                                  <Typography sx={{ fontSize: '0.7rem', color: isDark ? '#64748b' : '#94a3b8' }}>Brand color</Typography>
                                </Box>
                              )}
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`, fontSize: '0.875rem', color: '#3b82f6', fontWeight: 600 }}>
                          {item.domain}
                        </TableCell>
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`, maxWidth: 150 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Typography
                              sx={{
                                fontSize: '0.75rem',
                                fontFamily: 'monospace',
                                color: item.apiKey ? (isDark ? '#a5b4fc' : '#6366f1') : isDark ? '#475569' : '#94a3b8',
                                bgcolor: isDark ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.05)',
                                px: 1,
                                py: 0.4,
                                borderRadius: 1,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                maxWidth: 120
                              }}
                              title={item.apiKey || 'No API key'}
                            >
                              {item.apiKey || 'N/A'}
                            </Typography>
                            {item.apiKey && (
                              <IconButton
                                size="small"
                                onClick={() => {
                                  navigator.clipboard.writeText(item.apiKey);
                                  notify.success('API key copied to clipboard', 'Copied');
                                }}
                                sx={{
                                  color: '#6366f1',
                                  p: 0.2,
                                  '&:hover': { bgcolor: 'rgba(99,102,241,0.15)' }
                                }}
                              >
                                <ContentCopyIcon sx={{ fontSize: 14 }} />
                              </IconButton>
                            )}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`, fontSize: '0.875rem', color: isDark ? '#cbd5e1' : '#475569' }}>
                          {item.ownerEmail}
                        </TableCell>
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`, fontSize: '0.8125rem', color: isDark ? '#cbd5e1' : '#475569', fontWeight: 600 }}>
                          {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </TableCell>
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                          <Chip
                            label={item.isActive ? 'Active' : 'Inactive'}
                            size="small"
                            sx={{
                              fontWeight: 600,
                              fontSize: '0.75rem',
                              height: 26,
                              borderRadius: 1.5,
                              bgcolor: item.isActive
                                ? (isDark ? 'rgba(16,185,129,0.15)' : 'rgba(16,185,129,0.08)')
                                : (isDark ? 'rgba(148,163,184,0.15)' : 'rgba(148,163,184,0.08)'),
                              color: item.isActive ? '#10b981' : isDark ? '#94a3b8' : '#64748b',
                              border: `1px solid ${item.isActive ? 'rgba(16,185,129,0.3)' : 'rgba(148,163,184,0.3)'}`
                            }}
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                            <IconButton
                              size="small"
                              onClick={() => openEditDialog(item)}
                              sx={{
                                color: isDark ? '#60a5fa' : '#1d4ed8',
                                '&:hover': { bgcolor: isDark ? 'rgba(59,130,246,0.1)' : 'rgba(59,130,246,0.08)' }
                              }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={() => handleAskDelete(item)}
                              sx={{
                                color: isDark ? '#fb7185' : '#ef4444',
                                '&:hover': { bgcolor: isDark ? 'rgba(239,68,68,0.1)' : 'rgba(239,68,68,0.08)' }
                              }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                {!loading && paginated.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} sx={{ textAlign: 'center', py: 6, borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                      <StorefrontIcon sx={{ fontSize: 48, color: isDark ? '#475569' : '#94a3b8', mb: 1 }} />
                      <Typography sx={{ color: isDark ? '#94a3b8' : '#64748b', fontSize: '0.9rem' }}>
                        {search || statusFilter !== 'All' ? 'No dealers match your filters' : 'No dealers registered yet'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {!loading && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', px: 2, py: 1 }}>
              <TablePagination
                component="div"
                count={filtered.length}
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
          )}
        </Card>
      </Box>

      {/* Edit/Create Dealer Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            border: '1px solid',
            borderColor: isDark ? '#334155' : '#e2e8f0',
            bgcolor: isDark ? '#1e293b' : '#fff'
          }
        }}
      >
        <DialogTitle sx={{ px: 3, pt: 2.5, pb: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{
              width: 44,
              height: 44,
              bgcolor: '#3b82f6',
              fontWeight: 800
            }}>
              <AutoAwesomeIcon sx={{ fontSize: 22 }} />
            </Avatar>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', color: isDark ? '#fff' : '#0f172a' }}>
                {editDealer ? 'Edit Dealer' : 'Create Dealer'}
              </Typography>
              <Typography sx={{ fontSize: '0.8rem', color: isDark ? '#94a3b8' : '#64748b', mt: 0.25 }}>
                {editDealer ? 'Update dealer information' : 'Add a new dealer'}
              </Typography>
            </Box>
          </Box>
          <IconButton
            onClick={() => setOpenDialog(false)}
            sx={{
              color: isDark ? '#94a3b8' : '#64748b',
              borderRadius: 2,
              bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
              '&:hover': { bgcolor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' }
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <Divider sx={{ borderColor: isDark ? '#334155' : '#e2e8f0' }} />
        <DialogContent sx={{ p: 3 }}>
          {/* Logo Upload */}
          <Box sx={{ mb: 3, textAlign: 'center' }}>
            <Box
              onClick={() => fileInputRef.current?.click()}
              sx={{
                width: 80,
                height: 80,
                borderRadius: 3,
                border: `2px dashed ${isDark ? 'rgba(59,130,246,0.4)' : 'rgba(59,130,246,0.35)'}`,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                bgcolor: isDark ? 'rgba(15,23,42,0.4)' : 'rgba(255,255,255,0.6)',
                overflow: 'hidden',
                transition: 'all 0.2s ease',
                '&:hover': { borderColor: '#3b82f6', bgcolor: isDark ? 'rgba(59,130,246,0.1)' : 'rgba(59,130,246,0.05)' }
              }}
            >
              <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleLogoUpload} />
              {logoPreview ? (
                <Box component="img" src={logoPreview} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <CloudUploadIcon sx={{ fontSize: 28, color: isDark ? '#64748b' : '#94a3b8' }} />
              )}
            </Box>
            <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#94a3b8' : '#64748b', mt: 1 }}>Upload logo (optional)</Typography>
          </Box>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Dealer Name *"
                placeholder="e.g. AutoMax Motors"
                value={dealerForm.name}
                onChange={(e) => setDealerForm((prev) => ({ ...prev, name: e.target.value }))}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: isDark ? '#0f172a' : '#fff',
                    '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
                    '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
                    '&.Mui-focused fieldset': { borderColor: '#3b82f6' }
                  },
                  '& .MuiInputLabel-root': { color: isDark ? '#94a3b8' : '#64748b' },
                  '& .MuiInputBase-input': { color: isDark ? '#e2e8f0' : '#1e293b' }
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Domain (subdomain) *"
                placeholder="e.g. automax"
                value={dealerForm.domain}
                onChange={(e) => setDealerForm((prev) => ({ ...prev, domain: e.target.value }))}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: isDark ? '#0f172a' : '#fff',
                    '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
                    '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
                    '&.Mui-focused fieldset': { borderColor: '#3b82f6' }
                  },
                  '& .MuiInputLabel-root': { color: isDark ? '#94a3b8' : '#64748b' },
                  '& .MuiInputBase-input': { color: isDark ? '#e2e8f0' : '#1e293b' }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <TextField
                  fullWidth
                  label="Primary Color"
                  value={dealerForm.primaryColor}
                  onChange={(e) => setDealerForm((prev) => ({ ...prev, primaryColor: e.target.value }))}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      bgcolor: isDark ? '#0f172a' : '#fff',
                      '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
                      '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
                      '&.Mui-focused fieldset': { borderColor: '#3b82f6' }
                    },
                    '& .MuiInputLabel-root': { color: isDark ? '#94a3b8' : '#64748b' },
                    '& .MuiInputBase-input': { color: isDark ? '#e2e8f0' : '#1e293b' }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <input
                          type="color"
                          value={dealerForm.primaryColor}
                          onChange={(e) => setDealerForm((prev) => ({ ...prev, primaryColor: e.target.value }))}
                          style={{ width: 32, height: 32, border: 'none', cursor: 'pointer', borderRadius: 6 }}
                        />
                      </InputAdornment>
                    )
                  }}
                />
              </Box>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Owner Email *"
                placeholder="dealer@example.com"
                type="email"
                value={dealerForm.ownerEmail}
                onChange={(e) => setDealerForm((prev) => ({ ...prev, ownerEmail: e.target.value }))}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: isDark ? '#0f172a' : '#fff',
                    '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
                    '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
                    '&.Mui-focused fieldset': { borderColor: '#3b82f6' }
                  },
                  '& .MuiInputLabel-root': { color: isDark ? '#94a3b8' : '#64748b' },
                  '& .MuiInputBase-input': { color: isDark ? '#e2e8f0' : '#1e293b' }
                }}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel sx={{ color: isDark ? '#94a3b8' : '#64748b' }}>Status</InputLabel>
                <Select
                  value={dealerForm.isActive ? 'Active' : 'Inactive'}
                  label="Status"
                  onChange={(e) => setDealerForm((prev) => ({ ...prev, isActive: e.target.value === 'Active' }))}
                  sx={{
                    bgcolor: isDark ? '#0f172a' : '#fff',
                    '& fieldset': { borderColor: isDark ? '#334155' : '#e2e8f0' },
                    '&:hover fieldset': { borderColor: isDark ? '#475569' : '#cbd5e1' },
                    '&.Mui-focused fieldset': { borderColor: '#3b82f6' },
                    color: isDark ? '#e2e8f0' : '#1e293b'
                  }}
                >
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2.5, gap: 1.5 }}>
          <Button
            onClick={() => setOpenDialog(false)}
            variant="outlined"
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 2,
              borderColor: isDark ? '#334155' : '#e2e8f0',
              color: isDark ? '#cbd5e1' : '#475569',
              '&:hover': { borderColor: isDark ? '#475569' : '#cbd5e1', bgcolor: isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc' }
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            startIcon={<CheckCircleIcon />}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 2,
              bgcolor: '#3b82f6',
              px: 3,
              boxShadow: '0 4px 12px -2px rgba(59, 130, 246, 0.3)',
              '&:hover': { bgcolor: '#2563eb', boxShadow: '0 6px 16px -2px rgba(59, 130, 246, 0.4)' }
            }}
          >
            {editDealer ? 'Update Dealer' : 'Create Dealer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDeleteConfirm}
        onClose={handleCancelDelete}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            border: '1px solid',
            borderColor: isDark ? '#334155' : '#e2e8f0',
            bgcolor: isDark ? '#1e293b' : '#fff'
          }
        }}
      >
        <DialogTitle sx={{ px: 3, pt: 2.5, pb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              bgcolor: 'rgba(239, 68, 68, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <DeleteIcon sx={{ fontSize: 20, color: '#ef4444' }} />
            </Box>
            <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', color: isDark ? '#fff' : '#0f172a' }}>
              Delete Dealer?
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ px: 3, pb: 2 }}>
          <Typography sx={{ color: isDark ? '#94a3b8' : '#64748b', mb: 2, fontSize: '0.875rem' }}>
            Are you sure you want to delete this dealer?
          </Typography>
          {dealerToDelete && (
            <Box sx={{
              p: 1.5,
              borderRadius: 2,
              bgcolor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(59,130,246,0.05)',
              border: `1px solid ${isDark ? 'rgba(255,255,255,0.07)' : 'rgba(59,130,246,0.12)'}`
            }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.875rem', color: isDark ? '#e2e8f0' : '#1e293b' }}>
                {dealerToDelete.name}
              </Typography>
              <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#94a3b8' : '#64748b' }}>
                {dealerToDelete.domain}
              </Typography>
            </Box>
          )}
          <Typography sx={{ display: 'block', mt: 2, color: '#ef4444', fontWeight: 600, fontSize: '0.75rem' }}>
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2.5, gap: 1.5 }}>
          <Button
            onClick={handleCancelDelete}
            variant="outlined"
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 2,
              borderColor: isDark ? '#334155' : '#e2e8f0',
              color: isDark ? '#cbd5e1' : '#475569',
              '&:hover': { borderColor: isDark ? '#475569' : '#cbd5e1', bgcolor: isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc' }
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmDelete}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: 2,
              bgcolor: '#ef4444',
              px: 3,
              boxShadow: '0 4px 12px -2px rgba(239, 68, 68, 0.3)',
              '&:hover': { bgcolor: '#dc2626', boxShadow: '0 6px 16px -2px rgba(239, 68, 68, 0.4)' }
            }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default DealersList;
