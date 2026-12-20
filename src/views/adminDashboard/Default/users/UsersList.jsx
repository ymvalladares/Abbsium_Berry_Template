import { useState, useEffect, useMemo } from 'react';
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
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  InputAdornment
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import DownloadIcon from '@mui/icons-material/Download';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import KeyIcon from '@mui/icons-material/Key';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PeopleIcon from '@mui/icons-material/People';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import VerifiedIcon from '@mui/icons-material/Verified';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { useColorScheme } from '@mui/material/styles';

import api from '../../../../services/AxiosService';
import { useNotification } from 'contexts/NotificationContext';
import UsersUpsertPaper from './UsersUpsertPaper';

const ROLE_STYLES = {
  Admin: { bg: 'rgba(59,130,246,0.08)', color: '#3b82f6', border: 'rgba(59,130,246,0.2)' },
  User: { bg: 'rgba(6,182,212,0.08)', color: '#06b6d4', border: 'rgba(6,182,212,0.2)' },
  Superadmin: { bg: 'rgba(249,115,22,0.08)', color: '#f97316', border: 'rgba(249,115,22,0.2)' },
  Moderator: { bg: 'rgba(239,68,68,0.08)', color: '#ef4444', border: 'rgba(239,68,68,0.2)' },
  Author: { bg: 'rgba(139,92,246,0.08)', color: '#8b5cf6', border: 'rgba(139,92,246,0.2)' },
  Dealer: { bg: 'rgba(16,185,129,0.08)', color: '#10b981', border: 'rgba(16,185,129,0.2)' }
};

const ROLES = ['All', 'Admin', 'User', 'Dealer'];

function UsersList() {
  const notify = useNotification();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openUpsert, setOpenUpsert] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState('All');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Delete dialog
  const [openDelete, setOpenDelete] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  // Reset password dialog
  const [openReset, setOpenReset] = useState(false);
  const [userToReset, setUserToReset] = useState(null);

  // Action menu
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuUser, setMenuUser] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/User/All-Users');
      setUsers(response.data);
    } catch (err) {
      console.error('Error fetching users:', err);
      notify.error('Could not load users.', 'Connection Error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (search) {
        const q = search.toLowerCase();
        const name = (u.name || '').toLowerCase();
        const username = (u.username || '').toLowerCase();
        const email = (u.email || '').toLowerCase();
        if (!name.includes(q) && !username.includes(q) && !email.includes(q)) return false;
      }
      if (selectedRole !== 'All' && u.role !== selectedRole) return false;
      return true;
    });
  }, [users, selectedRole, search]);

  const paginatedUsers = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredUsers.slice(start, start + rowsPerPage);
  }, [filteredUsers, page, rowsPerPage]);

  const userStats = useMemo(() => {
    const total = users.length;
    const now = new Date();
    const thisMonth = users.filter((u) => {
      if (!u.createdAt) return false;
      const d = new Date(u.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    const verified = users.filter((u) => u.emailConfirmed).length;
    const verifiedPercent = total > 0 ? Math.round((verified / total) * 100) : 0;
    const roles = new Set(users.map((u) => u.role).filter(Boolean));
    return { total, newThisMonth: thisMonth, verified, verifiedPercent, activeRoles: roles.size };
  }, [users]);

  const handleChangePage = (_, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const handleSelectAll = (e) => {
    setSelectedUsers(e.target.checked ? paginatedUsers.map((u) => u.id) : []);
  };

  const handleSelectUser = (id) => {
    setSelectedUsers((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleOpenAction = (event, user) => {
    setAnchorEl(event.currentTarget);
    setMenuUser(user);
  };

  const handleCloseAction = () => {
    setAnchorEl(null);
    setMenuUser(null);
  };

  const handleDeleteUser = async (id) => {
    try {
      await api.delete(`/User/Delete/${id}`);
      notify.success('User deleted', 'Success');
      fetchUsers();
      setSelectedUsers((prev) => prev.filter((x) => x !== id));
    } catch (err) {
      notify.error('Could not delete user', 'Error');
    }
    setOpenDelete(false);
    setUserToDelete(null);
  };

  const handleResetPassword = async (id) => {
    try {
      await api.post('/User/Admin-Reset-Password', { userId: id, newPassword: 'Abbsium.2020' });
      notify.success('Password reset to default', 'Success');
    } catch (err) {
      notify.error('Could not reset password', 'Error');
    }
    setOpenReset(false);
    setUserToReset(null);
  };

  const allSelected = paginatedUsers.length > 0 && paginatedUsers.every((u) => selectedUsers.includes(u.id));

  return (
    <>
      <Box>
        {/* Stats Cards - Estilo Dashboard */}
        <Box sx={{ mb: 3, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 2 }}>
          {/* Total Users */}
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
                <PeopleIcon sx={{ fontSize: 20, color: '#3b82f6' }} />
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
            <Typography sx={{ fontSize: '0.8125rem', color: isDark ? '#94a3b8' : '#64748b', mb: 0.5, fontWeight: 500 }}>Registered Users</Typography>
            <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, color: isDark ? '#ffffff' : '#0f172a', mb: 0.5 }}>{userStats.total.toLocaleString()}</Typography>
            <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#94a3b8' }}>11,960 seen in 2026</Typography>
          </Card>

          {/* New This Month */}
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
                <PersonAddIcon sx={{ fontSize: 20, color: '#06b6d4' }} />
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
            <Typography sx={{ fontSize: '0.8125rem', color: isDark ? '#94a3b8' : '#64748b', mb: 0.5, fontWeight: 500 }}>New This Month</Typography>
            <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, color: isDark ? '#ffffff' : '#0f172a', mb: 1 }}>{userStats.newThisMonth}</Typography>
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

          {/* Verified Users */}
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
                <VerifiedIcon sx={{ fontSize: 20, color: '#f97316' }} />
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
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#f97316' }}>Verified</Typography>
              </Box>
            </Box>
            <Typography sx={{ fontSize: '0.8125rem', color: isDark ? '#94a3b8' : '#64748b', mb: 0.5, fontWeight: 500 }}>Verified Users</Typography>
            <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, color: isDark ? '#ffffff' : '#0f172a', mb: 1 }}>{userStats.verified.toLocaleString()}</Typography>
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
                  width: `${userStats.verifiedPercent}%`,
                  bgcolor: '#f97316',
                  borderRadius: 3
                }} />
              </Box>
            </Box>
            <Typography sx={{ fontSize: '0.75rem', color: isDark ? '#64748b' : '#94a3b8' }}>{userStats.verifiedPercent}% reviewed in the last 90 days</Typography>
          </Card>

          {/* Active Roles */}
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
                <AdminPanelSettingsIcon sx={{ fontSize: 20, color: '#10b981' }} />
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
            <Typography sx={{ fontSize: '0.8125rem', color: isDark ? '#94a3b8' : '#64748b', mb: 0.5, fontWeight: 500 }}>Active Roles</Typography>
            <Typography sx={{ fontSize: '1.75rem', fontWeight: 700, color: isDark ? '#ffffff' : '#0f172a', mb: 0.5 }}>{userStats.activeRoles}</Typography>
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

        {/* Table */}
        <Card sx={{
          borderRadius: 2,
          border: '1px solid',
          borderColor: isDark ? '#334155' : '#e2e8f0',
          bgcolor: isDark ? '#1e293b' : '#fff',
          overflow: 'hidden'
        }}>
          <Box sx={{ p: 3, pb: 0 }}>
            {/* Toolbar - Search + Filter + Export + Create */}
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5, mb: 3, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                placeholder="Search users..."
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
                  onClick={() => { setEditUser(null); setOpenUpsert(true); }}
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
                  Create User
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
                p: 1.5,
                bgcolor: isDark ? '#0f172a' : '#f8fafc',
                borderRadius: 2,
                border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`
              }}>
                {ROLES.map((role) => (
                  <Button
                    key={role}
                    size="small"
                    onClick={() => { setSelectedRole(role); setPage(0); }}
                    sx={{
                      textTransform: 'none',
                      fontWeight: selectedRole === role ? 700 : 500,
                      fontSize: '0.8125rem',
                      px: 2.5,
                      py: 0.8,
                      borderRadius: 1.5,
                      bgcolor: selectedRole === role ? '#3b82f6' : 'transparent',
                      color: selectedRole === role ? '#fff' : isDark ? '#cbd5e1' : '#475569',
                      boxShadow: selectedRole === role ? '0 4px 12px -2px rgba(59, 130, 246, 0.3)' : 'none',
                      '&:hover': {
                        bgcolor: selectedRole === role ? '#2563eb' : isDark ? 'rgba(59,130,246,0.12)' : 'rgba(59, 130, 246, 0.08)',
                        color: selectedRole === role ? '#fff' : '#3b82f6',
                        transform: 'translateY(-1px)',
                        boxShadow: selectedRole === role ? '0 6px 16px -2px rgba(59, 130, 246, 0.4)' : '0 2px 8px -2px rgba(0, 0, 0, 0.08)'
                      },
                      transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}
                  >
                    {role}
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
                      onChange={handleSelectAll}
                      size="small"
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                    Username
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                    Role
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                    Email
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                    Email Confirmed
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, fontSize: '0.875rem', color: isDark ? '#e2e8f0' : '#374151', borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell padding="checkbox" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}><Checkbox disabled size="small" /></TableCell>
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ width: 32, height: 32, bgcolor: isDark ? '#334155' : '#e2e8f0' }} />
                            <Typography sx={{ fontSize: '0.875rem', color: isDark ? '#64748b' : '#94a3b8' }}>—</Typography>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}><Chip size="small" sx={{ bgcolor: isDark ? '#334155' : '#e2e8f0', width: 80 }} /></TableCell>
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`, color: isDark ? '#64748b' : '#94a3b8' }}>—</TableCell>
                        <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}><Chip size="small" sx={{ bgcolor: isDark ? '#334155' : '#e2e8f0', width: 80 }} /></TableCell>
                        <TableCell align="right" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                          <IconButton size="small" disabled sx={{ color: isDark ? '#475569' : '#94a3b8' }}><MoreVertIcon fontSize="small" /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  : paginatedUsers.map((user) => {
                      const roleStyle = ROLE_STYLES[user.role] || ROLE_STYLES.User;
                      return (
                        <TableRow key={user.id} hover sx={{ '&:hover': { bgcolor: isDark ? '#0f172a' : '#fafafa' } }}>
                          <TableCell padding="checkbox" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                            <Checkbox
                              checked={selectedUsers.includes(user.id)}
                              onChange={() => handleSelectUser(user.id)}
                              size="small"
                            />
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
                                {user.username?.charAt(0) || '?'}
                              </Avatar>
                              <Typography sx={{ fontWeight: 500, fontSize: '0.875rem', color: isDark ? '#e2e8f0' : '#1e293b' }}>
                                {user.username || '—'}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                            <Chip
                              label={user.role || 'User'}
                              size="small"
                              sx={{
                                fontWeight: 600,
                                fontSize: '0.75rem',
                                bgcolor: roleStyle.bg,
                                color: roleStyle.color,
                                border: `1px solid ${roleStyle.border}`,
                                height: 26,
                                borderRadius: 1.5
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`, fontSize: '0.875rem', color: isDark ? '#cbd5e1' : '#475569' }}>
                            {user.email || '—'}
                          </TableCell>
                          <TableCell sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`, fontSize: '0.875rem' }}>
                            <Chip
                              label={user.emailConfirmed ? 'Verified' : 'Not verified'}
                              size="small"
                              sx={{
                                fontWeight: 600,
                                fontSize: '0.75rem',
                                height: 26,
                                borderRadius: 1.5,
                                bgcolor: user.emailConfirmed ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                                color: user.emailConfirmed ? '#10b981' : '#ef4444',
                                border: `1px solid ${user.emailConfirmed ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`
                              }}
                            />
                          </TableCell>
                          <TableCell align="right" sx={{ borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
                            <IconButton size="small" onClick={(e) => handleOpenAction(e, user)} sx={{ color: isDark ? '#94a3b8' : '#64748b' }}>
                              <MoreVertIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      );
                    })}
              </TableBody>
            </Table>
          </TableContainer>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', px: 2, py: 1 }}>
            <TablePagination
              component="div"
              count={filteredUsers.length}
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
      </Box>

      {/* Action Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleCloseAction}>
        <MenuItem
          onClick={() => {
            handleCloseAction();
            setEditUser(menuUser);
            setOpenUpsert(true);
          }}
        >
          <ListItemIcon><EditIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleCloseAction();
            setUserToReset(menuUser);
            setOpenReset(true);
          }}
        >
          <ListItemIcon><KeyIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Reset Password</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleCloseAction();
            setUserToDelete(menuUser);
            setOpenDelete(true);
          }}
        >
          <ListItemIcon sx={{ color: '#ef4444' }}><DeleteIcon fontSize="small" /></ListItemIcon>
          <ListItemText sx={{ color: '#ef4444' }}>Delete</ListItemText>
        </MenuItem>
      </Menu>

      {/* Delete Dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete user?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Are you sure you want to delete {userToDelete?.name}?
          </Typography>
          <Typography variant="caption" sx={{ color: '#ef4444', fontWeight: 600 }}>
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenDelete(false)} variant="outlined">Cancel</Button>
          <Button onClick={() => handleDeleteUser(userToDelete?.id)} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={openReset} onClose={() => setOpenReset(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Reset password?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            Reset password for {userToReset?.name}?
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#3b82f6' }}>
            New password: Abbsium.2020
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenReset(false)} variant="outlined">Cancel</Button>
          <Button onClick={() => handleResetPassword(userToReset?.id)} variant="contained">Reset</Button>
        </DialogActions>
      </Dialog>

      {/* Create/Edit User */}
      <UsersUpsertPaper
        open={openUpsert}
        mode={editUser ? 'edit' : 'create'}
        initialData={editUser}
        onClose={() => { setOpenUpsert(false); setEditUser(null); }}
        onSubmit={async (data) => {
          try {
            await api.post('/User/Upsert', { ...data, id: editUser?.id });
            notify.success(editUser ? 'User updated' : 'User created', 'Success');
            fetchUsers();
            setOpenUpsert(false);
            setEditUser(null);
          } catch (err) {
            notify.error('Failed to save user', 'Error');
          }
        }}
        onSuccess={fetchUsers}
      />
    </>
  );
}

export default UsersList;
