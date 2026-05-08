import React, { useState } from 'react';
import ComplaintForm from './complaintForm.js';
import Dashboard from './Dashboard.js';

export default function App() {
  const [active, setActive] = useState('portal');

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f1f5f9', fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      {/* Sidebar */}
      <nav style={nav.sidebar}>
        <div style={{ marginBottom: 40 }}>
          <div style={nav.logo}>🏛️ Gov<span style={{ color: '#38bdf8' }}>AI</span></div>
          <div style={{ fontSize: 11, color: '#475569', marginTop: 4, paddingLeft: 2 }}>Grievance Management System</div>
        </div>

        <div style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 10, color: '#334155', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 10, paddingLeft: 12 }}>Navigation</div>
          {[
            { key: 'portal', icon: '📝', label: 'Citizen Portal', desc: 'Submit complaints' },
            { key: 'admin', icon: '📊', label: 'Admin Panel', desc: 'Manage grievances' },
          ].map(item => (
            <div
              key={item.key}
              onClick={() => setActive(item.key)}
              style={active === item.key ? nav.activeItem : nav.item}
            >
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{item.label}</div>
                <div style={{ fontSize: 11, opacity: 0.6, marginTop: 2 }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 'auto', paddingTop: 20, borderTop: '1px solid #1e293b', fontSize: 11, color: '#475569', lineHeight: 1.6 }}>
          <div style={{ fontWeight: 600, color: '#94a3b8', marginBottom: 4 }}>AI-Powered by Claude</div>
          <div>Auto-routing • Smart analysis</div>
          <div>Complaint improvement</div>
        </div>
      </nav>

      {/* Main content */}
      <main style={{ flex: 1, padding: '40px 48px', overflowY: 'auto' }}>
        <div style={{ maxWidth: 1100 }}>
          {active === 'portal' ? <ComplaintForm /> : <Dashboard />}
        </div>
      </main>
    </div>
  );
}

const nav = {
  sidebar: {
    width: 260,
    minWidth: 260,
    background: '#0f172a',
    color: 'white',
    padding: '32px 16px',
    display: 'flex',
    flexDirection: 'column',
  },
  logo: {
    fontSize: 22,
    fontWeight: 800,
    color: 'white',
    paddingLeft: 12,
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 12px',
    borderRadius: 10,
    cursor: 'pointer',
    color: '#94a3b8',
    transition: 'all .2s',
    marginBottom: 4,
  },
  activeItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 12px',
    borderRadius: 10,
    cursor: 'pointer',
    background: '#1e293b',
    color: '#38bdf8',
    marginBottom: 4,
  },
};
