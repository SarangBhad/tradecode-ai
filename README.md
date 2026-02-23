# TradeCode AI — Smart Customs Classification Agent

An AI-powered web application that analyzes product catalog data and automatically identifies **SAC codes** (Service Accounting Codes) and **HTS codes** (Harmonized Tariff Schedule), along with comprehensive customs information.

## 🚀 Features

- **AI-Powered Classification** — Uses OpenAI `gpt-4o-mini` to intelligently classify products
- **HTS Code Lookup** — Find 10-digit Harmonized Tariff Schedule codes for physical goods
- **SAC Code Finder** — Identify 6-digit Service Accounting Codes for GST compliance (India)
- **Full Customs Intelligence** — Duty rates, FTAs, trade restrictions, required documents, anti-dumping duties
- **Bulk Processing** — Upload CSV, Excel, JSON, or TXT files with hundreds of products
- **Manual Entry** — Type products one per line for quick lookups
- **Export** — Download results as CSV or JSON

## ⚙️ Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:5174](http://localhost:5174) in your browser

4. Enter your **OpenAI API Key** ([Get one here](https://platform.openai.com/api-keys))

## 🐳 Docker Deployment

You can containerize the application to run it on any machine without installing Node.js locally.

### 1. Using Docker Compose (Recommended)
```bash
# Build and start the container
docker-compose up -d --build
```
The app will be available at **[http://localhost:8080](http://localhost:8080)**.

### 2. Using plain Docker
```bash
# Build the image
docker build -t antigravity-ai .

# Run the container
docker run -d -p 8080:80 --name antigravity antigravity-ai
```

## 📁 Supported File Formats

| Format | Notes |
|--------|-------|
| `.csv` | Standard CSV with headers (name, description, category, sku, material, origin) |
| `.xlsx` / `.xls` | Excel files — first sheet used |
| `.json` | Array of product objects |
| `.txt` | One product/service name per line |

### CSV Format Example

```csv
name,description,category,sku,material,origin
Cotton T-Shirt,100% cotton casual t-shirt for men,Apparel,TSH-001,Cotton,India
Cloud CRM Software,Annual SaaS subscription for CRM,Software Services,CRM-SAAS,,USA
```

> A sample file is available at `public/sample_catalog.csv`

## 🔍 Classification Modes

| Mode | Behavior |
|------|----------|
| **Auto Detect** | AI determines if item is a good (HTS) or service (SAC) |
| **HTS Only** | Focus on physical goods classification |
| **SAC Only** | Focus on service accounting codes |
| **Find Both** | Always provide both codes where applicable |

## 📊 Output Fields

Each classified product includes:

- `HTS Code` — 10-digit code (e.g., `6109.10.0037`)
- `SAC Code` — 6-digit code (e.g., `998314`)
- Import Duty Rate
- Export Duty Rate
- Free Trade Agreements applicable
- Trade Restrictions & Licenses required
- Required Documents list
- Anti-Dumping Duties
- Country of Origin impact
- Regulatory notes (FDA, EPA, etc.)
- Confidence Score

## 🏗️ Project Structure

```
src/
  ├── components/
  │   ├── FileUploader.jsx    # Drag & drop file upload with preview
  │   └── ResultCard.jsx      # Expandable result display card
  ├── services/
  │   └── tradeCodeAgent.js   # Gemini AI agent + parsing + export utils
  ├── App.jsx                 # Main application
  └── index.css               # Complete design system
```

## ⚠️ Disclaimer

AI classifications are for guidance only. Always verify HTS and SAC codes with a licensed customs broker or compliance professional before use in official filings.
