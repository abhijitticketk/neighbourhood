import { useState, useEffect } from 'react';
import {
  Grid, Card, CardContent, Typography, Box, Skeleton, Alert,
} from '@mui/material';
import { People as PeopleIcon, Article as ArticleIcon, Store as StoreIcon, Handyman as HandymanIcon, Report as ReportIcon } from '@mui/icons-material';
import { adminApi } from '../../api/adminApi';

const StatCard = ({ title, value, sub, subLabel, icon, color = 'primary.main', alert = false }) => (
  <Card sx={{ height: '100%', border: alert ? '1.5px solid' : 'none', borderColor: 'warning.main' }}>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {title}
          </Typography>
          <Typography variant="h4" fontWeight={700}>
            {value ?? <Skeleton width={60} />}
          </Typography>
          {sub !== undefined && (
            <Typography variant="caption" color={alert && sub > 0 ? 'warning.dark' : 'text.secondary'}>
              {sub} {subLabel}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            bgcolor: `${color}20`,
            borderRadius: 2,
            p: 1,
            color,
            display: 'flex',
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi.getStats()
      .then((res) => setStats(res.data.data))
      .catch(() => setError('Failed to load stats'));
  }, []);

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        Dashboard
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Total Users"
            value={stats?.users.total}
            sub={stats?.users.deactivated}
            subLabel="deactivated"
            icon={<PeopleIcon />}
            color="primary.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Posts"
            value={stats?.posts.total}
            sub={stats?.posts.active}
            subLabel="active"
            icon={<ArticleIcon />}
            color="success.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Marketplace Listings"
            value={stats?.marketplace.total}
            sub={stats?.marketplace.active}
            subLabel="active"
            icon={<StoreIcon />}
            color="info.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Services"
            value={stats?.services.total}
            sub={stats?.services.active}
            subLabel="active"
            icon={<HandymanIcon />}
            color="secondary.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Reports"
            value={stats?.reports.total}
            sub={stats?.reports.pending}
            subLabel="pending review"
            icon={<ReportIcon />}
            color="warning.main"
            alert={stats?.reports.pending > 0}
          />
        </Grid>
      </Grid>
    </Box>
  );
}
