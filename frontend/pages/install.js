import { useState } from 'react';
import axios from 'axios';

export default function Onboarding() {
  const [shop, setShop] = useState('');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleDevToken = async (e) => {
    e.preventDefault();
    if (!shop || !token) {
      alert('Please enter shop domain and access token');
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/auth/dev-token`, {
        shop,
        access_token: token
      });
      localStorage.setItem('jwt', res.data.jwt);
      localStorage.setItem('tenantId', res.data.tenantId);
      window.location.href = `/dashboard?jwt=${res.data.jwt}&tenantId=${res.data.tenantId}`;
    } catch (err) {
      setMessage('Error: ' + (err.response?.data?.error || err.message));
    }
    setLoading(false);
  };

  const handleOAuthInstall = () => {
    if (!shop) {
      alert('Please enter shop domain');
      return;
    }
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    window.location.href = `${apiUrl}/auth/shopify/install?shop=${shop}`;
  };

  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Install Shopify App</h1>
      <form onSubmit={handleDevToken} style={{ marginTop: '30px' }}>
        <div style={{ marginBottom: '15px' }}>
          <label>Shop Domain (e.g., mystore.myshopify.com):</label>
          <input
            type="text"
            value={shop}
            onChange={(e) => setShop(e.target.value)}
            placeholder="mystore.myshopify.com"
            style={{ width: '100%', padding: '10px', marginTop: '5px' }}
          />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <label>Access Token (for dev/demo):</label>
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="shpat_..."
            style={{ width: '100%', padding: '10px', marginTop: '5px' }}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px',
            fontSize: '1em',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          {loading ? 'Installing...' : 'Install with Dev Token'}
        </button>
      </form>
      <div style={{ marginTop: '30px', padding: '15px', backgroundColor: '#f0f0f0', borderRadius: '4px' }}>
        <p style={{ marginTop: 0 }}>Or use OAuth:</p>
        <button
          onClick={handleOAuthInstall}
          style={{
            width: '100%',
            padding: '10px',
            fontSize: '1em',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Install with OAuth
        </button>
      </div>
      {message && <p style={{ color: 'red', marginTop: '15px' }}>{message}</p>}
    </div>
  );
}
