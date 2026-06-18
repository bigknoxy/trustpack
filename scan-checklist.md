# TrustPack Manual Scan Checklist

## Pre-Scan Setup
- [ ] Confirm client-provided public API URL via email
- [ ] Verify scope: public endpoints only (no auth-required areas)
- [ ] Send confirmation: "We'll scan https://[url] within 24 hours"

## ZAP Scan Execution
- [ ] Launch OWASP ZAP quick scan (5-10 minutes)
   - **Docker command** (when registry available): `docker run --rm owasp/zap2docker-stable zap-cli quick-scan --self-contained --spider --ajax-spider --recursive --alert-level HIGH https://[target-url]`
   - **Alternative**: Use built-in scanner: `bun run lib/scan-cli.ts https://[target-url]`
- [ ] Review alerts by severity:
   - [ ] **High**: Authentication issues, injection, XSS, RCE
   - [ ] **Medium**: Insecure headers, info disclosure
   - [ ] **Low**: Cookie settings, verbose errors
- [ ] Export findings as concise report

## Report Preparation
- [ ] Generate PDF with: findings table, severity, remediation steps
- [ ] Add brief summary of top 3 practical risks
- [ ] Include scan date and scope for records

## Delivery
- [ ] Email PDF to client within 24 hours
- [ ] Include: "Want weekly scans? Reply YES and we'll invoice $49/mo"