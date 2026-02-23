import { useState, useCallback, useRef } from 'react';
import {
    Upload, FileText, X, CheckCircle, Package, AlertCircle
} from 'lucide-react';
import { parseCSVData } from '../services/tradeCodeAgent';
import * as XLSX from 'xlsx';

export default function FileUploader({ onProductsLoaded }) {
    const [isDragging, setIsDragging] = useState(false);
    const [uploadedFile, setUploadedFile] = useState(null);
    const [previewData, setPreviewData] = useState(null);
    const [error, setError] = useState('');
    const inputRef = useRef();

    const processFile = useCallback(async (file) => {
        setError('');
        const ext = file.name.split('.').pop()?.toLowerCase();

        try {
            let products = [];

            if (ext === 'csv') {
                const text = await file.text();
                products = parseCSVData(text);
            } else if (ext === 'xlsx' || ext === 'xls') {
                const buffer = await file.arrayBuffer();
                const wb = XLSX.read(buffer, { type: 'array' });
                const ws = wb.Sheets[wb.SheetNames[0]];
                const jsonData = XLSX.utils.sheet_to_json(ws, { defval: '' });
                // Normalize keys
                products = jsonData.map((row, idx) => {
                    const normalized = { id: `row_${idx + 1}` };
                    Object.entries(row).forEach(([key, val]) => {
                        const k = key.toLowerCase().trim();
                        if (['name', 'product name', 'product', 'title', 'item name'].includes(k)) normalized.name = String(val);
                        else if (['description', 'desc', 'details'].includes(k)) normalized.description = String(val);
                        else if (['category', 'type', 'cat'].includes(k)) normalized.category = String(val);
                        else if (['sku', 'code', 'part number'].includes(k)) normalized.sku = String(val);
                        else if (['material', 'composition'].includes(k)) normalized.material = String(val);
                        else if (['origin', 'country', 'country of origin'].includes(k)) normalized.origin = String(val);
                        else if (['price', 'cost'].includes(k)) normalized.price = String(val);
                        else normalized[k] = String(val);
                    });
                    if (!normalized.name) {
                        normalized.name = Object.values(normalized).find(v => v && v !== normalized.id) || `Product ${idx + 1}`;
                    }
                    return normalized;
                }).filter(p => p.name);
            } else if (ext === 'json') {
                const text = await file.text();
                const data = JSON.parse(text);
                products = Array.isArray(data) ? data : data.products || [data];
            } else {
                const text = await file.text();
                products = parseCSVData(text);
                if (products.length === 0) {
                    products = text.split('\n')
                        .filter(l => l.trim())
                        .map((l, i) => ({ id: `item_${i + 1}`, name: l.trim(), description: l.trim() }));
                }
            }

            if (products.length === 0) {
                setError('No products found in file. Please check the format.');
                return;
            }

            setUploadedFile({ name: file.name, size: file.size, count: products.length });
            setPreviewData(products.slice(0, 5));
            onProductsLoaded(products);
        } catch (err) {
            setError(`Failed to parse file: ${err.message}`);
        }
    }, [onProductsLoaded]);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) processFile(file);
    }, [processFile]);

    const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
    const handleDragLeave = () => setIsDragging(false);

    const handleFileInput = (e) => {
        const file = e.target.files[0];
        if (file) processFile(file);
    };

    const clearFile = () => {
        setUploadedFile(null);
        setPreviewData(null);
        setError('');
        onProductsLoaded([]);
        if (inputRef.current) inputRef.current.value = '';
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {!uploadedFile ? (
                <div
                    className={`dropzone ${isDragging ? 'active' : ''}`}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => inputRef.current?.click()}
                    id="file-dropzone"
                >
                    <input
                        ref={inputRef}
                        type="file"
                        accept=".csv,.xlsx,.xls,.json,.txt"
                        onChange={handleFileInput}
                        style={{ display: 'none' }}
                        id="file-input"
                    />
                    <div className="dropzone-icon">
                        <Upload size={24} />
                    </div>
                    <div className="dropzone-title">
                        {isDragging ? 'Drop your file here' : 'Upload Product Catalog'}
                    </div>
                    <div className="dropzone-subtitle">
                        Drag & drop or click to browse
                    </div>
                    <div className="dropzone-formats">
                        {['.csv', '.xlsx', '.json', '.txt'].map(fmt => (
                            <span key={fmt} className="format-badge">{fmt}</span>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="file-preview" id="file-preview">
                    <div className="file-icon">
                        <CheckCircle size={18} />
                    </div>
                    <div className="file-info">
                        <div className="file-name">{uploadedFile.name}</div>
                        <div className="file-meta">
                            {uploadedFile.count} products · {(uploadedFile.size / 1024).toFixed(1)} KB
                        </div>
                    </div>
                    <button className="file-remove-btn" onClick={clearFile} title="Remove file" id="remove-file-btn">
                        <X size={16} />
                    </button>
                </div>
            )}

            {error && (
                <div className="error-card">
                    <div className="error-icon"><AlertCircle size={16} /></div>
                    <div>
                        <div className="error-title">Parse Error</div>
                        <div className="error-msg">{error}</div>
                    </div>
                </div>
            )}

            {previewData && previewData.length > 0 && (
                <div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        Preview (first {previewData.length} rows)
                    </div>
                    <div className="product-preview">
                        <table className="preview-table">
                            <thead>
                                <tr>
                                    {Object.keys(previewData[0]).filter(k => k !== 'id').slice(0, 4).map(k => (
                                        <th key={k}>{k}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {previewData.map((row, i) => (
                                    <tr key={i}>
                                        {Object.entries(row).filter(([k]) => k !== 'id').slice(0, 4).map(([k, v]) => (
                                            <td key={k} title={String(v)}>{String(v).slice(0, 40)}{String(v).length > 40 ? '…' : ''}</td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
