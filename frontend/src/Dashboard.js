import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api/complaints';
const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages';

const deptColors = {
  'Water Supply':          '#0284c7',
  'Electricity':           '#ca8a04',
  'Road & Transport':      '#9333ea',
  'Sanitation':            '#16a34a',
  'Environment':           '#059669',
  'Education':             '#ec4899',
  'Health':                '#ef4444',
  'General Administration':'#64748b',
};

const statusStyle = {
  Pending:  { bg: '#fef9c3', color: '#854d0e' },
  Resolved: { bg: '#dcfce7', color: '#166534' },
};

export default function Dashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [aiSummary, setAiSummary] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [search, setSearch] = useState('');

  const getData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(API);
      setComplaints(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { getData(); }, [getData]);

  const solve = async (id) => {
    try {
      await axios.patch(`${API}/${id}`, { status: 'Resolved' });
      setComplaints(prev => prev.map(c => c._id === id ? { ...c, status: 'Resolved' } : c));
    } catch (e) { console.error(e); }
  };

  // AI: generate insights summary from complaints
  const getAIInsights = async () => {
    if (!complaints.length) return;
    setAiLoading(true);
    setAiSummary('');
    try {
      const sample = complaints.slice(0, 20).map(c => `[${c.category}] ${c.text} (${c.status})`).join('\n');
      const res = await fetch(ANTHROPIC_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `You are an AI analyst for a government grievance management system. Analyze these complaints and provide a concise 3-point executive summary highlighting: (1) the most critical issue, (2) a pattern you notice, (3) one actionable recommendation. Be direct, under 80 words total.

Complaints:
${sample}`
          }]
        })
      });
      const data = await res.json();
      setAiSummary(data.content?.[0]?.text || 'Unable to generate summary.');
    } catch {
      setAiSummary('AI analysis unavailable at the moment.');
    } finally {
      setAiLoading(false);
    }
  };

  const depts = ['All', ...Object.keys(deptColors)];
  const filtered = complaints
    .filter(c => filter === 'All' || c.category === filter)
    .filter(c => !search || c.text?.toLowerCase().includes(search.toLowerCase()) || c.clientName?.toLowerCase().includes(search.toLowerCase()));

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'Pending').length,
    resolved: complaints.filter(c => c.status === 'Resolved').length,
    today: complaints.filter(c => new Date(c.createdAt).toDateString() === new Date().toDateString()).length,
  };

  return (
    <div style={{ maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: '#0f172a' }}>Admin Insights</h1>
          <p style={{ color: '#64748b', margin: '4px 0 0' }}>Real-time grievance management dashboard</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={getAIInsights} style={s.outlineBtn} disabled={aiLoading}>
            {aiLoading ? '🤖 Analyzing…' : '🤖 AI Summary'}
          </button>
          <button onClick={getData} style={s.outlineBtn}>🔄 Refresh</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Total', value: stats.total, color: '#2563eb', bg: '#eff6ff' },
          { label: 'Pending', value: stats.pending, color: '#d97706', bg: '#fef9c3' },
          { label: 'Resolved', value: stats.resolved, color: '#16a34a', bg: '#dcfce7' },
          { label: "Today's", value: stats.today, color: '#7c3aed', bg: '#f3e8ff' },
        ].map(stat => (
          <div key={stat.label} style={{ background: stat.bg, borderRadius: 14, padding: '16px 20px' }}>
            <div style={{ fontSize: 12, color: stat.color, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8, opacity: 0.75 }}>{stat.label}</div>
            <div style={{ fontSize: 30, fontWeight: 800, color: stat.color, lineHeight: 1.2, marginTop: 4 }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* AI Summary */}
      {(aiSummary || aiLoading) && (
        <div style={{ background: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: 14, padding: '16px 20px', marginBottom: 22 }}>
          <div style={{ fontWeight: 700, color: '#1e40af', marginBottom: 8, fontSize: 14 }}>🤖 AI Executive Summary</div>
          {aiLoading
            ? <div style={{ color: '#3b82f6', fontSize: 14 }}>Generating insights…</div>
            : <p style={{ margin: 0, color: '#1e40af', fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{aiSummary}</p>
          }
        </div>
      )}

      {/* Filters + Search */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text" placeholder="🔍 Search complaints…"
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ ...s.input, maxWidth: 240 }}
        />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {depts.map(d => (
            <button key={d} onClick={() => setFilter(d)} style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: '1.5px solid',
              background: filter === d ? (deptColors[d] || '#2563eb') : 'white',
              color: filter === d ? 'white' : '#475569',
              borderColor: filter === d ? (deptColors[d] || '#2563eb') : '#e2e8f0',
              transition: 'all .15s',
            }}>{d}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: 'white', borderRadius: 18, overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>Loading complaints…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>No complaints found.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                {['Citizen', 'Department', 'Complaint', 'Status', 'Date', 'Action'].map(h => (
                  <th key={h} style={{ padding: '14px 18px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.6 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => {
                const dColor = deptColors[c.category] || '#64748b';
                const st = statusStyle[c.status] || statusStyle.Pending;
                return (
                  <tr key={c._id} style={{ borderBottom: '1px solid #f8fafc', background: i % 2 === 0 ? 'white' : '#fafafa', transition: 'background .15s' }}>
                    <td style={s.td}>
                      <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 13 }}>{c.clientName || 'Anonymous'}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{c.email || ''}</div>
                    </td>
                    <td style={s.td}>
                      <span style={{ background: `${dColor}18`, color: dColor, border: `1px solid ${dColor}30`, padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                        {c.category || 'General'}
                      </span>
                    </td>
                    <td style={{ ...s.td, maxWidth: 260 }}>
                      <div style={{ fontSize: 13, color: '#334155', lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                        {c.text}
                      </div>
                    </td>
                    <td style={s.td}>
                      <span style={{ background: st.bg, color: st.color, padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                        {c.status}
                      </span>
                    </td>
                    <td style={{ ...s.td, whiteSpace: 'nowrap', fontSize: 12, color: '#94a3b8' }}>
                      {c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </td>
                    <td style={s.td}>
                      {c.status === 'Resolved'
                        ? <span style={{ color: '#10b981', fontWeight: 700, fontSize: 13 }}>✔ Fixed</span>
                        : <button onClick={() => solve(c._id)} style={s.resolveBtn}>Resolve</button>
                      }
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const s = {
  td: { padding: '14px 18px', verticalAlign: 'top' },
  outlineBtn: { padding: '9px 16px', borderRadius: 10, border: '1.5px solid #e2e8f0', background: 'white', cursor: 'pointer', fontWeight: 600, fontSize: 13, color: '#374151', whiteSpace: 'nowrap' },
  resolveBtn: { padding: '7px 14px', borderRadius: 8, background: '#1e293b', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 12 },
  input: { padding: '9px 14px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 13, outline: 'none', background: '#f8fafc', width: '100%' },
};
