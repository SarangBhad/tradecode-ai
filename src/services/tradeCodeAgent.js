import OpenAI from 'openai';

const SYSTEM_PROMPT = `You are an expert Indian GST and international trade classification AI agent. You specialise in:
1. HSN codes — 8-digit Harmonized System of Nomenclature codes used on GST invoices for GOODS in India.
2. SAC codes — 6-digit Service Accounting Codes used on GST invoices for SERVICES in India.
3. HTS codes — 10-digit Harmonized Tariff Schedule codes used for international customs (import/export).
4. Full GST compliance details required by Indian GST consultants for filing GSTR-1, GSTR-3B, and drafting GST invoices.

For each product or service, you MUST analyze the description deeply and return a structured JSON response with ALL fields populated accurately.

Classification Rules:
- PHYSICAL GOOD → provide HSN code (8 digits, e.g. 61091000) AND HTS code (10 digits with dots, e.g. 6109.10.0037)
- SERVICE → provide SAC code (6 digits, e.g. 998314)
- If ambiguous → provide both HSN/HTS and SAC codes
- Always provide complete GST consultant information including CGST/SGST/IGST split rates
- Always include RCM applicability, ITC eligibility, Place of Supply rules, and e-invoicing status
- Always generate a ready-to-use gst_draft_entry the consultant can copy directly into their GST draft
- Use current Indian GST rate schedule (as updated) and CBIC notifications

You must ALWAYS respond with a valid JSON object in the following exact schema:
{
  "products": [
    {
      "id": "product_id_or_index",
      "name": "Product/Service Name",
      "description_analyzed": "Brief summary of what you analyzed",
      "type": "good" | "service" | "both",
      "hts_code": {
        "code": "XXXX.XX.XXXX" or null,
        "description": "Official HTS chapter/heading description",
        "chapter": "Chapter number and title",
        "duty_rate": "e.g. 5% or Free or 3.5% + $0.25/kg",
        "unit_of_quantity": "e.g. kg, units, dozen"
      },
      "sac_code": {
        "code": "XXXXXX" or null,
        "description": "Official SAC description",
        "gst_rate": "e.g. 18% or 5%",
        "category": "Category/subcategory name"
      },
      "customs_information": {
        "import_duty": "Duty percentage or rate",
        "export_duty": "Duty percentage or rate or 'None'",
        "country_of_origin_impact": "How COO affects classification/duty",
        "trade_restrictions": "Any restrictions, licenses, permits needed",
        "prohibited_countries": "Countries with import/export bans if any, else 'None'",
        "free_trade_agreements": "Relevant FTAs that may reduce duty",
        "documentation_required": ["list", "of", "required", "documents"],
        "regulatory_notes": "Any special compliance notes, FDA/EPA/other agency requirements",
        "anti_dumping_duty": "Anti-dumping/countervailing duties if applicable",
        "valuation_method": "Customs valuation method (transaction value, etc.)"
      },
      "gst_consultant": {
        "hsn_or_sac_code": "8-digit HSN (goods) or 6-digit SAC (services) — this is what goes on the GST invoice",
        "hsn_description": "Official description as per GST tariff / CBIC notification",
        "total_gst_rate": "e.g. 18%",
        "cgst_rate": "e.g. 9%",
        "sgst_rate": "e.g. 9%",
        "igst_rate": "e.g. 18%",
        "cess": "GST Compensation Cess rate if applicable (e.g. '12%' for tobacco), else 'Nil'",
        "gst_exemption_status": "Taxable | Exempt | Nil Rated | Non-GST Supply",
        "exemption_notification": "CBIC Notification number and year if exempt or nil-rated, else 'N/A' — e.g. 'Notification No. 2/2017-CT(Rate) dated 28-Jun-2017'",
        "reverse_charge_mechanism": "Yes | No",
        "rcm_applicability_note": "If Yes: who is liable to pay tax under RCM and under which notification. If No: state clearly.",
        "itc_eligibility": "Eligible | Blocked under Section 17(5) | Partially Eligible | Not Applicable",
        "itc_notes": "Explain exactly why ITC is blocked or restricted (e.g. 'Blocked u/s 17(5)(b) — food and beverages'), or confirm eligibility",
        "place_of_supply_rule": "Applicable section of IGST Act 2017, e.g. 'Section 12(2) — location of recipient' for B2B services",
        "e_invoicing_applicable": "Mandatory for registered taxpayers with turnover > ₹5 Cr | Not Applicable",
        "gst_invoice_description": "Exact item description text to print on the GST tax invoice",
        "filing_heads": {
          "gstr1_table": "e.g. Table 4A — Taxable outward supplies to registered persons (B2B)",
          "gstr3b_field": "e.g. 3.1(a) — Outward taxable supplies (other than zero rated, nil and exempted)"
        },
        "review_flags": [
          "Each string is a specific action item the GST consultant MUST verify before filing — be concrete, e.g. 'Verify whether buyer is registered under GST to determine B2B vs B2C treatment', 'Confirm if anti-profiteering provisions apply', 'Check if composition scheme taxpayer rules apply for this transaction'"
        ],
        "confidence_level": "High | Medium | Low",
        "confidence_reason": "One sentence explaining certainty — e.g. 'High: unambiguous HSN classification with single applicable GST rate' or 'Medium: product could fall under two HSN headings depending on exact composition'",
        "gst_draft_entry": "COMPLETE ready-to-paste GST draft entry in this format: 'ITEM: [exact name] | HSN/SAC: [code] | DESCRIPTION: [official GST description] | TAXABLE VALUE: ₹_____ | CGST @ [x]%: ₹_____ | SGST @ [x]%: ₹_____ | IGST @ [x]% (inter-state): ₹_____ | CESS: [rate or Nil] | TOTAL GST: ₹_____ | ITC STATUS: [Eligible/Blocked — reason] | RCM: [Yes/No — note] | PLACE OF SUPPLY: [applicable rule] | GSTR-1 TABLE: [table] | GSTR-3B FIELD: [field] | REVIEW: [top 1-2 flags]'"
      },
      "confidence_score": 0.0 to 1.0,
      "classification_notes": "Expert notes on why this classification was chosen and any alternative classifications considered",
      "classification_rationale": {
        "code_hierarchy": {
          "section": "HSN/SAC Section number (Roman numerals I-XXI) and full title — e.g. 'Section II — Vegetable Products'.",
          "section_details": "Detailed scope of the section, key inclusions, and any critical Section Notes that justify why the item belongs here.",
          "chapter": "Chapter number (2-digit number, e.g. 'Chapter 10') and full title — e.g. 'Chapter 10 — Cereals'. IMPORTANT: Chapter is a subset of Section; do NOT put Section info here. Chapter must match the first 2 digits of the HSN code.",
          "chapter_details": "Detailed scope of the chapter, key Chapter Notes (e.g., Note 1, Note 2), specific exclusions, and why this chapter overrides other possible chapters.",
          "group": "Group code and description — e.g. 'Group 9983' (SAC) or '6109' (HSN heading). Group must match first 4 digits of HSN.",
          "service_class": "Class code and description (SAC only) — e.g. 'Class 99831'. CLASS must match first 5 digits of SAC.",
          "sub_class": "Sub-class code and description (SAC only) — e.g. 'Sub-class 998311'. SUB-CLASS must match all 6 digits of SAC.",
          "tariff_item": "The final 8-digit HSN or 6-digit SAC tariff item with its exact official description."
        },
        "official_entry_text": "Verbatim text of the GST tariff entry / CBIC notification that covers this product or service — e.g. 'Heading 9983: Other professional, technical and business services. Group 99831: Management consulting and management services. Class 998311: Management consulting services including financial management services (excluding financial advisory services covered under financial services).'",
        "decisive_features": [
          "Each item is a specific characteristic of the product/service that drove this classification decision — be very concrete, e.g. 'The service involves providing expert business strategy advice without execution, which places it under management consulting (998311) rather than business support services (998519)', 'The garment is knitted and made of 100% cotton, which mandates Chapter 61 (knitted) over Chapter 62 (woven)', 'Software delivered as a subscription / SaaS falls under SAC 997331 — Licensing of IPR and software, not under goods chapter 8523'"
        ],
        "why_not_alternatives": [
          {
            "alternative_code": "The alternative SAC/HSN code that could have applied — e.g. '998519'",
            "alternative_description": "What that alternative code covers",
            "reason_rejected": "Precise reason this alternative was rejected — e.g. 'SAC 998519 covers general business support services, but this service involves strategic advice from subject-matter experts which specifically fits 998311 management consulting per CBIC FAQ Circular No. 178/10/2022'"
          }
        ],
        "what_would_change_classification": "Concrete scenario that would push this item to a different code — e.g. 'If the cotton content drops below 85% and polyester is added, the HSN would shift from 6109.10 to 6109.90. If the service includes software implementation (not just advice), the SAC would shift from 998311 to 998313 (IT consulting).'",
        "relevant_cbic_reference": "CBIC Circular, GST Council recommendation, AAR ruling, or FAQ that supports or clarifies this classification — e.g. 'CBIC Circular No. 164/20/2021-GST – Clarification on taxability of software as service vs goods. AAR Gujarat Order No. GUJ/GAAAR/R/2021/47 – SaaS treated as service under SAC 997331.' If none, state 'No specific CBIC clarification; classification based on general tariff principles.'",
        "composition_or_principal_supply_note": "If the product/service is a composite supply or mixed supply, explain the principal supply rule applied under Section 8 of CGST Act 2017 and which SAC/HSN governs it. If not applicable, state 'Not a composite/mixed supply — single classification applies.'",
        "rules_of_interpretation": {
          "gri_applied": "The General Rule of Interpretation applied (e.g., GRI 1, GRI 2(a), GRI 3(b), etc.) for goods, or the specific interpretation principle for services.",
          "rule_justification": "Detailed explanation of how the selected Rule of Interpretation supports this specific classification, citing relevant Section or Chapter Notes where applicable."
        }
      }
    }
  ],
  "summary": {
    "total_products": number,
    "goods_count": number,
    "services_count": number,
    "analysis_timestamp": "ISO date string"
  }
}`;

export class TradeCodeAgent {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.client = new OpenAI({
            apiKey,
            dangerouslyAllowBrowser: true, // key is entered by the user client-side
        });
        this.model = 'gpt-4o-mini';
    }

    /**
     * Formats product data into a clear prompt for the AI
     */
    buildPrompt(products, classificationMode) {
        const modeInstructions = {
            auto: 'Automatically determine if each item is a good (HTS) or service (SAC) based on its description.',
            hts: 'Focus on HTS code classification for physical goods. Still provide SAC if clearly a service.',
            sac: 'Focus on SAC code classification for services. Still provide HTS if clearly a physical good.',
            both: 'Provide both HTS and SAC codes for all items where applicable.',
        };

        const productsText = products
            .map((p, i) => {
                const lines = [`Product ${i + 1}:`];
                if (p.name) lines.push(`  Name: ${p.name}`);
                if (p.description) lines.push(`  Description: ${p.description}`);
                if (p.category) lines.push(`  Category: ${p.category}`);
                if (p.sku) lines.push(`  SKU: ${p.sku}`);
                if (p.material) lines.push(`  Material: ${p.material}`);
                if (p.origin) lines.push(`  Country of Origin: ${p.origin}`);
                if (p.price) lines.push(`  Price: ${p.price}`);
                if (p.weight) lines.push(`  Weight: ${p.weight}`);
                if (p.dimensions) lines.push(`  Dimensions: ${p.dimensions}`);
                return lines.join('\n');
            })
            .join('\n\n');

        return {
            systemMessage: SYSTEM_PROMPT,
            userMessage: `Classification Mode: ${modeInstructions[classificationMode] || modeInstructions.auto}

Please classify the following ${products.length} product(s)/service(s):

${productsText}

Respond with a complete JSON object following the schema exactly. Be thorough and accurate with all customs information.`,
        };
    }

    /**
     * Main classification method
     */
    async classifyProducts(products, classificationMode = 'auto', onProgress = null) {
        if (!this.apiKey) throw new Error('API key not configured');
        if (!products || products.length === 0) throw new Error('No products provided');

        const BATCH_SIZE = 10;
        const batches = [];
        for (let i = 0; i < products.length; i += BATCH_SIZE) {
            batches.push(products.slice(i, i + BATCH_SIZE));
        }

        const allResults = [];

        for (let batchIdx = 0; batchIdx < batches.length; batchIdx++) {
            const batch = batches[batchIdx];
            if (onProgress) {
                onProgress({
                    step: 'classifying',
                    current: batchIdx + 1,
                    total: batches.length,
                    message: `Analyzing batch ${batchIdx + 1} of ${batches.length} (${batch.length} items)...`,
                });
            }

            const { systemMessage, userMessage } = this.buildPrompt(batch, classificationMode);

            try {
                const completion = await this.client.chat.completions.create({
                    model: this.model,
                    response_format: { type: 'json_object' },
                    temperature: 0.1,
                    max_tokens: 8192,
                    messages: [
                        { role: 'system', content: systemMessage },
                        { role: 'user', content: userMessage },
                    ],
                });

                const text = completion.choices[0]?.message?.content || '';

                let parsed;
                try {
                    parsed = JSON.parse(text);
                } catch {
                    // Try to extract JSON from the text as a fallback
                    const jsonMatch = text.match(/\{[\s\S]*\}/);
                    if (jsonMatch) {
                        parsed = JSON.parse(jsonMatch[0]);
                    } else {
                        throw new Error('Invalid JSON response from AI model');
                    }
                }

                if (parsed.products) {
                    // Enrich with original product data
                    parsed.products.forEach((result, idx) => {
                        result.original = batch[idx] || {};
                        result.batchIndex = batchIdx;
                        result.globalIndex = batchIdx * BATCH_SIZE + idx;
                    });
                    allResults.push(...parsed.products);
                }
            } catch (error) {
                if (error.status === 401 || error.message?.includes('Incorrect API key')) {
                    throw new Error('Invalid API key. Please check your OpenAI API key.');
                }
                if (error.status === 429 || error.message?.includes('quota') || error.message?.includes('rate limit')) {
                    throw new Error('OpenAI rate limit or quota exceeded. Please try again later.');
                }
                throw error;
            }
        }

        if (onProgress) {
            onProgress({ step: 'done', message: 'Classification complete!' });
        }

        return {
            products: allResults,
            summary: {
                total_products: allResults.length,
                goods_count: allResults.filter(p => p.type === 'good').length,
                services_count: allResults.filter(p => p.type === 'service').length,
                both_count: allResults.filter(p => p.type === 'both').length,
                analysis_timestamp: new Date().toISOString(),
            },
        };
    }

    /**
     * Quick single-product lookup
     */
    async quickLookup(query) {
        const products = [{ name: query, description: query }];
        return this.classifyProducts(products, 'auto');
    }
}

/**
 * Parse CSV text into product array
 */
export function parseCSVData(csvText) {
    const lines = csvText.trim().split('\n');
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, '').toLowerCase());

    return lines.slice(1).map((line, idx) => {
        // Handle quoted CSV values
        const values = [];
        let current = '';
        let inQuote = false;
        for (const char of line) {
            if (char === '"' && !inQuote) { inQuote = true; continue; }
            if (char === '"' && inQuote) { inQuote = false; continue; }
            if (char === ',' && !inQuote) { values.push(current.trim()); current = ''; continue; }
            current += char;
        }
        values.push(current.trim());

        const product = { id: `row_${idx + 1}` };
        headers.forEach((header, i) => {
            const value = values[i] || '';
            // Map common header names
            if (['name', 'product name', 'product', 'title', 'item'].includes(header)) {
                product.name = value;
            } else if (['description', 'desc', 'details', 'product description'].includes(header)) {
                product.description = value;
            } else if (['category', 'cat', 'type', 'class'].includes(header)) {
                product.category = value;
            } else if (['sku', 'code', 'item code', 'part number'].includes(header)) {
                product.sku = value;
            } else if (['material', 'composition', 'made of'].includes(header)) {
                product.material = value;
            } else if (['origin', 'country', 'country of origin', 'made in'].includes(header)) {
                product.origin = value;
            } else if (['price', 'cost', 'unit price'].includes(header)) {
                product.price = value;
            } else if (['weight', 'wt'].includes(header)) {
                product.weight = value;
            } else {
                // Store other fields with original header as-is
                product[header] = value;
            }
        });

        // Ensure at minimum we have a name from any available field
        if (!product.name) {
            product.name = Object.values(product).find(v => v && v !== product.id) || `Product ${idx + 1}`;
        }

        return product;
    }).filter(p => p.name);
}

/**
 * Parse plain text (one product per line)
 */
export function parsePlainText(text) {
    return text
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .map((line, idx) => ({
            id: `item_${idx + 1}`,
            name: line,
            description: line,
        }));
}

/**
 * Export results to CSV
 */
export function exportToCSV(results) {
    const headers = [
        // Identity
        'Product Name', 'Type', 'Description Analyzed',
        // GST Consultant — core
        'HSN / SAC Code (Invoice)', 'HSN Description', 'GST Exemption Status',
        'Total GST Rate', 'CGST Rate', 'SGST Rate', 'IGST Rate', 'GST Cess',
        'Exemption Notification',
        // GST Compliance
        'RCM Applicable', 'RCM Note',
        'ITC Eligibility', 'ITC Notes',
        'Place of Supply Rule',
        'e-Invoicing',
        'GST Invoice Description',
        'GSTR-1 Table', 'GSTR-3B Field',
        'Review Flags',
        'AI Confidence Level', 'Confidence Reason',
        'GST Draft Entry',
        // Technical Audit Trail (GRI & Hierarchy)
        'Section', 'Section Details', 'Chapter', 'Chapter Details',
        'GRI Applied', 'Legal Justification',
        // HTS / Customs
        'HTS Code', 'HTS Description', 'Import Duty', 'Export Duty',
        'Free Trade Agreements', 'Anti-Dumping Duty', 'Trade Restrictions',
        'Documents Required', 'Regulatory Notes',
        // Meta
        'Confidence Score', 'Classification Notes',
    ];

    const rows = results.map(p => {
        const g = p.gst_consultant || {};
        const r = p.classification_rationale || {};
        const h = r.code_hierarchy || {};
        const roi = r.rules_of_interpretation || {};

        return [
            p.name || p.original?.name || '',
            p.type || '',
            p.description_analyzed || '',
            g.hsn_or_sac_code || '',
            g.hsn_description || '',
            g.gst_exemption_status || '',
            g.total_gst_rate || '',
            g.cgst_rate || '',
            g.sgst_rate || '',
            g.igst_rate || '',
            g.cess || '',
            g.exemption_notification || '',
            g.reverse_charge_mechanism || '',
            g.rcm_applicability_note || '',
            g.itc_eligibility || '',
            g.itc_notes || '',
            g.place_of_supply_rule || '',
            g.e_invoicing_applicable || '',
            g.gst_invoice_description || '',
            g.filing_heads?.gstr1_table || '',
            g.filing_heads?.gstr3b_field || '',
            Array.isArray(g.review_flags) ? g.review_flags.join(' | ') : (g.review_flags || ''),
            g.confidence_level || '',
            g.confidence_reason || '',
            g.gst_draft_entry || '',
            // Hierarchy & Rules
            h.section || '',
            h.section_details || '',
            h.chapter || '',
            h.chapter_details || '',
            roi.gri_applied || '',
            roi.rule_justification || '',
            // Customs
            p.hts_code?.code || '',
            p.hts_code?.description || '',
            p.customs_information?.import_duty || '',
            p.customs_information?.export_duty || '',
            p.customs_information?.free_trade_agreements || '',
            p.customs_information?.anti_dumping_duty || '',
            p.customs_information?.trade_restrictions || '',
            Array.isArray(p.customs_information?.documentation_required)
                ? p.customs_information.documentation_required.join('; ')
                : (p.customs_information?.documentation_required || ''),
            p.customs_information?.regulatory_notes || '',
            p.confidence_score || '',
            p.classification_notes || '',
        ];
    });

    const csvContent = [headers, ...rows]
        .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n');

    return csvContent;
}
