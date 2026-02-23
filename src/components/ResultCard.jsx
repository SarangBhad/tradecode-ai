import { useState } from 'react';
import {
    ChevronDown, Copy, Check, Package, Briefcase, Layers,
    Globe, FileText, Shield, AlertTriangle, TrendingDown, Info,
    ClipboardCheck, CheckCircle2, XCircle, AlertCircle, BookOpen, Lightbulb, GitBranch
} from 'lucide-react';

// ─── helpers ────────────────────────────────────────────────────────────────

function CopyButton({ text, label = '', id }) {
    const [copied, setCopied] = useState(false);
    const handle = (e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(text).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };
    return (
        <button className="copy-btn" onClick={handle} title={`Copy ${label}`} id={id}
            style={{
                display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px',
                background: copied ? 'rgba(16,185,129,0.1)' : 'rgba(99,102,241,0.08)',
                border: `1px solid ${copied ? 'rgba(16,185,129,0.3)' : 'rgba(99,102,241,0.2)'}`,
                borderRadius: 6, fontSize: 11, fontWeight: 600,
                color: copied ? '#34d399' : '#a5b4fc', cursor: 'pointer', transition: 'all 0.2s'
            }}>
            {copied ? <Check size={11} /> : <Copy size={11} />}
            {copied ? 'Copied!' : label || 'Copy'}
        </button>
    );
}

function ConfidenceBar({ score }) {
    const pct = Math.round((score || 0) * 100);
    const color = pct >= 80 ? 'var(--accent-success)' : pct >= 60 ? 'var(--accent-warning)' : 'var(--accent-danger)';
    return (
        <div className="confidence-bar">
            <div className="confidence-track">
                <div className="confidence-fill" style={{ width: `${pct}%`, background: color }} />
            </div>
            <span className="confidence-text" style={{ color }}>{pct}%</span>
        </div>
    );
}

function TypeIcon({ type }) {
    if (type === 'service') return <Briefcase size={14} color="var(--accent-secondary)" />;
    if (type === 'both') return <Layers size={14} color="var(--accent-tertiary)" />;
    return <Package size={14} color="var(--accent-primary)" />;
}

function StatusPill({ value }) {
    if (!value) return null;
    const v = value.toLowerCase();
    const isGreen = v.includes('eligible') || v.includes('taxable') || v === 'no';
    const isRed = v.includes('block') || v.includes('exempt') || v.includes('yes') || v.includes('non-gst');
    const isYellow = v.includes('partial') || v.includes('medium') || v.includes('nil');
    const bg = isGreen ? 'rgba(16,185,129,0.12)' : isRed ? 'rgba(239,68,68,0.12)' : isYellow ? 'rgba(245,158,11,0.12)' : 'rgba(99,102,241,0.1)';
    const border = isGreen ? 'rgba(16,185,129,0.3)' : isRed ? 'rgba(239,68,68,0.3)' : isYellow ? 'rgba(245,158,11,0.3)' : 'rgba(99,102,241,0.2)';
    const color = isGreen ? '#34d399' : isRed ? '#f87171' : isYellow ? '#fbbf24' : '#a5b4fc';
    return (
        <span style={{
            display: 'inline-block', padding: '2px 8px', borderRadius: 12,
            background: bg, border: `1px solid ${border}`, color, fontSize: 11, fontWeight: 700
        }}>
            {value}
        </span>
    );
}

function FieldRow({ label, value, mono = false, copyable = false, highlight = false, wide = false }) {
    if (!value || value === 'N/A' || value === 'null') return null;
    return (
        <div style={{
            display: 'grid', gridTemplateColumns: wide ? '1fr' : '160px 1fr',
            gap: wide ? 2 : 8, padding: '7px 10px',
            background: highlight ? 'rgba(99,102,241,0.06)' : 'rgba(255,255,255,0.015)',
            borderRadius: 8, borderLeft: `2px solid ${highlight ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
            marginBottom: 4,
        }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', paddingTop: 1 }}>
                {label}
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-primary)', fontFamily: mono ? 'var(--font-mono)' : 'inherit', lineHeight: 1.5, fontWeight: mono ? 600 : 400 }}>
                    {value}
                </span>
                {copyable && <CopyButton text={value} label="" id={`copy-${label.replace(/\s/g, '-')}`} />}
            </div>
        </div>
    );
}

function SectionTitle({ icon, children }) {
    return (
        <div style={{
            display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 800,
            textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: 10, marginTop: 4
        }}>
            {icon}{children}
        </div>
    );
}

// ─── GST Consultant Panel ────────────────────────────────────────────────────

function GSTConsultantPanel({ gst, productName, index }) {
    if (!gst) return (
        <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
            GST consultant data not available for this product.
        </div>
    );

    const confColor = gst.confidence_level === 'High' ? '#34d399' : gst.confidence_level === 'Medium' ? '#fbbf24' : '#f87171';
    const confIcon = gst.confidence_level === 'High' ? <CheckCircle2 size={13} color={confColor} /> :
        gst.confidence_level === 'Low' ? <XCircle size={13} color={confColor} /> : <AlertCircle size={13} color={confColor} />;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* GST Invoice Codes — top priority */}
            <div style={{ padding: 14, background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12 }}>
                <SectionTitle icon={<BookOpen size={11} />}>Invoice Classification</SectionTitle>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div style={{ padding: '10px 14px', background: 'rgba(99,102,241,0.1)', borderRadius: 10, border: '1px solid rgba(99,102,241,0.25)' }}>
                        <div style={{ fontSize: 10, fontWeight: 700, color: '#818cf8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>HSN / SAC Code</div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 800, color: '#c7d2fe', letterSpacing: '0.05em' }}>
                                {gst.hsn_or_sac_code || '—'}
                            </span>
                            {gst.hsn_or_sac_code && <CopyButton text={gst.hsn_or_sac_code} label="Code" id={`copy-hsn-${index}`} />}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, lineHeight: 1.4 }}>{gst.hsn_description}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ padding: '8px 12px', background: 'rgba(16,185,129,0.07)', borderRadius: 8, border: '1px solid rgba(16,185,129,0.2)' }}>
                            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>Exemption Status</div>
                            <StatusPill value={gst.gst_exemption_status} />
                        </div>
                        <div style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
                            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>GST Invoice Description</div>
                            <div style={{ fontSize: 11, color: 'var(--text-primary)', lineHeight: 1.4 }}>{gst.gst_invoice_description || '—'}</div>
                        </div>
                    </div>
                </div>
                {gst.exemption_notification && gst.exemption_notification !== 'N/A' && (
                    <div style={{ marginTop: 8, padding: '6px 10px', background: 'rgba(245,158,11,0.06)', borderRadius: 8, border: '1px solid rgba(245,158,11,0.2)', fontSize: 11, color: '#fbbf24' }}>
                        📋 <strong>Exemption Notification:</strong> {gst.exemption_notification}
                    </div>
                )}
            </div>

            {/* GST Rate Breakdown */}
            <div>
                <SectionTitle icon={<TrendingDown size={11} />}>GST Rate Breakdown</SectionTitle>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                    {[
                        { label: 'Total GST', value: gst.total_gst_rate, color: '#6366f1' },
                        { label: 'CGST', value: gst.cgst_rate, color: '#8b5cf6' },
                        { label: 'SGST', value: gst.sgst_rate, color: '#8b5cf6' },
                        { label: 'IGST', value: gst.igst_rate, color: '#06b6d4' },
                    ].map(r => (
                        <div key={r.label} style={{
                            textAlign: 'center', padding: '10px 6px',
                            background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: 10
                        }}>
                            <div style={{ fontSize: 18, fontWeight: 800, color: r.color, fontFamily: 'var(--font-mono)' }}>{r.value || '—'}</div>
                            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2, fontWeight: 600 }}>{r.label}</div>
                        </div>
                    ))}
                </div>
                {gst.cess && gst.cess !== 'Nil' && (
                    <div style={{ marginTop: 8 }}>
                        <FieldRow label="GST Cess" value={gst.cess} highlight />
                    </div>
                )}
            </div>

            {/* Compliance Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {/* RCM */}
                <div style={{ padding: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: 10 }}>
                    <SectionTitle icon={<Shield size={10} />}>Reverse Charge (RCM)</SectionTitle>
                    <StatusPill value={gst.reverse_charge_mechanism} />
                    {gst.rcm_applicability_note && (
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.5 }}>
                            {gst.rcm_applicability_note}
                        </div>
                    )}
                </div>
                {/* ITC */}
                <div style={{ padding: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: 10 }}>
                    <SectionTitle icon={<CheckCircle2 size={10} />}>Input Tax Credit (ITC)</SectionTitle>
                    <StatusPill value={gst.itc_eligibility} />
                    {gst.itc_notes && (
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.5 }}>
                            {gst.itc_notes}
                        </div>
                    )}
                </div>
            </div>

            {/* Place of Supply + e-Invoicing + Filing Heads */}
            <div>
                <SectionTitle icon={<Globe size={11} />}>Filing & Compliance</SectionTitle>
                <FieldRow label="Place of Supply Rule" value={gst.place_of_supply_rule} />
                <FieldRow label="e-Invoicing" value={gst.e_invoicing_applicable} />
                <FieldRow label="GSTR-1 Table" value={gst.filing_heads?.gstr1_table} highlight />
                <FieldRow label="GSTR-3B Field" value={gst.filing_heads?.gstr3b_field} highlight />
            </div>

            {/* Review Flags */}
            {gst.review_flags?.length > 0 && (
                <div style={{ padding: 12, background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10 }}>
                    <SectionTitle icon={<AlertTriangle size={11} />}>⚠ Consultant Review Flags</SectionTitle>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {gst.review_flags.map((flag, i) => (
                            <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 12, color: '#fcd34d', lineHeight: 1.5 }}>
                                <span style={{ minWidth: 16, fontWeight: 700, color: '#f59e0b' }}>{i + 1}.</span>
                                {flag}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* AI Confidence */}
            <div style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px',
                background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: 8
            }}>
                {confIcon}
                <div>
                    <span style={{ fontSize: 11, fontWeight: 700, color: confColor }}>{gst.confidence_level} Confidence</span>
                    {gst.confidence_reason && (
                        <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 6 }}>— {gst.confidence_reason}</span>
                    )}
                </div>
            </div>

            {/* GST Draft Entry — hero feature */}
            {gst.gst_draft_entry && (
                <div style={{ padding: 14, background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                        <SectionTitle icon={<ClipboardCheck size={11} />}>📄 GST Draft Entry — Ready to Copy</SectionTitle>
                        <CopyButton text={gst.gst_draft_entry} label="Copy Draft" id={`copy-draft-${index}`} />
                    </div>
                    <div style={{
                        fontFamily: 'var(--font-mono)', fontSize: 11.5, lineHeight: 1.8,
                        color: '#d1fae5', background: 'rgba(0,0,0,0.25)', borderRadius: 8,
                        padding: '12px 14px', whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                        border: '1px solid rgba(16,185,129,0.15)',
                    }}>
                        {gst.gst_draft_entry.split(' | ').map((part, i) => (
                            <span key={i}>
                                {i > 0 && <br />}
                                <span style={{ color: '#6ee7b7', fontWeight: 700 }}>{part.split(':')[0]}:</span>
                                {part.includes(':') ? part.slice(part.indexOf(':') + 1) : ''}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── Classification Rationale Panel ─────────────────────────────────────────

function ClassificationRationalePanel({ rationale, classificationNotes }) {
    if (!rationale) return (
        <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
            Classification rationale not available. Re-analyze to get detailed reasoning.
        </div>
    );

    const hier = rationale.code_hierarchy || {};
    const hierarchyLevels = [
        { key: 'section', label: 'Section (Global Category)', icon: '📦' },
        { key: 'chapter', label: 'Chapter (HSN 2-digit)', icon: '📂' },
        { key: 'group', label: 'Group (4-digit)', icon: '📁' },
        { key: 'service_class', label: 'Class', icon: '🗂' },
        { key: 'sub_class', label: 'Sub-Class', icon: '📄' },
        { key: 'tariff_item', label: 'Tariff Item', icon: '🏷' },
    ].filter(l => hier[l.key]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Code Hierarchy Ladder */}
            <div style={{ padding: 14, background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.18)', borderRadius: 12 }}>
                <SectionTitle icon={<GitBranch size={11} />}>Code Classification Hierarchy</SectionTitle>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                    {hierarchyLevels.map((level, i) => (
                        <div key={level.key} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                            {/* Connector line */}
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 20, flexShrink: 0 }}>
                                <div style={{
                                    width: 20, height: 20, borderRadius: '50%',
                                    background: i === hierarchyLevels.length - 1 ? 'var(--accent-primary)' : 'rgba(99,102,241,0.2)',
                                    border: `2px solid ${i === hierarchyLevels.length - 1 ? 'var(--accent-primary)' : 'rgba(99,102,241,0.4)'}`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: 9, flexShrink: 0, marginTop: 6,
                                }}>
                                    {i === hierarchyLevels.length - 1 ? '✓' : ''}
                                </div>
                                {i < hierarchyLevels.length - 1 && (
                                    <div style={{ width: 2, flex: 1, minHeight: 12, background: 'rgba(99,102,241,0.25)', margin: '2px 0' }} />
                                )}
                            </div>
                            <div style={{
                                flex: 1, padding: '6px 10px', marginBottom: 2,
                                background: i === hierarchyLevels.length - 1 ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.02)',
                                border: `1px solid ${i === hierarchyLevels.length - 1 ? 'rgba(99,102,241,0.3)' : 'var(--border-subtle)'}`,
                                borderRadius: 8,
                            }}>
                                <div style={{ fontSize: 9, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                                    {level.icon} {level.label}
                                </div>
                                <div style={{
                                    fontSize: 12, marginTop: 2, lineHeight: 1.4,
                                    color: i === hierarchyLevels.length - 1 ? '#c7d2fe' : 'var(--text-secondary)',
                                    fontWeight: i === hierarchyLevels.length - 1 ? 600 : 400,
                                    wordBreak: 'break-word',
                                }}>
                                    {hier[level.key]}
                                </div>
                                {/* Technical details for Section/Chapter refining */}
                                {hier[`${level.key}_details`] && (
                                    <div style={{
                                        fontSize: 11, marginTop: 8, padding: '8px 10px',
                                        background: 'rgba(0,0,0,0.25)', borderRadius: 6,
                                        color: 'var(--text-secondary)', borderLeft: '2px solid var(--accent-primary)',
                                        lineHeight: 1.5,
                                        borderTop: '1px solid rgba(255,255,255,0.05)'
                                    }}>
                                        <div style={{ fontSize: 9, fontWeight: 800, color: 'var(--accent-primary)', textTransform: 'uppercase', marginBottom: 4, letterSpacing: '0.05em' }}>
                                            Scope & Classification Notes
                                        </div>
                                        {hier[`${level.key}_details`]}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Official Tariff Entry Text */}
            {rationale.official_entry_text && (
                <div style={{ padding: 14, background: 'rgba(6,182,212,0.04)', border: '1px solid rgba(6,182,212,0.18)', borderRadius: 12 }}>
                    <SectionTitle icon={<BookOpen size={11} />}>📋 Official Tariff Entry Text</SectionTitle>
                    <div style={{
                        fontSize: 12, color: '#a5f3fc', lineHeight: 1.7,
                        fontStyle: 'italic', padding: '8px 12px',
                        background: 'rgba(0,0,0,0.2)', borderRadius: 8,
                        borderLeft: '3px solid rgba(6,182,212,0.4)',
                    }}>
                        "{rationale.official_entry_text}"
                    </div>
                </div>
            )}

            {/* Decisive Features */}
            {rationale.decisive_features?.length > 0 && (
                <div style={{ padding: 14, background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.18)', borderRadius: 12 }}>
                    <SectionTitle icon={<Lightbulb size={11} />}>✅ Why This Code Was Selected</SectionTitle>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {rationale.decisive_features.map((feature, i) => (
                            <div key={i} style={{
                                display: 'flex', gap: 10, alignItems: 'flex-start',
                                padding: '8px 10px', background: 'rgba(16,185,129,0.06)',
                                border: '1px solid rgba(16,185,129,0.15)', borderRadius: 8,
                            }}>
                                <span style={{
                                    minWidth: 20, height: 20, borderRadius: '50%',
                                    background: 'rgba(16,185,129,0.2)', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center',
                                    fontSize: 10, fontWeight: 800, color: '#34d399', flexShrink: 0, marginTop: 1,
                                }}>{i + 1}</span>
                                <span style={{ fontSize: 12, color: '#d1fae5', lineHeight: 1.6 }}>{feature}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Alternatives Considered & Rejected */}
            {rationale.why_not_alternatives?.length > 0 && (
                <div style={{ padding: 14, background: 'rgba(239,68,68,0.03)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 12 }}>
                    <SectionTitle icon={<XCircle size={11} />}>❌ Alternative Codes Considered & Rejected</SectionTitle>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {rationale.why_not_alternatives.map((alt, i) => (
                            <div key={i} style={{
                                padding: '10px 12px', background: 'rgba(255,255,255,0.02)',
                                border: '1px solid rgba(239,68,68,0.18)', borderRadius: 10,
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                                    <code style={{
                                        fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700,
                                        color: '#fca5a5', padding: '2px 8px',
                                        background: 'rgba(239,68,68,0.1)', borderRadius: 6,
                                        border: '1px solid rgba(239,68,68,0.2)',
                                    }}>{alt.alternative_code}</code>
                                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{alt.alternative_description}</span>
                                </div>
                                <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                                    <span style={{ fontSize: 10, fontWeight: 700, color: '#f87171', marginTop: 2, flexShrink: 0 }}>WHY REJECTED:</span>
                                    <span style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{alt.reason_rejected}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* What Would Change Classification */}
            {rationale.what_would_change_classification && (
                <div style={{ padding: 12, background: 'rgba(245,158,11,0.04)', border: '1px solid rgba(245,158,11,0.18)', borderRadius: 10 }}>
                    <SectionTitle icon={<AlertTriangle size={11} />}>🔄 What Would Change This Classification</SectionTitle>
                    <div style={{ fontSize: 12, color: '#fde68a', lineHeight: 1.7 }}>
                        {rationale.what_would_change_classification}
                    </div>
                </div>
            )}

            {/* CBIC / AAR Reference */}
            {rationale.relevant_cbic_reference && (
                <div style={{ padding: 12, background: 'rgba(99,102,241,0.04)', border: '1px solid rgba(99,102,241,0.18)', borderRadius: 10 }}>
                    <SectionTitle icon={<FileText size={11} />}>📎 CBIC / AAR / GST Council Reference</SectionTitle>
                    <div style={{ fontSize: 12, color: '#c7d2fe', lineHeight: 1.7 }}>
                        {rationale.relevant_cbic_reference}
                    </div>
                </div>
            )}

            {/* Composite / Mixed Supply Note */}
            {rationale.composition_or_principal_supply_note && (
                <div style={{ padding: 12, background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: 10 }}>
                    <SectionTitle icon={<Info size={11} />}>🔗 Composite / Mixed Supply Analysis</SectionTitle>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                        {rationale.composition_or_principal_supply_note}
                    </div>
                </div>
            )}

            {/* Rules of Interpretation */}
            {rationale.rules_of_interpretation && (
                <div style={{ padding: 14, background: 'rgba(139,92,246,0.04)', border: '1px solid rgba(139,92,246,0.18)', borderRadius: 12 }}>
                    <SectionTitle icon={<ClipboardCheck size={11} />}>⚖ Rules of Interpretation</SectionTitle>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{
                            padding: '10px 12px', background: 'rgba(139,92,246,0.08)',
                            border: '1px solid rgba(139,92,246,0.2)', borderRadius: 8
                        }}>
                            <div style={{ fontSize: 10, fontWeight: 700, color: '#a78bfa', textTransform: 'uppercase', marginBottom: 4 }}>Rule Applied</div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: '#ddd6fe', fontFamily: 'var(--font-mono)' }}>
                                {rationale.rules_of_interpretation.gri_applied || 'GRI 1'}
                            </div>
                        </div>
                        <div style={{
                            padding: '10px 12px', background: 'rgba(255,255,255,0.02)',
                            border: '1px solid var(--border-subtle)', borderRadius: 8
                        }}>
                            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Legal Justification</div>
                            <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                                {rationale.rules_of_interpretation.rule_justification}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* General classification notes */}
            {classificationNotes && (
                <div style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.015)', borderRadius: 8, border: '1px solid var(--border-subtle)' }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, marginBottom: 4 }}>
                        Agent Summary Notes
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{classificationNotes}</div>
                </div>
            )}
        </div>
    );
}


function CustomsPanel({ customs, hts, sac }) {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
                <SectionTitle icon={<Package size={11} />}>Classification Codes</SectionTitle>
                {hts?.code && (
                    <div style={{ marginBottom: 10, padding: '10px 12px', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <span style={{ fontSize: 10, fontWeight: 700, color: '#818cf8', textTransform: 'uppercase' }}>HTS Code (Customs)</span>
                            <CopyButton text={hts.code} label="Code" />
                        </div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 800, color: '#c7d2fe' }}>{hts.code}</div>
                        {hts.description && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{hts.description}</div>}
                        {hts.chapter && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>📁 {hts.chapter}</div>}
                        {hts.duty_rate && <div style={{ fontSize: 11, color: '#a5b4fc', marginTop: 4 }}><strong>Duty:</strong> {hts.duty_rate}</div>}
                        {hts.unit_of_quantity && <div style={{ fontSize: 11, color: '#a5b4fc' }}><strong>Unit:</strong> {hts.unit_of_quantity}</div>}
                    </div>
                )}
                {sac?.code && (
                    <div style={{ padding: '10px 12px', background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <span style={{ fontSize: 10, fontWeight: 700, color: '#a78bfa', textTransform: 'uppercase' }}>SAC Code</span>
                            <CopyButton text={sac.code} label="Code" />
                        </div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 800, color: '#ddd6fe' }}>{sac.code}</div>
                        {sac.description && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{sac.description}</div>}
                        {sac.gst_rate && <div style={{ fontSize: 11, color: '#c4b5fd', marginTop: 4 }}><strong>GST Rate:</strong> {sac.gst_rate}</div>}
                    </div>
                )}
            </div>
            <div>
                <SectionTitle icon={<Globe size={11} />}>Customs Information</SectionTitle>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {customs?.import_duty && <FieldRow label="Import Duty" value={customs.import_duty} highlight />}
                    {customs?.export_duty && <FieldRow label="Export Duty" value={customs.export_duty} />}
                    {customs?.free_trade_agreements && <FieldRow label="FTAs" value={customs.free_trade_agreements} />}
                    {customs?.anti_dumping_duty && customs.anti_dumping_duty.toLowerCase() !== 'none' && <FieldRow label="Anti-Dumping" value={customs.anti_dumping_duty} />}
                    {customs?.trade_restrictions && <FieldRow label="Restrictions" value={customs.trade_restrictions} />}
                    {customs?.country_of_origin_impact && <FieldRow label="Origin Impact" value={customs.country_of_origin_impact} />}
                    {customs?.documentation_required && (
                        <FieldRow label="Docs Required"
                            value={Array.isArray(customs.documentation_required) ? customs.documentation_required.join(' · ') : customs.documentation_required} />
                    )}
                    {customs?.regulatory_notes && <FieldRow label="Regulatory" value={customs.regulatory_notes} />}
                </div>
            </div>
        </div>
    );
}

// ─── Main ResultCard ──────────────────────────────────────────────────────────

export default function ResultCard({ result, index }) {
    const [expanded, setExpanded] = useState(false);
    const [activeTab, setActiveTab] = useState('gst'); // 'gst' | 'why' | 'customs'

    const hts = result.hts_code;
    const sac = result.sac_code;
    const customs = result.customs_information;
    const gst = result.gst_consultant;
    const rationale = result.classification_rationale;
    const productName = result.name || result.original?.name || `Product ${index + 1}`;

    const typeBadgeClass = result.type === 'service' ? 'badge-info' : result.type === 'both' ? 'badge-warning' : 'badge-primary';
    const typeLabel = result.type === 'service' ? 'SERVICE' : result.type === 'both' ? 'GOOD + SERVICE' : 'GOOD';

    const hasReviewFlags = gst?.review_flags?.length > 0;
    const confLevel = gst?.confidence_level;

    const tabs = [
        { id: 'gst', label: '🇮🇳 GST Consultant', icon: <ClipboardCheck size={12} /> },
        { id: 'why', label: '🔍 Why This Code?', icon: <Lightbulb size={12} /> },
        { id: 'customs', label: '🌍 Customs / HTS', icon: <Globe size={12} /> },
    ];

    return (
        <div className={`result-card ${expanded ? 'expanded' : ''}`} id={`result-card-${index}`}>
            {/* ── Header ── */}
            <div className="result-card-header" onClick={() => setExpanded(!expanded)} id={`result-header-${index}`}>
                <div className="result-product-num">{index + 1}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
                    <TypeIcon type={result.type} />
                    <span className="result-product-name" title={productName}>{productName}</span>
                </div>
                <div className="result-codes-preview">
                    <span className={`badge ${typeBadgeClass}`}>{typeLabel}</span>
                    {/* HSN/SAC chip */}
                    {gst?.hsn_or_sac_code && (
                        <span className="code-chip code-chip-sac" title="HSN / SAC for GST">{gst.hsn_or_sac_code}</span>
                    )}
                    {/* IGST chip */}
                    {gst?.igst_rate && (
                        <span style={{
                            padding: '3px 8px', borderRadius: 6, background: 'rgba(6,182,212,0.12)',
                            color: '#67e8f9', border: '1px solid rgba(6,182,212,0.25)', fontSize: 11, fontWeight: 700
                        }}>
                            IGST {gst.igst_rate}
                        </span>
                    )}
                    {/* Review flag & confidence indicators */}
                    {hasReviewFlags && (
                        <span title={`${gst.review_flags.length} review flag(s)`}
                            style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: '#fbbf24', fontWeight: 700 }}>
                            <AlertTriangle size={12} />{gst.review_flags.length}
                        </span>
                    )}
                    {confLevel && (
                        <span style={{
                            fontSize: 11, fontWeight: 700,
                            color: confLevel === 'High' ? '#34d399' : confLevel === 'Low' ? '#f87171' : '#fbbf24'
                        }}>
                            {confLevel === 'High' ? '●' : confLevel === 'Low' ? '●' : '●'} {confLevel}
                        </span>
                    )}
                    <ConfidenceBar score={result.confidence_score} />
                </div>
                <ChevronDown size={16} className={`result-expand-icon ${expanded ? 'rotated' : ''}`} />
            </div>

            {/* ── Expanded body ── */}
            {expanded && (
                <div style={{
                    borderTop: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative'
                }} id={`result-body-${index}`}>
                    {/* Tab bar - Sticky to top of card while scrolling the main list */}
                    <div style={{
                        display: 'flex',
                        borderBottom: '1px solid var(--border-subtle)',
                        background: 'rgba(13, 15, 25, 0.98)',
                        position: 'sticky',
                        top: 0,
                        zIndex: 10,
                        backdropFilter: 'blur(12px)',
                        flexShrink: 0
                    }}>
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                id={`tab-${tab.id}-${index}`}
                                onClick={() => setActiveTab(tab.id)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 6,
                                    padding: '12px 18px', border: 'none', cursor: 'pointer',
                                    fontSize: 12, fontWeight: 600, fontFamily: 'var(--font-sans)',
                                    background: activeTab === tab.id ? 'rgba(99,102,241,0.1)' : 'transparent',
                                    color: activeTab === tab.id ? '#a5b4fc' : 'var(--text-muted)',
                                    borderBottom: activeTab === tab.id ? '2px solid var(--accent-primary)' : '2px solid transparent',
                                    transition: 'all 0.15s',
                                }}
                            >
                                {tab.icon}{tab.label}
                                {tab.id === 'gst' && hasReviewFlags && (
                                    <span style={{
                                        background: 'rgba(245,158,11,0.2)', color: '#fbbf24', borderRadius: 10,
                                        padding: '1px 6px', fontSize: 10, fontWeight: 800
                                    }}>
                                        {gst.review_flags.length}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Tab content area - No inner scroll, moves with main container */}
                    <div style={{
                        padding: 16,
                        width: '100%',
                        boxSizing: 'border-box',
                        flex: 1
                    }}>
                        {activeTab === 'gst'
                            ? <GSTConsultantPanel gst={gst} productName={productName} index={index} />
                            : activeTab === 'why'
                                ? <ClassificationRationalePanel rationale={rationale} classificationNotes={result.classification_notes} />
                                : <CustomsPanel customs={customs} hts={hts} sac={sac} />
                        }

                        {/* Classification notes only shown on customs tab now (rationale tab has its own) */}
                        {result.classification_notes && activeTab === 'customs' && (
                            <div style={{
                                marginTop: 12, padding: '10px 12px',
                                background: 'rgba(255,255,255,0.02)', borderRadius: 8, border: '1px solid var(--border-subtle)'
                            }}>
                                <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700, marginBottom: 4 }}>
                                    Agent Classification Notes
                                </div>
                                <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                                    {result.classification_notes}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
