import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Dashboard() {
  const [tenantId, setTenantId] = useState('');
  const [jwt, setJwt] = useState('');
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const jwtParam = params.get('jwt');
    const tenantIdParam = params.get('tenantId');
    if (jwtParam && tenantIdParam) {
      setJwt(jwtParam);
      setTenantId(tenantIdParam);
      localStorage.setItem('jwt', jwtParam);
      localStorage.setItem('tenantId', tenantIdParam);
    } else {
      const storedJwt = localStorage.getItem('jwt');
      const storedTenantId = localStorage.getItem('tenantId');
      setJwt(storedJwt || '');
      setTenantId(storedTenantId || '');
    }
  }, []);

  useEffect(() => {
    if (jwt && tenantId) {
      fetchMetrics();
    }
  }, [jwt, tenantId]);

  const fetchMetrics = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/api/metrics/overview`, {
        params: { tenant_id: tenantId },
        headers: { Authorization: `Bearer ${jwt}` }
      });
      setMetrics(res.data);
    } catch (err) {
      console.error('Failed to fetch metrics', err);
      alert('Failed to fetch metrics. Check browser console.');
    }
    setLoading(false);
  };

  if (!jwt || !tenantId) {
    return <div style={{ padding: '20px' }}>Loading...</div>;
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Shopify Dashboard</h1>
      <button onClick={fetchMetrics} disabled={loading}>
        {loading ? 'Loading...' : 'Refresh'}
      </button>
      {metrics && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginTop: '20px' }}>
          <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
            <h3>Total Customers</h3>
            <p style={{ fontSize: '2em', fontWeight: 'bold' }}>{metrics.total_customers}</p>
          </div>
          <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
            <h3>Total Orders</h3>
            <p style={{ fontSize: '2em', fontWeight: 'bold' }}>{metrics.total_orders}</p>
          </div>
          <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
            <h3>Total Revenue</h3>
            <p style={{ fontSize: '2em', fontWeight: 'bold' }}>${metrics.total_revenue.toFixed(2)}</p>
          </div>
        </div>
      )}
      <p style={{ marginTop: '20px', fontSize: '0.9em', color: '#666' }}>
        Last synced: {metrics?.last_synced_at ? new Date(metrics.last_synced_at).toLocaleString() : 'Never'}
      </p>
    </div>
  );
}
