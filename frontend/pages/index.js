export default function Home() {
  return (
    <div style={{ maxWidth: '1000px', margin: '50px auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Shopify Data Insights</h1>
      <p>Securely ingest and visualize your Shopify store data.</p>
      <div style={{ marginTop: '30px' }}>
        <a href="/install" style={{ marginRight: '15px' }}>
          <button style={{ padding: '10px 20px', fontSize: '1em', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Get Started
          </button>
        </a>
        <a href="/dashboard">
          <button style={{ padding: '10px 20px', fontSize: '1em', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            View Dashboard
          </button>
        </a>
      </div>
    </div>
  );
}
