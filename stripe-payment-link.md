# Stripe Payment Link Setup - TrustPack Pilot

## Product Configuration

**Product Name**: TrustPack Weekly Scan Pilot  
**Price**: $49 USD  
**Billing**: Monthly subscription  
**Notes**: Pilot program - cancel anytime

## Stripe Setup Steps

1. **Create Product**
   - Dashboard → Products → Add product
   - Name: "TrustPack Weekly Scan Pilot"
   - Description: "Weekly security scans of your public API endpoint"

2. **Create Price**
   - Pricing model: Standard
   - Amount: $4900 (cents)
   - Currency: USD
   - Recurring: Monthly (interval: month)

3. **Create Payment Link**
   - Products → Select "Weekly Scan Pilot"
   - After payment: Redirect to `/thanks?session_id={CHECKOUT_SESSION_ID}`
   - Upsell: Disable (keep simple for pilot)

4. **Form Fields** (collect for pilot setup)
   - Email (required)
   - Company Name (required)
   - Target URL (required)

5. **Activate Link**
   - Copy URL
   - Paste into follow-up emails manually