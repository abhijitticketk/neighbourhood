import { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Select, MenuItem, FormControl, InputLabel,
  Table, TableHead, TableBody, TableRow, TableCell, TableContainer,
  Paper, Chip, Button, Alert, Skeleton, Stack, Menu,
} from '@mui/material';
import { ExpandMore as ExpandMoreIcon } from '@mui/icons-material';
import { adminApi } from '../../api/adminApi';

const STATUS_COLORS = {
  pending: 'warning',
  reviewed: 'info',
  resolved: 'success',
  dismissed: 'default',
};

const STATUSES = ['all', 'pending', 'reviewed', 'resolved', 'dismissed'];
const TYPES = ['all', 'post', 'comment', 'listing', 'service', 'user'];
const REVIEW_ACTIONS = ['reviewed', 'resolved', 'dismissed'];

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [status, setStatus] = useState('all');
  const [type, setType] = useState('all');

  const [menuAnchor, setMenuAnchor] = useState(null);
  const [menuReport, setMenuReport] = useState(null);

  const limit = 20;

  const fetchReports = useCallback(async (resetPage = false) => {
    setLoading(true);
    setError('');
    const p = resetPage ? 1 : page;
    if (resetPage) setPage(1);
    try {
      const res = await adminApi.getReports({ status, type, page: p, limit });
      setReports(res.data.data.items);
      setTotal(res.data.data.total);
    } catch {
      setError('Failed to load reports');
    } finally {
      setLoading(false);
    }
  }, [status, type, page]);

  useEffect(() => { fetchReports(true); }, [status, type]);
  useEffect(() => { if (page > 1) fetchReports(); }, [page]);

  const handleAction = async (newStatus) => {
    setMenuAnchor(null);
    if (!menuReport) return;
    try {
      await adminApi.reviewReport(menuReport.id, newStatus);
      setReports((prev) =>
        prev.map((r) => (r.id === menuReport.id ? { ...r, status: newStatus } : r))
      );
    } catch {
      setError('Failed to update report');
    } finally {
      setMenuReport(null);
    }
  };

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        Reports
        <Typography component="span" variant="body2" color="text.secondary" ml={1}>
          ({total} total)
        </Typography>
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {/* Filters */}
      <Stack direction="row" spacing={2} mb={3}>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Status</InputLabel>
          <Select value={status} label="Status" onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Type</InputLabel>
          <Select value={type} label="Type" onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </Select>
        </FormControl>
      </Stack>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell>ID</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Target ID</TableCell>
              <TableCell>Reason</TableCell>
              <TableCell>Reporter</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Reviewed by</TableCell>
              <TableCell>Submitted</TableCell>
              <TableCell align="center">Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 9 }).map((_, j) => (
                    <TableCell key={j}><Skeleton /></TableCell>
                  ))}
                </TableRow>
              ))
              : reports.map((r) => (
                <TableRow key={r.id} hover>
                  <TableCell>{r.id}</TableCell>
                  <TableCell>
                    <Chip label={r.type} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>{r.target_id}</TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2">{r.reason}</Typography>
                      {r.description && (
                        <Typography variant="caption" color="text.secondary">{r.description}</Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{r.reporter_name || '—'}</Typography>
                    <Typography variant="caption" color="text.secondary">{r.reporter_phone}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={r.status}
                      size="small"
                      color={STATUS_COLORS[r.status] || 'default'}
                    />
                  </TableCell>
                  <TableCell>{r.reviewer_name || '—'}</TableCell>
                  <TableCell>{new Date(r.created_at).toLocaleDateString()}</TableCell>
                  <TableCell align="center">
                    <Button
                      size="small"
                      variant="outlined"
                      endIcon={<ExpandMoreIcon />}
                      disabled={r.status === 'resolved' || r.status === 'dismissed'}
                      onClick={(e) => { setMenuAnchor(e.currentTarget); setMenuReport(r); }}
                    >
                      Review
                    </Button>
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

      {/* Action dropdown menu */}
      <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={() => { setMenuAnchor(null); setMenuReport(null); }}>
        {REVIEW_ACTIONS.map((action) => (
          <MenuItem
            key={action}
            onClick={() => handleAction(action)}
            disabled={menuReport?.status === action}
          >
            Mark as {action}
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
}
