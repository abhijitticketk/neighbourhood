import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, TextField, Select, MenuItem, FormControl, InputLabel,
  Table, TableHead, TableBody, TableRow, TableCell, TableContainer,
  Paper, Chip, IconButton, Tooltip, Button, Alert, Skeleton,
  Dialog, DialogTitle, DialogContent, DialogActions, Stack,
} from '@mui/material';
import { Search as SearchIcon, Block as BlockIcon, CheckCircle as CheckCircleIcon, Edit as EditIcon } from '@mui/icons-material';
import { adminApi } from '../../api/adminApi';

const ROLES = ['all', 'user', 'moderator', 'admin'];
const ACTIVE_OPTS = ['all', 'true', 'false'];

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [q, setQ] = useState('');
  const [role, setRole] = useState('all');
  const [isActive, setIsActive] = useState('all');

  const [editUser, setEditUser] = useState(null);
  const [editRole, setEditRole] = useState('');
  const [saving, setSaving] = useState(false);

  const limit = 20;

  const fetchUsers = useCallback(async (resetPage = false) => {
    setLoading(true);
    setError('');
    const p = resetPage ? 1 : page;
    if (resetPage) setPage(1);
    try {
      const res = await adminApi.getUsers({ q: q || undefined, role, isActive, page: p, limit });
      setUsers(res.data.data.items);
      setTotal(res.data.data.total);
    } catch {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [q, role, isActive, page]);

  useEffect(() => { fetchUsers(); }, [page]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(true);
  };

  const toggleActive = async (user) => {
    try {
      await adminApi.updateUser(user.id, { isActive: !user.isActive });
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, isActive: !u.isActive } : u))
      );
    } catch {
      setError('Failed to update user');
    }
  };

  const handleRoleSave = async () => {
    setSaving(true);
    try {
      await adminApi.updateUser(editUser.id, { role: editRole });
      setUsers((prev) =>
        prev.map((u) => (u.id === editUser.id ? { ...u, role: editRole } : u))
      );
      setEditUser(null);
    } catch {
      setError('Failed to update role');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        Users
        <Typography component="span" variant="body2" color="text.secondary" ml={1}>
          ({total} total)
        </Typography>
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {/* Filters */}
      <Box component="form" onSubmit={handleSearch} sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="Search name or phone"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          sx={{ minWidth: 220 }}
        />
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <InputLabel>Role</InputLabel>
          <Select value={role} label="Role" onChange={(e) => setRole(e.target.value)}>
            {ROLES.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 130 }}>
          <InputLabel>Status</InputLabel>
          <Select value={isActive} label="Status" onChange={(e) => setIsActive(e.target.value)}>
            <MenuItem value="all">All</MenuItem>
            <MenuItem value="true">Active</MenuItem>
            <MenuItem value="false">Deactivated</MenuItem>
          </Select>
        </FormControl>
        <Button type="submit" variant="contained" startIcon={<SearchIcon />}>Search</Button>
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell>ID</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Neighborhoods</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Joined</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 8 }).map((_, j) => (
                    <TableCell key={j}><Skeleton /></TableCell>
                  ))}
                </TableRow>
              ))
              : users.map((u) => (
                <TableRow key={u.id} hover>
                  <TableCell>{u.id}</TableCell>
                  <TableCell>{u.phone}</TableCell>
                  <TableCell>{u.name || '—'}</TableCell>
                  <TableCell>
                    <Chip
                      label={u.role}
                      size="small"
                      color={u.role === 'admin' ? 'error' : u.role === 'moderator' ? 'warning' : 'default'}
                    />
                  </TableCell>
                  <TableCell align="center">{u.neighborhoodCount}</TableCell>
                  <TableCell>
                    <Chip
                      label={u.isActive ? 'Active' : 'Deactivated'}
                      size="small"
                      color={u.isActive ? 'success' : 'default'}
                    />
                  </TableCell>
                  <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell align="center">
                    <Stack direction="row" spacing={0.5} justifyContent="center">
                      <Tooltip title={u.isActive ? 'Deactivate' : 'Activate'}>
                        <IconButton size="small" onClick={() => toggleActive(u)} color={u.isActive ? 'error' : 'success'}>
                          {u.isActive ? <BlockIcon fontSize="small" /> : <CheckCircleIcon fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Change role">
                        <IconButton size="small" onClick={() => { setEditUser(u); setEditRole(u.role); }}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
        <Button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
        <Typography variant="body2" alignSelf="center">
          Page {page} of {Math.ceil(total / limit) || 1}
        </Typography>
        <Button disabled={page * limit >= total} onClick={() => setPage((p) => p + 1)}>Next</Button>
      </Box>

      {/* Role edit dialog */}
      <Dialog open={!!editUser} onClose={() => setEditUser(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Change Role — {editUser?.name || editUser?.phone}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <FormControl fullWidth size="small">
            <InputLabel>Role</InputLabel>
            <Select value={editRole} label="Role" onChange={(e) => setEditRole(e.target.value)}>
              <MenuItem value="user">user</MenuItem>
              <MenuItem value="moderator">moderator</MenuItem>
              <MenuItem value="admin">admin</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditUser(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleRoleSave} disabled={saving || editRole === editUser?.role}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
