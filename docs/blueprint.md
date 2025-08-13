# **App Name**: AgriSure AI

## Core Features:

- User Authentication: Secure user authentication with JWT, supporting roles for Farmer, Insurer, Buyer, and Admin. Includes signup, login/logout, and password reset.
- Media Capture & Upload: Mobile and web interface for uploading animal photos/videos with automatic metadata (GPS, date/time, farmer ID) and media compression. Cloud storage integration (Google Cloud Storage or AWS S3).
- AI-Powered Health Analysis: Uses the Gemini 2.5 Pro API via a FastAPI backend to perform animal facial recognition for unique ID assignment. Also detects injuries, parasites, and other health anomalies.
- Automated Micro-Insurance: AI generates reports and structures data to trigger insurance events using a tool. It sends alerts upon detection of serious conditions and initiates claim creation.
- Agri-Tracking Module: Tracking system for each animal including birth, sales, owner history, movements (GPS), and health events. Automatically generates traceability certificates.
- Multi-Actor Dashboards: Dashboard for Farmers, Insurers, and Buyers displaying animal health, alerts, insurance status, claims, and origin certificates, visualized with charts.
- Notifications & Alerts: Alert system using push notifications via Firebase Cloud Messaging and email alerts.

## Style Guidelines:

- Primary color: Soft sage green (#A8D07F), evoking nature, growth, and health.
- Background color: Light off-white (#F4F4F2), for a clean and calming backdrop.
- Accent color: Warm gold (#D4AF37), suggesting value, trust, and security, contrasting with the soft green.
- Headline font: 'Belleza' sans-serif, for an elegant style related to art and design; body text: 'Alegreya' serif, for longer texts.
- Clear and simple icons representing animal health status, insurance, and tracking data.
- Responsive design ensuring usability across desktop, tablet, and mobile devices.
- Subtle animations to highlight important information and guide user interactions.