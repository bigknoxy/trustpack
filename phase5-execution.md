# Phase 5: Operational Pilot Checklist

## Minimum Requirements (One Complete Run)

### 1. Intake Capture → Email (Manual)
- **Tool**: Formspree POST to email
- **Action**: Landing page form POSTs to Formspree → email
- **Status**: Partial - form ready, needs FORM_ID

### 2. Authorized Target Confirmation (Manual)
- **Tool**: Email reply
- **Action**: Reply to requester: "Confirming https://[url]. I'll scan within 24 hours."
- **Status**: Block - no Formspree ID yet

### 3. Manual ZAP Scan (Manual)
- **Tool**: OWASP ZAP Docker
- **Action**: `docker run -t owasp/zap2docker-stable zap-baseline.py -t [url]`
- **Status**: Ready - Docker available

### 4. Findings Summary (Manual)
- **Tool**: Copy/paste into report template
- **Action**: Fill trust-report-template.md with findings
- **Status**: Ready

### 5. PDF Generation (Semi-Auto)
- **Tool**: Bun script or print to PDF
- **Action**: Convert report markdown → PDF
- **Status**: TBD

### 6. Email Delivery (Manual)
- **Tool**: Gmail + Attachment
- **Action**: Send PDF with "REPLY YES for weekly scans $49/mo"
- **Status**: Ready

### 7. Upsell Email (Manual)
- **Tool**: Pre-written email template
- **Action**: Follow up in 24 hours if no reply
- **Status**: Ready

### 8. Lead Status Tracking (Manual)
- **Tool**: Google Sheet
- **Action**: Track requester, scan date, paid status, notes
- **Status**: TBD

## Fast Tool Choices (All Free/Minimal Cost)

| Function | Tool | Cost | Auto Later |
|----------|------|------|------------|
| Intake | Formspree → email | Free | Yes - API endpoint |
| ZAP | Docker owasp/zap2docker-stable | Free | Yes - Docker daemon |
| PDF | Bun script or browser print | Free | Yes - API conversion |
| Email | Gmail | Free | Yes - Resend API |
| Payments | Stripe Payment Link | 2.9% + $0.30 | Same |
| Hosting | Vercel | Free | Same |

## First Test Target

**httpbin.org** - Safe public endpoint for testing full flow:
- `curl https://httpbin.org/get` (no auth required)
- Goal: Test form→email→scan→report→delivery flow