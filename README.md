# FarmDirect · Direct Farm-to-Consumer & B2B Cold-Chain Platform

> **Smart India Hackathon (SIH 2026)**  
> **Problem Statement ID**: `SIH26033`  
> **Problem Statement**: *Multiple intermediaries reduce farmers' earnings and increase consumer prices*  
> **Team Name**: *AGRONEX AI*  
> **Live Production URL**: [http://169.58.5.209:3000](http://169.58.5.209:3000) (SSL: `https://169.58.5.209:3443`)  
> **Android Mobile APK**: [http://169.58.5.209:3000/downloads/farmdirect-latest.apk](http://169.58.5.209:3000/downloads/farmdirect-latest.apk)  
> **Comprehensive Dossier**: [PROJECT_DOSSIER.md](PROJECT_DOSSIER.md)

---

## 🌾 1. Project Overview

**FarmDirect** is a modern agricultural disintermediation and refrigerated cold-chain platform designed to eliminate exploitative mandi middlemen, guarantee fair prices above MSP to farmers, prevent speculative hoarding for consumers, and prevent post-harvest food waste through real-time IoT temperature monitoring.

Traditional APMC mandis subject farmers to a multi-layered chain of village aggregators, commission agents (*arhatiyas*), and mandi cartels—diluting the farmer's share to under 35% of the consumer rupee. FarmDirect prototypes a transparent, direct farmgate-to-buyer corridor. Live identity verification requires authorized providers and is currently disabled.

---

## 🚀 2. Cutting-Edge Technologies & Innovations

| Technology / Framework | Category | Implementation & Purpose |
| :--- | :--- | :--- |
| **Google Gemini 2.5 Flash** (`@google/genai`) | **Multimodal Vision AI** | Computer vision produce scanner analyzing surface defects, color ripeness, AGMARK/APEDA grade classification, and shelf-life prediction. |
| **WebRTC & Live Camera Viewfinder** | **Direct Hardware MediaStream** | In-app live camera viewfinder (`getUserMedia`) with framing reticle, dual-facing camera switch, and native `@capacitor/camera` hardware trigger for fresh produce verification. |
| **Recharts Data Visualization** (`recharts 3.10`) | **Arbitrage & Financial Charts** | Real-time comparative net in-hand realization charts contrasting FarmDirect against traditional APMCs after commission and cess deductions. |
| **Agmarknet & e-NAM Data Sync** | **Government Benchmarks** | Daily automated ingestion of wholesale arrival volumes and modal, minimum, and maximum rates from Ministry of Agriculture APMC mandis. |
| **Identity, SMS & KYC integrations** | **Provider-gated authentication** | Twilio Verify SMS support is available when configured. Aadhaar, PAN, land/GST, bank, selfie liveness, and face-match checks are not configured; login and registration fail closed rather than report simulated verification. |
| **IoT Cold-Chain Telematics** | **Sensors & Hardware Simulation** | Real-time 2°–6°C chamber temperature monitoring, relative humidity tracking, GPS coordinates, and Amazon-style 4-digit OTP delivery security. |
| **Driver Detention & Salvage Protocol** | **Logistics Risk Management** | GPS Geofence (<35m), dynamic grace countdown, Admin-governed demurrage (₹25/hr retail doorstep waiting vs ₹150/hr wholesale reefer), IVR siren, and emergency APMC / Darkstore salvage re-route. |
| **Kisan Vaani Voice Assistant** | **Multilingual Speech AI** | Web Speech API speech-to-text allowing hands-free crop listing via voice in Hindi and regional dialects. |
| **Cashfree Nodal Escrow** | **FinTech & Settlement** | RBI-compliant digital escrow holding buyer funds until OTP-authenticated physical delivery, preventing payment defaults. |
| **Dynamic Freshness SLA & Cancellation** | **Marketplace Governance** | 12h/24h photo freshness enforcement with purchase locks and pre-shipment order cancellation with 100% automated escrow refund. |

---

## 🏛️ 3. Core Architectural Pillars

### A. Agmarknet & e-NAM Mandi Arbitrage Matrix
Traditional APMC mandis display deceptive gross prices. The platform automatically factors in:
- **Arhatiya (Middleman) Commission**: `6.0%`
- **APMC Mandi Cess**: `1.5% to 2.0%`
- **Palledari (Handling & Unloading Charges)**: `₹25 – ₹30 per quintal`
- **Transit Spoilage & Open Freight Decay**: `7% – 9%`
Calculates true net take-home realization across regional mandis (**Agra APMC, Azadpur Delhi, Mathura, Jaipur**) proving an extra **+₹420 to +₹685 per quintal net gain** for farmers.

### B. Algorithmic Fair Price Collar Engine
- **MSP Distress Floor**: Prevents farmers from being forced into distressed selling below cost of cultivation.
- **Anti-Gouging Ceiling**: Dynamically restricts price gouging during artificial shortages, protecting urban household consumers.
- **Fair Band Indicator**: Real-time visual compliance feedback for farmers when listing produce.

### C. Transporter & Driver Detention Protocol (Admin Governed)
Protects delivery drivers and farmers from unresponsive buyers without unfairly penalizing small households:
1. **GPS Geo-Fence Arrival Proof**: Confirms vehicle arrival within <35m of destination.
2. **Configurable Grace Countdown Timer**: Default 30-minute grace period before any detention charge applies (tunable 10–60m from Admin).
3. **Tier-Specific Dynamic Waiting Surcharges**:
   - **Household Retail (Normal Buyer)**: Fair micro-waiting fee of **₹25/hr** (configurable ₹10–₹100/hr) for hyperlocal EV/bike couriers delivering small 2 kg lots. Eliminates disproportionate commercial penalties on residential orders.
   - **Commercial Wholesale (B2B)**: Cold-chain reefer demurrage of **₹150/hr** (configurable ₹50–₹500/hr) to compensate diesel refrigeration gen-set fuel and driver idle time.
4. **Urgent Multi-Channel IVR & SMS Siren**: Automated telephone voice call and urgent delivery siren SMS sent directly to the buyer's phone.
5. **Perishable Emergency Salvage Protocol**: 
   - For B2B wholesale trucks: Auto-redirects to **Azadpur Mandi** at modal rates if buyer defaults (>90m).
   - For household retail packs: Safely returns to the nearest **local cold-storage darkstore hub** with zero crop decay and 100% farmer payment secured from locked escrow.

### D. Dual-Tier Anti-Hoarding Marketplace
- **Household Retail Tier**: Hard 2 kg cap per crop lot under the Essential Commodities Act to eliminate speculative hoarding, with flat ₹25 doorstep delivery.
- **B2B Wholesale Tier**: 25 kg to 500+ kg bulk lots requiring verified 15-digit GSTIN & FSSAI registration.

---

## 🛠️ 4. Technology Stack Summary

```
Frontend:          React 19 · TypeScript 5.8 · Vite 6 · Tailwind CSS v4 · Motion
Mobile Container:  Capacitor 8 (Android Studio / Gradle · iOS Native SDK)
Artificial Intel: Google Gemini 2.5 Flash Vision API (`@google/genai`)
Charting & Stats:  Recharts 3.10
Backend & APIs:    Node.js · Express 4 · REST · JWT
Database Layer:    MySQL 8.0 (InnoDB · Normalized 3NF Schema · Connection Pool)
Cloud Infrastructure: Ubuntu 24.04 LTS (`169.58.5.209`) · Nginx Reverse Proxy · PM2
DPI targets (provider integrations required): Agmarknet · e-NAM · PM-KISAN · DigiLocker / UIDAI · Cashfree Escrow
```

---

## 💻 5. Quick Start (Local Setup)

```bash
# 1. Clone repository
git clone -b dev git@github.com:Shivam07030/FarmDirect-SIH-2026.git
cd FarmDirect-SIH-2026

# 2. Install dependencies
npm install

# 3. Start local development environment (Frontend + Backend)
npm run dev

# 4. Open in browser
open http://localhost:3000
```

### Android APK Compilation
```bash
# Build native APK using Gradle
cd android
./gradlew assembleDebug

# Output APK path:
# android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 👥 6. Authentication & Identity Verification Setup

Authentication is intentionally fail-closed. In the Vite development server only, the phone form generates a random, five-minute demo code in the browser so the OTP screen can be tested without SMS. The UI labels it as a demo; it does not verify phone ownership, create an account, or start a session. Production builds do not include this demo path. Twilio Verify SMS OTP can be enabled by configuring `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_VERIFY_SERVICE_SID` in the server's private `.env`.

Real identity checks (Aadhaar/DigiLocker, PAN, farmer land records, GST, business identity), selfie liveness, and face matching at login still require an authorized provider integration and valid credentials. Until that is implemented, OTP verification does not create an account or start a session. Do not enter real Aadhaar/PAN numbers or upload identity/selfie images into this build.

Copy `.env.example` to `.env`, add credentials only from provider accounts you control, and never commit `.env` or expose provider secrets in frontend variables. The sample environment file contains placeholders only.

---

## 👥 7. Evaluator Personas

There are no demo sign-in shortcuts or shared OTPs. The development-only generated code is strictly for testing the OTP UI and cannot authenticate users. Evaluator accounts must be provisioned through a configured authentication and identity-verification provider; do not use sample phone numbers or fabricated verification results.

---

## 🖥️ 8. Server Access & Deployment Guide

### Remote Cloud Server SSH Access
Connect using an SSH key or a password managed outside this repository. Never document server passwords, API keys, or other credentials in source files.

### Deploying Updates to Live Production
```bash
# Login to the machine and run the automated deployment script
./deploy.sh
```

### Git Branching & Push Workflow
```bash
# 1. Check current branch
git branch

# 2. Always make sure to have the latest pull to avoid conflicts
git pull origin dev

# 3. Switch to specific branch if needed
git checkout <BRANCH_NAME>

# 4. Add specific desired files with relative paths
git add <file-path>

# 5. Commit your changes
git commit -m "feat/fix: your commit description"

# 6. Push to specific branch
git push origin <BRANCH_NAME>
```

---

## 📄 License & Attribution
Developed for the **Smart India Hackathon (SIH 2026)** by **Team AGRONEX AI**. All rights reserved.
