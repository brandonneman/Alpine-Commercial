import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/dashboard.css';

const modules = [
  { title: 'Listings', desc: 'Manage active and upcoming property listings', icon: '📍' },
  { title: 'Contacts', desc: 'CRM for tenants, landlords, and prospects', icon: '👤' },
  { title: 'Documents', desc: 'LOIs, leases, and deal documents', icon: '📄' },
  { title: 'Analytics', desc: 'Pipeline metrics and deal tracking', icon: '📊' },
  { title: 'Outreach', desc: 'Automated tenant and landlord outreach', icon: '✉️' },
  { title: 'Market Intel', desc: 'Comps, availability, and corridor data', icon: '🗺️' },
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Email modal state
  const [emailModal, setEmailModal] = useState(null); // { to, toName, subject, body }
  const [emailLoading, setEmailLoading] = useState(null); // buyerId being drafted

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/analyze-listing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDraftEmail = async (match) => {
    setEmailLoading(match.buyerId);
    try {
      const res = await fetch('/api/draft-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysis: result.analysis,
          buyer: match.buyer,
          rationale: match.rationale,
          matchScore: match.matchScore,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to draft email');
      setEmailModal(data);
    } catch (err) {
      alert(err.message);
    } finally {
      setEmailLoading(null);
    }
  };

  const openInGmail = () => {
    if (!emailModal) return;
    const subject = encodeURIComponent(emailModal.subject);
    const body = encodeURIComponent(emailModal.body);
    const to = encodeURIComponent(emailModal.to);
    window.open(`https://mail.google.com/mail/?view=cm&to=${to}&su=${subject}&body=${body}`, '_blank');
  };

  const a = result?.analysis;

  return (
    <div className="dashboard">
      <aside className="dash-sidebar">
        <div className="dash-brand">
          <svg width="28" height="24" viewBox="0 0 72 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M36 4L4 60H68L36 4Z" stroke="#F5F2ED" strokeWidth="1.2" fill="none" strokeLinejoin="round"/>
            <path d="M21 34L36 16L51 34" stroke="#F5F2ED" strokeWidth="1.2" fill="none" strokeLinejoin="round"/>
          </svg>
          <span>Alpine</span>
        </div>
        <nav className="dash-nav">
          {modules.map((m) => (
            <button key={m.title} className="dash-nav-item">
              <span className="dash-nav-icon">{m.icon}</span>
              {m.title}
            </button>
          ))}
        </nav>
        <div className="dash-sidebar-footer">
          <div className="dash-user">{user?.email}</div>
          <button className="dash-logout" onClick={handleLogout}>Sign Out</button>
        </div>
      </aside>
      <main className="dash-main">
        <header className="dash-header">
          <div>
            <h1 className="dash-title">Welcome back</h1>
            <p className="dash-subtitle">Your Alpine Commercial workspace</p>
          </div>
        </header>

        {/* ─── LOOPNET ANALYSIS BAR ─── */}
        <form className="analyze-bar" onSubmit={handleAnalyze}>
          <div className="analyze-bar-inner">
            <input
              type="url"
              className="analyze-input"
              placeholder="Paste a LoopNet listing URL to analyze..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={loading}
            />
            <button type="submit" className="analyze-btn" disabled={loading || !url.trim()}>
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
          {error && <div className="analyze-error">{error}</div>}
        </form>

        {/* ─── LOADING STATE ─── */}
        {loading && (
          <div className="analyze-loading">
            <div className="analyze-loading-spinner" />
            <div className="analyze-loading-text">
              Scraping listing data and running AI analysis...
            </div>
          </div>
        )}

        {/* ─── ANALYSIS RESULTS ─── */}
        {a && (
          <div className="analysis-results">
            <div className="analysis-header">
              <div>
                <div className="analysis-label">Listing Analysis</div>
                <h2 className="analysis-address">{a.address}</h2>
                <div className="analysis-meta">
                  {a.propertyType && <span className="analysis-tag">{a.propertyType}</span>}
                  {a.size && <span className="analysis-tag">{a.size}</span>}
                  {a.price && <span className="analysis-tag">{a.price}</span>}
                  {a.market && <span className="analysis-tag">{a.market}</span>}
                </div>
              </div>
              <a href={result.url} target="_blank" rel="noopener noreferrer" className="analysis-link">
                View on LoopNet ↗
              </a>
            </div>

            <div className="analysis-summary">{a.summary}</div>

            <div className="analysis-grid">
              <div className="analysis-section">
                <div className="analysis-section-label">Strengths</div>
                <ul className="analysis-list analysis-list-green">
                  {a.strengths?.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>

              <div className="analysis-section">
                <div className="analysis-section-label">Risks</div>
                <ul className="analysis-list analysis-list-amber">
                  {a.risks?.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>

              <div className="analysis-section">
                <div className="analysis-section-label">Tenant Fit</div>
                <p className="analysis-body">{a.tenantFit}</p>
              </div>

              <div className="analysis-section">
                <div className="analysis-section-label">Corridor Context</div>
                <p className="analysis-body">{a.corridorContext}</p>
              </div>

              <div className="analysis-section analysis-section-full">
                <div className="analysis-section-label">Deal Notes</div>
                <p className="analysis-body">{a.dealNotes}</p>
              </div>

              <div className="analysis-section analysis-section-full analysis-action">
                <div className="analysis-section-label">Recommended Action</div>
                <p className="analysis-body">{a.brokerAction}</p>
              </div>
            </div>

            <div className="analysis-footer">
              Analyzed {new Date(result.analyzedAt).toLocaleString()}
            </div>
          </div>
        )}

        {/* ─── MATCHED BUYERS ─── */}
        {result?.matchedBuyers?.length > 0 && (
          <div className="buyers-results">
            <div className="buyers-header">
              <div className="buyers-label">Buyer Match</div>
              <h2 className="buyers-title">Top 5 Matched Buyers</h2>
              <p className="buyers-subtitle">AI-ranked from your CRM based on property type, submarket, price range, and investment criteria</p>
            </div>
            <div className="buyers-list">
              {result.matchedBuyers.map((m) => (
                <div key={m.buyerId} className="buyer-card">
                  <div className="buyer-card-rank">
                    <span className="buyer-rank-num">{m.rank}</span>
                    <span className="buyer-rank-score">{m.matchScore}%</span>
                  </div>
                  <div className="buyer-card-main">
                    <div className="buyer-card-top">
                      <div>
                        <div className="buyer-name">{m.buyer?.name}</div>
                        <div className="buyer-type">{m.buyer?.type}</div>
                      </div>
                      <div className="buyer-tags">
                        <span className="buyer-tag">{m.buyer?.criteria?.propertyType}</span>
                        <span className="buyer-tag">{m.buyer?.criteria?.financingType}</span>
                        <span className="buyer-tag">{m.buyer?.criteria?.timeline}</span>
                      </div>
                    </div>
                    <div className="buyer-rationale">{m.rationale}</div>
                    <div className="buyer-details">
                      <div className="buyer-detail">
                        <span className="buyer-detail-label">Submarkets</span>
                        <span className="buyer-detail-val">{m.buyer?.criteria?.submarkets?.join(', ')}</span>
                      </div>
                      <div className="buyer-detail">
                        <span className="buyer-detail-label">Price Range</span>
                        <span className="buyer-detail-val">
                          ${(m.buyer?.criteria?.priceMin / 1e6).toFixed(1)}M {'\u2013'} ${(m.buyer?.criteria?.priceMax / 1e6).toFixed(1)}M
                        </span>
                      </div>
                      <div className="buyer-detail">
                        <span className="buyer-detail-label">Size</span>
                        <span className="buyer-detail-val">
                          {m.buyer?.criteria?.sfMin?.toLocaleString()} {'\u2013'} {m.buyer?.criteria?.sfMax?.toLocaleString()} SF
                        </span>
                      </div>
                      <div className="buyer-detail">
                        <span className="buyer-detail-label">Tenants</span>
                        <span className="buyer-detail-val">{m.buyer?.criteria?.preferredTenants}</span>
                      </div>
                    </div>
                    <div className="buyer-contact-row">
                      <span className="buyer-contact-name">{m.buyer?.contact?.name}</span>
                      <a href={`mailto:${m.buyer?.contact?.email}`} className="buyer-contact-link">{m.buyer?.contact?.email}</a>
                      <a href={`tel:${m.buyer?.contact?.phone}`} className="buyer-contact-link">{m.buyer?.contact?.phone}</a>
                      <button
                        className="buyer-draft-btn"
                        onClick={() => handleDraftEmail(m)}
                        disabled={emailLoading === m.buyerId}
                      >
                        {emailLoading === m.buyerId ? 'Drafting...' : 'Draft Email'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── MODULE CARDS ─── */}
        {!result && !loading && (
          <div className="dash-grid">
            {modules.map((m) => (
              <div key={m.title} className="dash-card">
                <div className="dash-card-icon">{m.icon}</div>
                <div className="dash-card-title">{m.title}</div>
                <div className="dash-card-desc">{m.desc}</div>
                <div className="dash-card-badge">Coming Soon</div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ─── EMAIL MODAL ─── */}
      {emailModal && (
        <div className="email-overlay" onClick={() => setEmailModal(null)}>
          <div className="email-modal" onClick={(e) => e.stopPropagation()}>
            <div className="email-modal-header">
              <div>
                <div className="email-modal-label">Draft Email</div>
                <div className="email-modal-recipient">To: {emailModal.toName}</div>
              </div>
              <button className="email-modal-close" onClick={() => setEmailModal(null)}>&times;</button>
            </div>
            <div className="email-modal-body">
              <div className="email-field">
                <label>To</label>
                <input
                  type="email"
                  value={emailModal.to}
                  onChange={(e) => setEmailModal({ ...emailModal, to: e.target.value })}
                />
              </div>
              <div className="email-field">
                <label>Subject</label>
                <input
                  type="text"
                  value={emailModal.subject}
                  onChange={(e) => setEmailModal({ ...emailModal, subject: e.target.value })}
                />
              </div>
              <div className="email-field">
                <label>Body</label>
                <textarea
                  rows={16}
                  value={emailModal.body}
                  onChange={(e) => setEmailModal({ ...emailModal, body: e.target.value })}
                />
              </div>
            </div>
            <div className="email-modal-footer">
              <button className="email-cancel-btn" onClick={() => setEmailModal(null)}>Cancel</button>
              <button className="email-send-btn" onClick={openInGmail}>Open in Gmail</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
