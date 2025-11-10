# 🔔 El Malak Notification Dashboard

A beautiful, Arabic-RTL notification dashboard for managing FCM push notifications to church servants. Built with Next.js 15, TypeScript, Tailwind CSS, Firebase Admin SDK, and Notion API.

## ✨ Features

- 🔐 **Secure Authentication**: Password-protected access with session management
- 📱 **FCM Integration**: Send notifications via Firebase Cloud Messaging
- 🎯 **Smart Targeting**: 
  - Broadcast to all servants
  - Target specific sectors
  - Send to individual servants
- 📊 **Notion Integration**: Fetch servants and sectors data from your Notion workspace
- 🕐 **Scheduling Support**: Ready for scheduled notifications (implementation pending)
- 🌐 **Arabic RTL**: Beautiful right-to-left interface in Arabic
- ⚡ **Modern UI**: Gradient designs, smooth transitions, and responsive layout

## 🚀 Quick Start

### 1. Environment Setup

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cd elmalak
cp .env.example .env.local
```

### 2. Generate Admin Password Hash

```bash
node -e "console.log(require('bcryptjs').hashSync('YOUR_PASSWORD', 10))"
```

Copy the output to `ADMIN_PASSWORD_HASH` in `.env.local`.

### 3. Generate Session Secret

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output to `SESSION_SECRET` in `.env.local`.

### 4. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Navigate to Project Settings → Service Accounts
4. Click "Generate New Private Key"
5. Copy the credentials to your `.env.local`:
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_PRIVATE_KEY` (keep the `\n` characters as-is)
   - `FIREBASE_CLIENT_EMAIL`

### 5. Notion Setup

1. Go to [Notion Integrations](https://www.notion.so/my-integrations)
2. Create a new integration
3. Copy the "Internal Integration Token" to `NOTION_API_KEY`
4. Share your Servants (الخدام) and Sectors (القطاعات) databases with the integration
5. The database IDs are already pre-filled from the workspace analysis

### 6. Install & Run

```bash
pnpm install
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
elmalak/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts      # Login API
│   │   │   │   └── logout/route.ts     # Logout API
│   │   │   ├── notion/
│   │   │   │   ├── servants/route.ts   # Fetch servants from Notion
│   │   │   │   └── sectors/route.ts    # Fetch sectors from Notion
│   │   │   └── notifications/
│   │   │       └── send/route.ts       # Send FCM notifications
│   │   ├── login/page.tsx              # Login page
│   │   ├── dashboard/page.tsx          # Main dashboard
│   │   └── page.tsx                    # Root redirect
│   ├── lib/
│   │   ├── firebase-admin.ts           # Firebase Admin SDK setup
│   │   └── notion.ts                   # Notion client setup
│   └── middleware.ts                   # Auth middleware
└── .env.local                          # Environment variables (not in git)
```

## 🎯 How It Works

### Authentication Flow
1. User enters password on login page
2. Password is verified against bcrypt hash
3. Session cookie is set
4. Middleware protects dashboard routes

### Notification Flow
1. Admin composes notification in dashboard
2. Selects target (all/sector/servant)
3. Dashboard fetches Notion data for dropdowns
4. Sends to `/api/notifications/send`
5. Backend calls FCM Admin SDK
6. FCM delivers to subscribed devices via topics

### Topic Structure
- `all_servants` - Broadcast to everyone
- `sector_{id}` - Target specific sector
- `servant_{id}` - Target individual servant

## 🔧 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `FIREBASE_PROJECT_ID` | Firebase project ID | ✅ |
| `FIREBASE_PRIVATE_KEY` | Firebase service account private key | ✅ |
| `FIREBASE_CLIENT_EMAIL` | Firebase service account email | ✅ |
| `NOTION_API_KEY` | Notion integration token | ✅ |
| `NOTION_SERVANTS_DB_ID` | Servants database ID (pre-filled) | ✅ |
| `NOTION_SECTORS_DB_ID` | Sectors database ID (pre-filled) | ✅ |
| `ADMIN_PASSWORD_HASH` | Bcrypt hash of admin password | ✅ |
| `SESSION_SECRET` | Random secret for session signing | ✅ |

## 📱 Client App Requirements

For the notification system to work, your Flutter/React Native app needs to:

1. Initialize FCM and get device token
2. Subscribe to relevant topics:
   ```javascript
   // All servants
   await messaging.subscribeToTopic('all_servants');
   
   // Specific sector (e.g., sector_123)
   await messaging.subscribeToTopic(`sector_${sectorId}`);
   
   // Specific servant (e.g., servant_456)
   await messaging.subscribeToTopic(`servant_${servantId}`);
   ```

3. Handle incoming notifications
4. Optionally send read receipts back to analytics endpoint

## 🎨 UI Features

- ✅ Beautiful gradient designs (blue → purple)
- ✅ Smooth transitions and hover effects
- ✅ Loading states with spinners
- ✅ Success/error toast messages
- ✅ Fully responsive design
- ✅ Arabic RTL layout
- ✅ Accessible form controls
- ✅ Auto-dismissing success messages

## 🔮 Future Enhancements

- [ ] Implement notification scheduling with job queue
- [ ] Add notification history/audit log
- [ ] Analytics dashboard (delivered/read counts)
- [ ] Template management system
- [ ] Segment builder for custom targeting
- [ ] Batch sending with rate limiting
- [ ] Rich notifications with images/actions
- [ ] Multi-language support

## 🛡️ Security

- ✅ Password hashing with bcrypt
- ✅ HTTP-only session cookies
- ✅ Middleware route protection
- ✅ Input validation on API routes
- ✅ CORS protection
- ✅ Environment variable security

## 📝 License

© 2025 El Malak Church Service Management System

---

**Built with ❤️ for El Malak Church**
