# ReelForge

AI-powered viral reel creation platform. Create viral 3D explainer videos automatically.

## Features

- 🎬 AI-powered video script generation
- 🔥 Viral trend detection
- 🗣️ Voice generation (ElevenLabs integration ready)
- 📱 Auto-publishing to social platforms
- 💳 Stripe subscription payments
- 👤 User authentication & dashboard

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up the database

```bash
npm run setup
```

This creates a SQLite database with sample data and a demo user:
- Email: `demo@reelforge.ai`
- Password: `demo123`

### 3. Configure environment

Copy `.env.example` to `.env` and fill in your keys:

```bash
cp .env.example .env
```

Required for payments:
- `STRIPE_SECRET_KEY` - Get from [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys)
- `STRIPE_PUBLISHABLE_KEY` - Same location
- `STRIPE_WEBHOOK_SECRET` - Create a webhook in Stripe

### 4. Start the server

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

Visit `http://localhost:3000`

## Project Structure

```
reelforge/
├── public/           # Frontend files
│   ├── index.html    # Landing page
│   ├── dashboard.html # User dashboard
│   ├── styles.css    # Main styles
│   ├── app.js        # Landing page JS
│   └── dashboard.js  # Dashboard JS
├── data/             # SQLite database
├── server.js         # Express API server
├── setup-db.js       # Database setup script
├── package.json
└── .env              # Environment variables
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Reels
- `GET /api/reels` - List user's reels
- `GET /api/reels/:id` - Get single reel
- `POST /api/reels` - Create new reel
- `DELETE /api/reels/:id` - Delete reel

### Other
- `GET /api/trending` - Get trending topics
- `GET /api/stats` - Get user statistics
- `GET /api/pricing` - Get pricing info

### Payments (Stripe)
- `POST /api/create-checkout-session` - Start checkout
- `POST /api/create-portal-session` - Open billing portal
- `POST /api/webhook` - Stripe webhook handler

## Stripe Setup

1. Create a [Stripe account](https://stripe.com)
2. Go to Developers > API Keys and copy your test keys
3. Create Products in Stripe Dashboard:
   - Creator Monthly ($19/mo)
   - Creator Yearly ($144/yr)
   - Pro Monthly ($49/mo)
   - Pro Yearly ($348/yr)
   - Autopilot Monthly ($79/mo)
   - Autopilot Yearly ($588/yr)
4. Copy the Price IDs to your `.env` file
5. Set up a webhook pointing to `/api/webhook` with events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`

## Deployment

### Railway (Recommended)

1. Push to GitHub
2. Connect repo to [Railway](https://railway.app)
3. Add environment variables
4. Deploy!

### Render

1. Create new Web Service
2. Connect GitHub repo
3. Build command: `npm install && npm run setup`
4. Start command: `npm start`
5. Add environment variables

### Manual VPS

```bash
git clone https://github.com/yourusername/reelforge.git
cd reelforge
npm install
npm run setup
NODE_ENV=production npm start
```

Use PM2 or systemd to keep it running.

## Option B: Real AI Integration

To add real AI features, you'll need:

1. **Claude API** (script generation)
   - Get API key from [Anthropic](https://console.anthropic.com)
   - Add to `.env` as `CLAUDE_API_KEY`

2. **ElevenLabs** (voice generation)
   - Get API key from [ElevenLabs](https://elevenlabs.io)
   - Add to `.env` as `ELEVENLABS_API_KEY`

3. **Video Rendering**
   - Integrate [Remotion](https://remotion.dev) for programmatic video
   - Or use external service like Creatomate

## License

MIT
