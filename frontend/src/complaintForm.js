import React, { useState, useRef } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api/complaints';
const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages';

const deptColors = {
  'Water Supply':         { bg: '#e0f2fe', text: '#0369a1', dot: '#0284c7' },
  'Electricity':          { bg: '#fef9c3', text: '#854d0e', dot: '#ca8a04' },
  'Road & Transport':     { bg: '#f3e8ff', text: '#7e22ce', dot: '#9333ea' },
  'Sanitation':           { bg: '#dcfce7', text: '#166534', dot: '#16a34a' },
  'Environment':          { bg: '#d1fae5', text: '#065f46', dot: '#059669' },
  'Education':            { bg: '#fce7f3', text: '#9d174d', dot: '#ec4899' },
  'Health':               { bg: '#fee2e2', text: '#991b1b', dot: '#ef4444' },
  'General Administration':{ bg: '#f1f5f9', text: '#475569', dot: '#64748b' },
};

export default function ComplaintForm() {
  const [step, setStep] = useState(1); // 1: form, 2: success
  const [formData, setFormData] = useState({ fullName: '', email: '', complaint: '' });
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [result, setResult] = useState(null);
  const [charCount, setCharCount] = useState(0);
  const debounceRef = useRef(null);

  // AI: auto-suggest department & improve text as user types
  const handleComplaintChange = (val) => {
    setFormData(f => ({ ...f, complaint: val }));
    setCharCount(val.length);
    setAiSuggestion(null);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (val.trim().length < 20) return;

    debounceRef.current = setTimeout(() => getAISuggestion(val), 900);
  };

  const getAISuggestion = async (text) => {
    setAiLoading(true);
    try {
      const res = await fetch(ANTHROPIC_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `You are an assistant for a government grievance portal. Given the complaint text below, return a JSON object with:
1. "department": one of ["Water Supply","Electricity","Road & Transport","Sanitation","Environment","Education","Health","General Administration"]
2. "improved": a cleaner, more formal version of the complaint (max 2 sentences)
3. "priority": "Low" | "Medium" | "High" based on urgency
4. "tip": one short actionable tip for the citizen (max 10 words)

Return ONLY valid JSON, no markdown.

Complaint: "${text}"`
          }]
        })
      });
      const data = await res.json();
      const raw = data.content?.[0]?.text || '{}';
      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
      setAiSuggestion(parsed);
    } catch {
      // silent fail
    } finally {
      setAiLoading(false);
    }
  };

  const applyImprovedText = () => {
    if (aiSuggestion?.improved) {
      setFormData(f => ({ ...f, complaint: aiSuggestion.improved }));
      setCharCount(aiSuggestion.improved.length);
    }
  };

  const submitComplaint = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(API, {
        fullName: formData.fullName,
        email: formData.email,
        text: formData.complaint,
      });
      setResult({
        id: 'GOV-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
        dept: response.data.category || aiSuggestion?.department || 'General Administration',
      });
      setStep(2);
    } catch {
      alert('System offline. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(1);
    setFormData({ fullName: '', email: '', complaint: '' });
    setAiSuggestion(null);
    setResult(null);
    setCharCount(0);
  };

  const deptStyle = aiSuggestion?.department ? (deptColors[aiSuggestion.department] || deptColors['General Administration']) : null;
  const priorityColor = { Low: '#16a34a', Medium: '#d97706', High: '#dc2626' };

  if (step === 2 && result) {
    const ds = deptColors[result.dept] || deptColors['General Administration'];
    return (
      <div style={s.card}>
        <div style={{ textAlign: 'center', padding: '20px 0 10px' }}>
          <div style={{ fontSize: 56, marginBottom: 12 }}>✅</div>
          <h2 style={{ ...s.title, fontSize: 22 }}>Complaint Registered</h2>
          <p style={s.muted}>Your grievance has been submitted and routed by AI.</p>
        </div>
        <div style={{ background: ds.bg, borderRadius: 14, padding: '18px 22px', margin: '20px 0', border: `1px solid ${ds.dot}22` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 12, color: ds.text, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Routed to</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: ds.text, marginTop: 4 }}>{result.dept}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 12, color: ds.text, opacity: 0.7 }}>Tracking ID</div>
              <div style={{ fontFamily: 'monospace', fontWeight: 700, color: ds.text, fontSize: 15 }}>{result.id}</div>
            </div>
          </div>
        </div>
        <p style={{ ...s.muted, fontSize: 13, textAlign: 'center' }}>You'll receive updates at <strong>{formData.email}</strong></p>
        <button onClick={reset} style={{ ...s.btn, marginTop: 10 }}>Submit Another</button>
      </div>
    );
  }

  return (
    <div style={s.card}>
      <div style={{ marginBottom: 28 }}>
        <h2 style={s.title}>Submit a Grievance</h2>
        <p style={s.muted}>Our AI will analyze and route your complaint to the right department instantly.</p>
      </div>

      <form onSubmit={submitComplaint}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
          <div style={s.field}>
            <label style={s.label}>Full Name</label>
            <input
              type="text" placeholder="e.g. Priya Sharma" required
              value={formData.fullName}
              onChange={e => setFormData(f => ({ ...f, fullName: e.target.value }))}
              style={s.input}
            />
          </div>
          <div style={s.field}>
            <label style={s.label}>Email Address</label>
            <input
              type="email" placeholder="you@example.com" required
              value={formData.email}
              onChange={e => setFormData(f => ({ ...f, email: e.target.value }))}
              style={s.input}
            />
          </div>
        </div>

        <div style={s.field}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <label style={s.label}>Describe the Issue</label>
            <span style={{ fontSize: 12, color: charCount > 20 ? '#10b981' : '#94a3b8' }}>
              {charCount > 20 ? '🤖 AI analyzing...' : `${charCount}/20 chars to trigger AI`}
            </span>
          </div>
          <textarea
            placeholder="Describe the problem clearly (e.g. 'There is a broken water pipe on MG Road causing flooding since 3 days')"
            required
            value={formData.complaint}
            onChange={e => handleComplaintChange(e.target.value)}
            style={s.textarea}
          />
        </div>

        {/* AI Suggestion Panel */}
        {(aiLoading || aiSuggestion) && (
          <div style={s.aiPanel}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 16 }}>🤖</span>
              <span style={{ fontWeight: 600, fontSize: 14, color: '#1e40af' }}>AI Analysis</span>
              {aiLoading && <span style={{ fontSize: 12, color: '#6b7280', marginLeft: 'auto' }}>Analyzing…</span>}
            </div>

            {aiLoading && (
              <div style={{ display: 'flex', gap: 8 }}>
                {[1,2,3].map(i => <div key={i} style={{ height: 32, flex: 1, background: '#dbeafe', borderRadius: 8, animation: 'pulse 1.5s infinite' }} />)}
              </div>
            )}

            {!aiLoading && aiSuggestion && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {aiSuggestion.department && (
                    <div style={{ ...s.chip, background: deptStyle.bg, color: deptStyle.text }}>
                      🏛️ {aiSuggestion.department}
                    </div>
                  )}
                  {aiSuggestion.priority && (
                    <div style={{ ...s.chip, background: `${priorityColor[aiSuggestion.priority]}18`, color: priorityColor[aiSuggestion.priority] }}>
                      {aiSuggestion.priority === 'High' ? '🔴' : aiSuggestion.priority === 'Medium' ? '🟡' : '🟢'} {aiSuggestion.priority} Priority
                    </div>
                  )}
                </div>

                {aiSuggestion.tip && (
                  <div style={{ fontSize: 13, color: '#1d4ed8', background: '#eff6ff', borderRadius: 8, padding: '8px 12px', borderLeft: '3px solid #3b82f6' }}>
                    💡 <strong>Tip:</strong> {aiSuggestion.tip}
                  </div>
                )}

                {aiSuggestion.improved && aiSuggestion.improved !== formData.complaint && (
                  <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '10px 14px' }}>
                    <div style={{ fontSize: 12, color: '#166534', fontWeight: 600, marginBottom: 6 }}>✨ AI-Improved Version:</div>
                    <p style={{ fontSize: 13, color: '#15803d', margin: '0 0 8px' }}>{aiSuggestion.improved}</p>
                    <button type="button" onClick={applyImprovedText} style={{ fontSize: 12, color: '#166534', background: '#dcfce7', border: '1px solid #86efac', borderRadius: 6, padding: '4px 10px', cursor: 'pointer' }}>
                      Use this version
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <button type="submit" style={{ ...s.btn, opacity: loading ? 0.75 : 1 }} disabled={loading}>
          {loading ? '⏳ Submitting…' : '📤 Register Complaint'}
        </button>
      </form>

      <style>{`@keyframes pulse { 0%,100%{opacity:.5} 50%{opacity:1} }`}</style>
    </div>
  );
}

const s = {
  card: { background: 'white', padding: '36px 40px', borderRadius: 24, boxShadow: '0 4px 24px rgba(0,0,0,0.07)', maxWidth: 680 },
  title: { fontSize: 26, fontWeight: 700, color: '#0f172a', margin: '0 0 6px' },
  muted: { color: '#64748b', margin: 0, lineHeight: 1.6 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 },
  field: { display: 'flex', flexDirection: 'column' },
  input: { padding: '11px 14px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 14, outline: 'none', transition: 'border .2s', background: '#f8fafc' },
  textarea: { width: '100%', height: 110, padding: '12px 14px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 14, resize: 'vertical', boxSizing: 'border-box', background: '#f8fafc', lineHeight: 1.6 },
  btn: { width: '100%', padding: '14px', borderRadius: 12, background: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: 'white', border: 'none', fontWeight: 700, fontSize: 15, cursor: 'pointer', marginTop: 16 },
  aiPanel: { background: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: 14, padding: '16px 18px', marginBottom: 4, marginTop: 6 },
  chip: { fontSize: 13, fontWeight: 600, padding: '5px 12px', borderRadius: 20 },
};
