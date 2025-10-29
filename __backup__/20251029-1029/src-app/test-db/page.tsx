'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function TestDBPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function handleCreateProject() {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user?.id) {
        setResult({ error: 'Not logged in' });
        return;
      }

      const res = await fetch('/api/projects/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          name: 'FY2025 Test Report',
          fiscalYear: 2025,
          frameworkCode: 'ISSB-S1',
        }),
      });

      const data = await res.json();
      setResult(data);
    } catch (error: any) {
      setResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 32, fontWeight: 'bold', marginBottom: 8 }}>
          AFAQ v2 — Architecture OK ✓
        </h1>
        <p style={{ color: '#666' }}>Database Connectivity Test</p>
      </div>

      <div style={{ background: '#f5f5f5', padding: 16, borderRadius: 8, marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 12 }}>Test Instructions</h2>
        <ol style={{ marginLeft: 20, lineHeight: 1.6 }}>
          <li>Ensure you're logged in (redirects to /login if not)</li>
          <li>Click the button below to create a test project</li>
          <li>Verify the response shows <code>ok: true</code> with project data</li>
        </ol>
      </div>

      <button
        onClick={handleCreateProject}
        disabled={loading}
        style={{
          padding: '12px 24px',
          background: loading ? '#ccc' : '#2563eb',
          color: 'white',
          border: 'none',
          borderRadius: 6,
          cursor: loading ? 'not-allowed' : 'pointer',
          fontSize: 16,
          fontWeight: 'bold',
        }}
      >
        {loading ? 'Creating...' : 'Create Test Project'}
      </button>

      {result && (
        <div style={{ marginTop: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 8 }}>
            Result:
          </h3>
          <pre
            style={{
              background: result.error ? '#fee' : '#efe',
              border: `2px solid ${result.error ? '#c00' : '#0a0'}`,
              padding: 16,
              borderRadius: 6,
              fontSize: 12,
              whiteSpace: 'pre-wrap',
              overflow: 'auto',
            }}
          >
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </main>
  );
}
