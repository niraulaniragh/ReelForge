# ReelForge Landing Page

A complete landing page for selling AI video automation skill packs, with Stripe checkout integration.

## Features

- 🎨 Modern dark theme design
- 💳 Stripe checkout integration (one-time + subscriptions)
- 📱 Fully responsive
- 🔄 Monthly/Yearly billing toggle
- 📊 Plausible analytics ready
- 📄 Legal pages (Terms, Privacy, Refund)
- ✨ Demo mode for testing without Stripe

## Quick Start

### 1. Preview (Static)

Just open `index.html` in a browser, or:

```bash
cd ~/Projects/reelforge-landing
python3 -m http.server 8080
# Open http://localhost:8080
```

### 2. Full Setup with Stripe

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Stripe:**
   - Copy `.env.example` to `.env`
   - Add your Stripe keys from [Stripe Dashboard](https://dashboard.stripe.com/apikeys)
   - Create products in [Stripe Products](https://dashboard.stripe.com/products):
     - Starter Pack: $59 one-time
     - Autopilot: $399 one-time
   - Add the price IDs to `.env`

3. **Update the publishable key:**
   - Edit `checkout.js` line 8
   - Replace `pk_test_YOUR_STRIPE_PUBLISHABLE_KEY` with your key

4. **Run the server:**
   ```bash
   npm start
   # Open http://localhost:3000
   ```

5. **Set up webhooks (for production):**
   - Go to [Stripe Webhooks](https://dashboard.stripe.com/webhooks)
   - Add endpoint: `https://yourdomain.com/webhook`
   - Select events: `checkout.session.completed`, `customer.subscription.*`, `invoice.payment_failed`
   - Add the webhook secret to `.env`

## Project Structure

```
reelforge-landing/
├── index.html          # Main landing page
├── styles.css          # Main stylesheet
├── checkout.js         # Stripe checkout handler
├── server.js           # Express backend for Stripe
├── success.html        # Post-purchase page
├── terms.html          # Terms of Service
├── privacy.html        # Privacy Policy
├── refund.html         # Refund Policy
├── legal.css           # Legal pages styles
├── package.json        # Node.js dependencies
├── .env.example        # Environment variables template
└── README.md           # This file
```

## Pricing Structure

| Plan | Price | Type |
|------|-------|------|
| Starter Pack | $59 | One-time |
| Autopilot | $399 | One-time |

## Customization

### Change Branding
- Edit logo in `index.html` (search for `.logo-icon svg`)
- Update colors in `styles.css` (`:root` variables)
- Replace "ReelForge" with your brand name

### Change Pricing
1. Update prices in `index.html`
2. Update prices in `checkout.js` (demo modal)
3. Create matching products in Stripe Dashboard
4. Update `.env` with new price IDs

### Add Analytics
The site includes Plausible Analytics by default (privacy-friendly, no cookies). To use it:
1. Sign up at [plausible.io](https://plausible.io)
2. Add your domain
3. Update the `data-domain` in `index.html`

For Google Analytics, add your GA4 script to `index.html`.

## Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

### Netlify
1. Push to GitHub
2. Connect repo in Netlify
3. Set build command: (none)
4. Set publish directory: `.`
5. Add environment variables

### Traditional Hosting
Upload all files to your web server. For the backend:
1. Set up Node.js on your server
2. Configure environment variables
3. Run with PM2 or similar: `pm2 start server.js`

## Support

- Email: support@reelforge.ai
- Response time: Within 24 hours

## License

MIT License - feel free to use this template for your own products.
