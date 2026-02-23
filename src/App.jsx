import { useState } from 'react';
import {
  Zap, Package, Globe, FileText, Cpu, BarChart3, Shield, Search
} from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import FileUploader from './components/FileUploader';
import ResultCard from './components/ResultCard';
import { TradeCodeAgent, parsePlainText, exportToCSV } from './services/tradeCodeAgent';

// ===== TOAST COMPONENT =====
function Toast({ message, onDone }) {
  setTimeout(onDone, 3000);
  return (
    <div className="toast" id="toast-notification">
      <Zap size={14} color="var(--accent-primary)" />
      {message}
    </div>
  );
}

// ===== LOADING STATE =====
function LoadingState({ progress }) {
  const steps = [
    { id: 'parsing', label: 'Parsing product data' },
    { id: 'classifying', label: 'Classifying with AI agent' },
    { id: 'done', label: 'Finalizing results' },
  ];

  const currentStepIdx = steps.findIndex(s => s.id === progress?.step);

  return (
    <div className="loading-overlay" id="loading-state">
      <div className="loading-spinner" />
      <div className="loading-text">{progress?.message || 'Analyzing products…'}</div>
      <div className="loading-subtext">
        {progress?.total > 1
          ? `Processing batch ${progress.current} of ${progress.total}`
          : 'Running OpenAI GPT-4o-mini classification engine'
        }
      </div>
      <div className="loading-progress">
        <div className="progress-track">
          <div className="progress-fill" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '12px' }}>
          {steps.map((step, i) => (
            <div
              key={step.id}
              className={`processing-step ${i === currentStepIdx ? 'active' : i < currentStepIdx ? 'done' : ''}`}
            >
              <div className="step-dot" />
              {step.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ===== MAIN APP =====
export default function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('openai_api_key') || '');
  const [apiKeyInput, setApiKeyInput] = useState(apiKey);
  const [showApiKey, setShowApiKey] = useState(false);

  const [products, setProducts] = useState([]);
  const [textInput, setTextInput] = useState('');
  const [classificationMode, setClassificationMode] = useState('auto');
  const [targetCountry, setTargetCountry] = useState('IN');

  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const saveApiKey = () => {
    localStorage.setItem('openai_api_key', apiKeyInput);
    setApiKey(apiKeyInput);
    setToast('API key saved successfully!');
  };

  const handleAnalyze = async () => {
    setError('');

    if (!apiKey) {
      setError('Please enter your OpenAI API key first.');
      return;
    }

    let productList = [...products];
    if (textInput.trim()) {
      const textProducts = parsePlainText(textInput);
      productList = [...productList, ...textProducts];
    }

    if (productList.length === 0) {
      setError('Please upload a catalog file or enter product descriptions.');
      return;
    }

    setIsLoading(true);
    setResults([]);
    setLoadingProgress({ step: 'parsing', message: 'Preparing product data…' });

    try {
      const agent = new TradeCodeAgent(apiKey);
      const response = await agent.classifyProducts(
        productList,
        classificationMode,
        (progress) => setLoadingProgress(progress)
      );
      setResults(response.products || []);
      setToast(`✅ Classified ${response.products?.length || 0} products successfully!`);
    } catch (err) {
      setError(err.message || 'Classification failed. Please try again.');
    } finally {
      setIsLoading(false);
      setLoadingProgress(null);
    }
  };

  const handleExportCSV = () => {
    if (results.length === 0) return;
    const csv = exportToCSV(results);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tradecode_results_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast('Results exported to CSV!');
  };

  const handleExportJSON = () => {
    if (results.length === 0) return;
    const json = JSON.stringify({ results, exportedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tradecode_results_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToast('Results exported to JSON!');
  };

  const goodsCount = results.filter(r => r.type === 'good').length;
  const servicesCount = results.filter(r => r.type === 'service').length;
  const bothCount = results.filter(r => r.type === 'both').length;
  const avgConfidence = results.length > 0
    ? Math.round(results.reduce((sum, r) => sum + (r.confidence_score || 0), 0) / results.length * 100)
    : 0;

  return (
    <div className="app-container">
      {/* Background Effects */}
      <div className="app-bg-effects">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
      </div>

      <div className="app-content">
        {/* Header */}
        <header className="header" id="site-header">
          <div className="header-logo">
            <div className="logo-icon">
              <Globe size={22} color="white" />
            </div>
            <span className="logo-text gradient-text">TradeCode AI</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="header-status" id="agent-status">
              <div className="status-dot" />
              Agent Active
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="hero-section" id="hero">
          <div className="hero-tag">
            <Cpu size={12} />
            POWERED BY OPENAI
          </div>
          <h1 className="hero-title">
            Smart <span className="gradient-text">Customs Classification</span> Agent
          </h1>
          <p className="hero-subtitle">
            Upload your product catalog and let our AI agent automatically identify
            SAC codes, HTS codes, duty rates, trade restrictions, and all required customs information.
          </p>
          <div className="hero-stats">
            <div className="hero-stat">
              <div className="hero-stat-value">21K+</div>
              <div className="hero-stat-label">HTS Codes</div>
            </div>
            <div className="stat-divider" />
            <div className="hero-stat">
              <div className="hero-stat-value">1,227</div>
              <div className="hero-stat-label">SAC Codes</div>
            </div>
            <div className="stat-divider" />
            <div className="hero-stat">
              <div className="hero-stat-value">220+</div>
              <div className="hero-stat-label">Countries</div>
            </div>
            <div className="stat-divider" />
            <div className="hero-stat">
              <div className="hero-stat-value">AI</div>
              <div className="hero-stat-label">Powered</div>
            </div>
          </div>
        </section>

        {/* Feature Cards */}
        <div className="features-row" id="features">
          {[
            {
              icon: <Search size={18} />, color: 'rgba(99,102,241,0.15)', iconColor: '#818cf8',
              title: 'HTS Code Lookup',
              desc: 'Find 10-digit Harmonized Tariff Schedule codes for physical goods with duty rates'
            },
            {
              icon: <BarChart3 size={18} />, color: 'rgba(139,92,246,0.15)', iconColor: '#a78bfa',
              title: 'SAC Code Finder',
              desc: 'Identify 6-digit Service Accounting Codes for India GST compliance'
            },
            {
              icon: <Shield size={18} />, color: 'rgba(6,182,212,0.15)', iconColor: '#22d3ee',
              title: 'Customs Intelligence',
              desc: 'Get duty rates, FTAs, anti-dumping duties, trade restrictions & required docs'
            },
            {
              icon: <FileText size={18} />, color: 'rgba(16,185,129,0.15)', iconColor: '#34d399',
              title: 'Bulk Processing',
              desc: 'Process entire product catalogs from CSV, Excel, or JSON files at once'
            },
          ].map((f, i) => (
            <div className="feature-card" key={i} id={`feature-card-${i}`}>
              <div className="feature-icon" style={{ background: f.color }}>
                <span style={{ color: f.iconColor }}>{f.icon}</span>
              </div>
              <div className="feature-title">{f.title}</div>
              <div className="feature-desc">{f.desc}</div>
            </div>
          ))}
        </div>

        {/* API Key Section */}
        <div className="api-section" id="api-section">
          <div className="glass-card api-card">
            <div className="api-icon">
              <Zap size={20} />
            </div>
            <div className="api-info">
              <div className="api-title">OpenAI API Key</div>
              <div className="api-desc">Required to power the AI classification engine (sk-...)</div>
            </div>
            <div className="api-input-wrapper">
              <input
                id="api-key-input"
                type={showApiKey ? 'text' : 'password'}
                placeholder="sk-..."
                className="api-input"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveApiKey()}
              />
              <button
                className="btn-secondary"
                style={{ padding: '10px 12px', fontSize: '12px' }}
                onClick={() => setShowApiKey(!showApiKey)}
                id="toggle-api-key-visibility"
              >
                {showApiKey ? 'Hide' : 'Show'}
              </button>
              <button
                className="api-save-btn"
                onClick={saveApiKey}
                id="save-api-key-btn"
              >
                Save Key
              </button>
            </div>
            {apiKey && <span className="badge badge-success" style={{ marginLeft: 'auto' }}>✓ Configured</span>}
          </div>
        </div>

        {/* Main Input Grid */}
        <div className="main-grid" id="main-input-section">
          {/* Input Panel */}
          <div className="glass-card panel" id="input-panel">
            <div className="panel-header">
              <div className="panel-title">
                <div className="panel-icon panel-icon-blue">
                  <Package size={16} />
                </div>
                Product Catalog Input
              </div>
              <span className="badge badge-primary">
                {(products.length + (textInput.trim() ? parsePlainText(textInput).length : 0))} items
              </span>
            </div>

            {/* File Upload */}
            <FileUploader onProductsLoaded={setProducts} />

            <div className="or-divider">
              <div className="or-line" />
              <span>or type manually</span>
              <div className="or-line" />
            </div>

            {/* Text Input */}
            <textarea
              id="manual-product-input"
              className="product-textarea"
              placeholder={`Enter product names or descriptions (one per line):

Cotton T-Shirt for Men
Industrial Steel Pipes 6 inch diameter
Cloud-based CRM Software subscription
Wireless Bluetooth Headphones with noise cancellation
Custom Software Development Services`}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
            />

            {/* Options */}
            <div className="options-row">
              <select
                id="classification-mode-select"
                className="option-select"
                value={classificationMode}
                onChange={(e) => setClassificationMode(e.target.value)}
              >
                <option value="auto">🤖 Auto Detect</option>
                <option value="hts">📦 HTS Codes Only</option>
                <option value="sac">💼 SAC Codes Only</option>
                <option value="both">🔀 Find Both Codes</option>
              </select>

              <select
                id="target-country-select"
                className="option-select"
                value={targetCountry}
                onChange={(e) => setTargetCountry(e.target.value)}
              >
                <option value="US">🇺🇸 United States</option>
                <option value="IN">🇮🇳 India</option>
                <option value="UK">🇬🇧 United Kingdom</option>
                <option value="EU">🇪🇺 European Union</option>
                <option value="CN">🇨🇳 China</option>
                <option value="AU">🇦🇺 Australia</option>
                <option value="CA">🇨🇦 Canada</option>
                <option value="JP">🇯🇵 Japan</option>
              </select>
            </div>

            {/* Error */}
            {error && (
              <div className="error-card" id="error-message">
                <div className="error-icon" style={{ color: 'var(--accent-danger)' }}>⚠</div>
                <div>
                  <div className="error-title">Error</div>
                  <div className="error-msg">{error}</div>
                </div>
              </div>
            )}

            {/* Analyze Button */}
            <button
              id="analyze-button"
              className="btn-primary analyze-btn"
              onClick={handleAnalyze}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div style={{
                    width: 16, height: 16,
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTop: '2px solid white',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite'
                  }} />
                  Analyzing…
                </>
              ) : (
                <>
                  <Zap size={16} />
                  Analyze with AI Agent
                </>
              )}
            </button>
          </div>

          {/* Results Panel */}
          <div className="glass-card panel" id="results-panel">
            <div className="panel-header">
              <div className="panel-title">
                <div className="panel-icon panel-icon-purple">
                  <BarChart3 size={16} />
                </div>
                Results
              </div>
              {results.length > 0 && (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <span className="badge badge-primary">{results.length} items</span>
                  <span className="badge badge-success">{avgConfidence}% avg confidence</span>
                </div>
              )}
            </div>

            {isLoading ? (
              <LoadingState progress={loadingProgress} />
            ) : results.length === 0 ? (
              <div className="empty-state" id="empty-results">
                <div className="empty-icon">
                  <Globe size={28} color="var(--text-muted)" />
                </div>
                <div className="empty-title">No Results Yet</div>
                <div className="empty-sub">
                  Upload your catalog or type product descriptions,<br />
                  then click "Analyze with AI Agent"
                </div>
              </div>
            ) : (
              <div className="results-scroll" id="results-list">
                {results.map((result, i) => (
                  <ResultCard key={i} result={result} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Full Results Table */}
        {results.length > 0 && (
          <section className="results-table-section" id="results-table-section">
            <div className="section-header">
              <div className="section-title">
                <div className="panel-icon panel-icon-cyan" style={{ display: 'inline-flex' }}>
                  <FileText size={16} />
                </div>
                Full Classification Report
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {goodsCount > 0 && <span className="badge badge-primary">📦 {goodsCount} Goods</span>}
                  {servicesCount > 0 && <span className="badge badge-info">💼 {servicesCount} Services</span>}
                  {bothCount > 0 && <span className="badge badge-warning">🔀 {bothCount} Both</span>}
                </div>
                <button
                  id="export-csv-btn"
                  className="btn-secondary"
                  onClick={handleExportCSV}
                  style={{ fontSize: '12px' }}
                >
                  <FileText size={14} />
                  Export CSV
                </button>
                <button
                  id="export-json-btn"
                  className="btn-secondary"
                  onClick={handleExportJSON}
                  style={{ fontSize: '12px' }}
                >
                  <FileText size={14} />
                  Export JSON
                </button>
              </div>
            </div>

            <div className="glass-card" style={{ overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table className="results-main-table" id="results-summary-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Product / Service</th>
                      <th>Type</th>
                      <th>HSN / SAC (Invoice)</th>
                      <th>IGST</th>
                      <th>CGST / SGST</th>
                      <th>RCM</th>
                      <th>ITC Status</th>
                      <th>Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r, i) => {
                      const gst = r.gst_consultant;
                      return (
                        <tr key={i} id={`table-row-${i}`}>
                          <td>{i + 1}</td>
                          <td>
                            <div className="table-product-name">
                              {r.name || r.original?.name || `Product ${i + 1}`}
                            </div>
                            {r.description_analyzed && (
                              <div className="table-product-desc">{r.description_analyzed}</div>
                            )}
                          </td>
                          <td>
                            <span className={`badge ${r.type === 'service' ? 'badge-info' : r.type === 'both' ? 'badge-warning' : 'badge-primary'}`}>
                              {r.type === 'service' ? 'Service' : r.type === 'both' ? 'Both' : 'Good'}
                            </span>
                          </td>
                          <td>
                            {gst?.hsn_or_sac_code
                              ? <code style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: '#c7d2fe', letterSpacing: '0.05em' }}>{gst.hsn_or_sac_code}</code>
                              : <span style={{ color: 'var(--text-muted)' }}>—</span>
                            }
                            {gst?.gst_exemption_status && (
                              <div style={{
                                fontSize: 10, marginTop: 2, color:
                                  gst.gst_exemption_status === 'Taxable' ? '#34d399' :
                                    gst.gst_exemption_status.includes('Exempt') ? '#fbbf24' : '#94a3b8'
                              }}>{gst.gst_exemption_status}</div>
                            )}
                          </td>
                          <td style={{ fontSize: '13px', fontWeight: 700, color: '#67e8f9', fontFamily: 'var(--font-mono)' }}>
                            {gst?.igst_rate || '—'}
                          </td>
                          <td style={{ fontSize: '12px', color: '#a5b4fc' }}>
                            {gst?.cgst_rate && gst?.sgst_rate
                              ? `${gst.cgst_rate} + ${gst.sgst_rate}`
                              : '—'}
                          </td>
                          <td>
                            {gst?.reverse_charge_mechanism
                              ? <span style={{
                                padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 700,
                                background: gst.reverse_charge_mechanism === 'Yes' ? 'rgba(239,68,68,0.12)' : 'rgba(16,185,129,0.1)',
                                color: gst.reverse_charge_mechanism === 'Yes' ? '#f87171' : '#34d399',
                                border: `1px solid ${gst.reverse_charge_mechanism === 'Yes' ? 'rgba(239,68,68,0.25)' : 'rgba(16,185,129,0.2)'}`
                              }}>{gst.reverse_charge_mechanism}</span>
                              : <span style={{ color: 'var(--text-muted)' }}>—</span>
                            }
                          </td>
                          <td>
                            {gst?.itc_eligibility
                              ? <span style={{
                                padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 700,
                                background: gst.itc_eligibility.includes('Eligible') && !gst.itc_eligibility.includes('Block') ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                                color: gst.itc_eligibility.includes('Eligible') && !gst.itc_eligibility.includes('Block') ? '#34d399' : '#f87171',
                                border: `1px solid ${gst.itc_eligibility.includes('Eligible') && !gst.itc_eligibility.includes('Block') ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`
                              }}>
                                {gst.itc_eligibility.replace('Blocked under Section 17(5)', 'Blocked §17(5)').replace('Not Applicable', 'N/A')}
                              </span>
                              : <span style={{ color: 'var(--text-muted)' }}>—</span>
                            }
                          </td>
                          <td>
                            <div className="confidence-bar" style={{ minWidth: '80px' }}>
                              <div className="confidence-track" style={{ flex: 1 }}>
                                <div
                                  className="confidence-fill"
                                  style={{
                                    width: `${Math.round((r.confidence_score || 0) * 100)}%`,
                                    background: (r.confidence_score || 0) >= 0.8
                                      ? 'var(--accent-success)'
                                      : (r.confidence_score || 0) >= 0.6
                                        ? 'var(--accent-warning)'
                                        : 'var(--accent-danger)'
                                  }}
                                />
                              </div>
                              <span className="confidence-text">
                                {Math.round((r.confidence_score || 0) * 100)}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="footer" id="site-footer">
          <div>TradeCode AI — Powered by OpenAI</div>
          <div>HTS data based on USITC · SAC data based on Indian GST framework</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
            Always verify classifications with a licensed customs broker
          </div>
        </footer>
      </div>

      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </div>
  );
}
