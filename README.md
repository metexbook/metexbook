MetexBook — Trading Journal & FX Terminal

Domain: https://metexbook.com
Tagline: Trade • Track • Analyze • Grow

Overview

MetexBook is a web and mobile (PWA / Android TWA) trading platform designed for Forex, Gold (XAUUSD), and Crypto (BTCUSD) traders. It combines an institutional trading journal, TradingView-powered Bar Replay backtesting, a risk-free live demo execution desk, and AI-driven performance analytics.

Core Modules

• Landing & Onboarding (index.html): Product showcase, live market ticker strip, and PWA install triggers.
• Authentication & Splash (auth.html): Google OAuth, Mobile SMS OTP, Email OTP, and Password login synced with Supabase.
• Live Terminal & Journal (dashboard.html): Trade logging with chart screenshot paste, Bar Replay simulator, $1M demo account, prop-firm drawdown guard, economic news alerts, and shareable P&L cards.
• PWA & Android App (manifest.json, sw.js, .well-known/assetlinks.json): Offline service worker caching, background red-folder news notifications, and Digital Asset Links verification for Android.
• Compliance (privacy.html): Official privacy policy and financial risk disclosure.

Deployment

• Repository: Private GitHub repository
• Hosting & CDN: Cloudflare Pages (metexbook.com)
• Backend & Auth: Supabase + Google Cloud OAuth + EmailJS
