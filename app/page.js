export default function Home() {
  return (
    <main style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Key Validator Service</h1>
      <p>Central authentication service for Asset Reuploader applications.</p>
      
      <div style={{ marginTop: '2rem' }}>
        <h2>API Endpoints</h2>
        <ul>
          <li><strong>POST /api/pins/verify</strong> - Verify a PIN key</li>
          <li><strong>POST /api/pins</strong> - Create a new PIN (authenticated)</li>
        </ul>
      </div>
    </main>
  )
}
