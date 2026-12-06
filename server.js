/**
 * ReelForge Server
 * Full-stack Express application with authentication, payments, and API
 * Uses JSON file storage (no native dependencies)
 */

require('dotenv').config();

const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const Stripe = require('stripe');
const Anthropic = require('@anthropic-ai/sdk');
const { ElevenLabsClient } = require('@elevenlabs/elevenlabs-js');

// Initialize Express
const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// JSON File Database
// ============================================
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize database
function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    }
  } catch (error) {
    console.error('Error loading database:', error);
  }
  
  // Return default structure
  return {
    users: [],
    reels: [],
    trendingTopics: [
      { id: 1, title: 'Why airplane windows have tiny holes', category: 'Science', avgViews: 4200000, trendScore: 95 },
      { id: 2, title: 'How noise-canceling headphones work', category: 'Tech', avgViews: 2800000, trendScore: 88 },
      { id: 3, title: 'The science behind ASMR tingles', category: 'Psychology', avgViews: 1900000, trendScore: 82 },
      { id: 4, title: 'Why ice is slippery', category: 'Science', avgViews: 1500000, trendScore: 78 },
      { id: 5, title: 'How QR codes store data', category: 'Tech', avgViews: 1200000, trendScore: 75 },
      { id: 6, title: 'Why we get goosebumps', category: 'Biology', avgViews: 980000, trendScore: 72 },
      { id: 7, title: 'How touchscreens know where you tap', category: 'Tech', avgViews: 850000, trendScore: 70 },
      { id: 8, title: 'Why the sky is blue', category: 'Science', avgViews: 2100000, trendScore: 85 },
      { id: 9, title: 'How WiFi works through walls', category: 'Tech', avgViews: 1600000, trendScore: 80 },
      { id: 10, title: 'Why cats always land on their feet', category: 'Animals', avgViews: 3200000, trendScore: 90 }
    ]
  };
}

function saveDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error saving database:', error);
  }
}

let db = loadDB();
// Save initial data if new
if (db.users.length === 0) {
  saveDB(db);
}

// Initialize Stripe
const stripe = process.env.STRIPE_SECRET_KEY?.startsWith('sk_') 
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

if (!stripe) {
  console.warn('⚠️  Stripe not configured. Payment features disabled.');
}

// Initialize Claude AI
const anthropic = process.env.CLAUDE_API_KEY 
  ? new Anthropic({ apiKey: process.env.CLAUDE_API_KEY })
  : null;

if (!anthropic) {
  console.warn('⚠️  Claude API not configured. Using mock scripts.');
}

// Initialize ElevenLabs
const elevenlabs = process.env.ELEVENLABS_API_KEY
  ? new ElevenLabsClient({ apiKey: process.env.ELEVENLABS_API_KEY })
  : null;

if (!elevenlabs) {
  console.warn('⚠️  ElevenLabs API not configured. Voice generation disabled.');
}

// ============================================
// Middleware
// ============================================

// Security headers (relaxed for development)
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));

// CORS
app.use(cors({
  origin: process.env.APP_URL || 'http://localhost:3000',
  credentials: true
}));

// Parse JSON (except for Stripe webhooks)
app.use((req, res, next) => {
  if (req.originalUrl === '/api/webhook') {
    next();
  } else {
    express.json()(req, res, next);
  }
});

app.use(express.urlencoded({ extended: true }));

// Sessions
const isProduction = process.env.NODE_ENV === 'production' || process.env.RAILWAY_ENVIRONMENT;

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to false - Railway handles HTTPS at proxy level
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  }
}));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Request logging
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  }
  next();
});

// ============================================
// Auth Middleware
// ============================================

function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

function getUserById(id) {
  return db.users.find(u => u.id === id);
}

function getUserByEmail(email) {
  return db.users.find(u => u.email === email.toLowerCase());
}

// ============================================
// API Routes: Authentication
// ============================================

// Sign Up
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // Validation
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    // Check if user exists
    const existing = getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const user = {
      id: uuidv4(),
      email: email.toLowerCase(),
      passwordHash,
      name,
      plan: 'trial',
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      reelsRemaining: 3,
      reelsTotal: 0,
      trialEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      subscriptionEndsAt: null,
      createdAt: new Date().toISOString()
    };

    // Create Stripe customer if configured
    if (stripe) {
      try {
        const customer = await stripe.customers.create({
          email: user.email,
          name: user.name,
          metadata: { userId: user.id }
        });
        user.stripeCustomerId = customer.id;
      } catch (stripeError) {
        console.error('Stripe customer creation failed:', stripeError.message);
      }
    }

    db.users.push(user);
    saveDB(db);

    // Set session
    req.session.userId = user.id;

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan,
        reelsRemaining: user.reelsRemaining,
        trialEndsAt: user.trialEndsAt
      }
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Set session
    req.session.userId = user.id;

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan,
        reelsRemaining: user.reelsRemaining,
        reelsTotal: user.reelsTotal,
        trialEndsAt: user.trialEndsAt,
        subscriptionEndsAt: user.subscriptionEndsAt
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// Get current user
app.get('/api/auth/me', requireAuth, (req, res) => {
  const user = getUserById(req.session.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  // Check trial status
  let plan = user.plan;
  if (plan === 'trial' && new Date(user.trialEndsAt) < new Date()) {
    plan = 'expired';
  }

  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      plan: plan,
      reelsRemaining: user.reelsRemaining,
      reelsTotal: user.reelsTotal,
      trialEndsAt: user.trialEndsAt,
      subscriptionEndsAt: user.subscriptionEndsAt
    }
  });
});

// Update profile
app.post('/api/auth/update', requireAuth, (req, res) => {
  const { name } = req.body;
  
  if (!name || name.trim().length === 0) {
    return res.status(400).json({ error: 'Name is required' });
  }

  const userIndex = db.users.findIndex(u => u.id === req.session.userId);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  db.users[userIndex].name = name.trim();
  saveDB(db);

  res.json({ success: true });
});

// Delete account
app.delete('/api/auth/delete', requireAuth, (req, res) => {
  const userId = req.session.userId;
  
  // Delete user's reels
  db.reels = db.reels.filter(r => r.userId !== userId);
  
  // Delete user
  db.users = db.users.filter(u => u.id !== userId);
  
  saveDB(db);
  
  req.session.destroy();
  res.json({ success: true });
});

// ============================================
// API Routes: Reels
// ============================================

// Get user's reels
app.get('/api/reels', requireAuth, (req, res) => {
  const reels = db.reels
    .filter(r => r.userId === req.session.userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({ reels });
});

// Get single reel
app.get('/api/reels/:id', requireAuth, (req, res) => {
  const reel = db.reels.find(r => r.id === req.params.id && r.userId === req.session.userId);

  if (!reel) {
    return res.status(404).json({ error: 'Reel not found' });
  }

  res.json({ reel });
});

// Create new reel
app.post('/api/reels', requireAuth, async (req, res) => {
  try {
    const { topic } = req.body;
    const user = getUserById(req.session.userId);

    if (!topic) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    // Check if user can create reels
    if (user.plan === 'trial') {
      if (new Date(user.trialEndsAt) < new Date()) {
        return res.status(403).json({ error: 'Trial expired. Please upgrade.' });
      }
      if (user.reelsRemaining <= 0) {
        return res.status(403).json({ error: 'No reels remaining. Please upgrade.' });
      }
    }

    // Generate title from topic
    const title = topic.length > 50 ? topic.substring(0, 50) + '...' : topic;

    // Create reel record
    const reel = {
      id: uuidv4(),
      userId: req.session.userId,
      title,
      topic,
      script: null,
      voiceoverUrl: null,
      videoUrl: null,
      thumbnailUrl: null,
      status: 'processing',
      views: Math.floor(Math.random() * 10000),
      likes: Math.floor(Math.random() * 1000),
      isViral: false,
      publishedAt: null,
      createdAt: new Date().toISOString()
    };

    db.reels.push(reel);

    // Update user stats
    const userIndex = db.users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      if (db.users[userIndex].plan === 'trial') {
        db.users[userIndex].reelsRemaining = Math.max(0, db.users[userIndex].reelsRemaining - 1);
      }
      db.users[userIndex].reelsTotal = (db.users[userIndex].reelsTotal || 0) + 1;
    }

    saveDB(db);

    // Start async script generation and voiceover
    (async () => {
      try {
        // Generate script with Claude
        const script = await generateScriptWithAI(topic);
        
        let reelIndex = db.reels.findIndex(r => r.id === reel.id);
        if (reelIndex !== -1) {
          db.reels[reelIndex].script = script;
          db.reels[reelIndex].status = 'generating_video_code';
          saveDB(db);
          console.log(`✅ Reel ${reel.id} script generated`);
        }

        // Generate video code with Claude
        const videoCode = await generateVideoCode(topic, script);
        
        reelIndex = db.reels.findIndex(r => r.id === reel.id);
        if (reelIndex !== -1) {
          db.reels[reelIndex].videoCode = videoCode;
          db.reels[reelIndex].status = 'generating_voice';
          saveDB(db);
          console.log(`✅ Reel ${reel.id} video code generated`);
        }

        // Generate voiceover with ElevenLabs
        const voiceoverUrl = await generateVoiceover(script, reel.id);
        
        reelIndex = db.reels.findIndex(r => r.id === reel.id);
        if (reelIndex !== -1) {
          db.reels[reelIndex].voiceoverUrl = voiceoverUrl;
          db.reels[reelIndex].status = 'completed';
          saveDB(db);
          console.log(`✅ Reel ${reel.id} completed`);
        }

      } catch (error) {
        console.error('Reel generation failed:', error);
        const reelIndex = db.reels.findIndex(r => r.id === reel.id);
        if (reelIndex !== -1) {
          db.reels[reelIndex].status = 'failed';
          db.reels[reelIndex].script = 'Generation failed: ' + error.message;
          saveDB(db);
        }
      }
    })();

    res.json({ 
      success: true, 
      reel,
      message: 'Reel creation started'
    });

  } catch (error) {
    console.error('Create reel error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete reel
app.delete('/api/reels/:id', requireAuth, (req, res) => {
  const reelIndex = db.reels.findIndex(r => r.id === req.params.id && r.userId === req.session.userId);

  if (reelIndex === -1) {
    return res.status(404).json({ error: 'Reel not found' });
  }

  db.reels.splice(reelIndex, 1);
  saveDB(db);

  res.json({ success: true });
});

// ============================================
// API Routes: Trending Topics
// ============================================

app.get('/api/trending', (req, res) => {
  const topics = db.trendingTopics
    .sort((a, b) => b.trendScore - a.trendScore)
    .slice(0, 10);

  res.json({ topics });
});

// ============================================
// API Routes: User Stats
// ============================================

app.get('/api/stats', requireAuth, (req, res) => {
  const user = getUserById(req.session.userId);
  const userReels = db.reels.filter(r => r.userId === req.session.userId);
  
  const stats = {
    reelsCreated: userReels.length,
    reelsRemaining: user.reelsRemaining,
    totalViews: userReels.reduce((sum, r) => sum + (r.views || 0), 0),
    totalLikes: userReels.reduce((sum, r) => sum + (r.likes || 0), 0),
    viralHits: userReels.filter(r => r.isViral).length
  };

  res.json({ stats });
});

// ============================================
// API Routes: Stripe Payments
// ============================================

// Get pricing info
app.get('/api/pricing', (req, res) => {
  res.json({
    plans: {
      creator: {
        monthly: { price: 19, priceId: process.env.STRIPE_PRICE_CREATOR_MONTHLY },
        yearly: { price: 12, priceId: process.env.STRIPE_PRICE_CREATOR_YEARLY, billedAs: 144 }
      },
      pro: {
        monthly: { price: 49, priceId: process.env.STRIPE_PRICE_PRO_MONTHLY },
        yearly: { price: 29, priceId: process.env.STRIPE_PRICE_PRO_YEARLY, billedAs: 348 }
      },
      autopilot: {
        monthly: { price: 79, priceId: process.env.STRIPE_PRICE_AUTOPILOT_MONTHLY },
        yearly: { price: 49, priceId: process.env.STRIPE_PRICE_AUTOPILOT_YEARLY, billedAs: 588 }
      }
    },
    stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY
  });
});

// Create checkout session
app.post('/api/create-checkout-session', requireAuth, async (req, res) => {
  if (!stripe) {
    return res.status(503).json({ error: 'Payments not configured. Add Stripe keys to .env file.' });
  }

  try {
    const { priceId, plan } = req.body;
    const user = getUserById(req.session.userId);

    if (!priceId || !plan) {
      return res.status(400).json({ error: 'Price ID and plan required' });
    }

    // Create or get Stripe customer
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId: user.id }
      });
      customerId = customer.id;
      
      const userIndex = db.users.findIndex(u => u.id === user.id);
      if (userIndex !== -1) {
        db.users[userIndex].stripeCustomerId = customerId;
        saveDB(db);
      }
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{
        price: priceId,
        quantity: 1,
      }],
      mode: 'subscription',
      success_url: `${process.env.APP_URL}/dashboard.html?session_id={CHECKOUT_SESSION_ID}&success=true`,
      cancel_url: `${process.env.APP_URL}/dashboard.html?canceled=true`,
      metadata: {
        userId: user.id,
        plan: plan
      }
    });

    res.json({ sessionId: session.id, url: session.url });

  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create billing portal session
app.post('/api/create-portal-session', requireAuth, async (req, res) => {
  if (!stripe) {
    return res.status(503).json({ error: 'Payments not configured' });
  }

  try {
    const user = getUserById(req.session.userId);
    
    if (!user.stripeCustomerId) {
      return res.status(400).json({ error: 'No billing account found' });
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${process.env.APP_URL}/dashboard.html`,
    });

    res.json({ url: session.url });

  } catch (error) {
    console.error('Portal error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Stripe Webhook
app.post('/api/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  if (!stripe) {
    return res.status(503).send('Payments not configured');
  }

  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle events
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      const userId = session.metadata?.userId;
      const plan = session.metadata?.plan;
      
      if (userId && plan) {
        const reelsPerMonth = {
          creator: 15,
          pro: 50,
          autopilot: 999999 // unlimited
        };

        const userIndex = db.users.findIndex(u => u.id === userId);
        if (userIndex !== -1) {
          db.users[userIndex].plan = plan;
          db.users[userIndex].stripeSubscriptionId = session.subscription;
          db.users[userIndex].reelsRemaining = reelsPerMonth[plan] || 15;
          saveDB(db);
          console.log(`✅ User ${userId} upgraded to ${plan}`);
        }
      }
      break;
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object;
      const customerId = subscription.customer;
      
      const userIndex = db.users.findIndex(u => u.stripeCustomerId === customerId);
      if (userIndex !== -1) {
        const endDate = new Date(subscription.current_period_end * 1000).toISOString();
        db.users[userIndex].subscriptionEndsAt = endDate;
        saveDB(db);
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object;
      const customerId = subscription.customer;
      
      const userIndex = db.users.findIndex(u => u.stripeCustomerId === customerId);
      if (userIndex !== -1) {
        db.users[userIndex].plan = 'expired';
        db.users[userIndex].stripeSubscriptionId = null;
        db.users[userIndex].reelsRemaining = 0;
        saveDB(db);
        console.log(`⚠️ User ${db.users[userIndex].id} subscription cancelled`);
      }
      break;
    }

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  res.json({ received: true });
});

// ============================================
// Helper Functions
// ============================================

// ============================================
// AI Script Generation (Claude)
// ============================================

async function generateScriptWithAI(topic) {
  if (!anthropic) {
    return generateMockScript(topic);
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `You are a viral video script writer. Write a 30-45 second script for a vertical video (TikTok/Instagram Reel) about: "${topic}"

The script should:
1. Start with a hook that grabs attention in the first 2 seconds
2. Explain the topic in simple, engaging terms
3. Include interesting facts or surprising information
4. End with a call-to-action (follow, like, comment)

Format the script like this:
[HOOK - 2 seconds]
(The attention-grabbing opening line)

[MAIN CONTENT - 25-35 seconds]
(The explanation, broken into short sentences for easy reading/voiceover)

[CTA - 3 seconds]
(Call to action)

Also include:
- Suggested background music mood
- Key visual moments for 3D animation

Keep it conversational and punchy. No fluff.`
        }
      ]
    });

    return message.content[0].text;
  } catch (error) {
    console.error('Claude API error:', error.message);
    return generateMockScript(topic);
  }
}

// ============================================
// AI Video Code Generation (Claude)
// ============================================

async function generateVideoCode(topic, script) {
  if (!anthropic) {
    return generateMockVideoCode(topic);
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: `You are an expert video programmer. Generate code to create a viral short-form video (TikTok/Reel style) about: "${topic}"

Here's the script for the video:
${script}

Generate a complete Remotion video component in React/TypeScript that creates this video. The video should:
1. Be 1080x1920 (9:16 vertical format)
2. Be 30-45 seconds long at 30fps
3. Have animated text that appears with the voiceover
4. Have smooth transitions and motion graphics
5. Use a dark/modern color scheme with accent colors
6. Include kinetic typography for key points
7. Have a progress bar or visual timeline

Return ONLY the code, structured like this:

\`\`\`tsx
// Video.tsx - Main video component
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Sequence } from 'remotion';

export const MyVideo: React.FC = () => {
  // Your video code here
};
\`\`\`

Also provide a separate config file:

\`\`\`tsx
// config.ts - Video configuration
export const videoConfig = {
  fps: 30,
  durationInFrames: 900, // 30 seconds
  width: 1080,
  height: 1920,
};
\`\`\`

Make the animations smooth and professional. Use spring animations for text reveals. Include visual elements that match the topic.`
        }
      ]
    });

    return message.content[0].text;
  } catch (error) {
    console.error('Claude Video Code API error:', error.message);
    return generateMockVideoCode(topic);
  }
}

function generateMockVideoCode(topic) {
  return `\`\`\`tsx
// Video.tsx - Main video component for: ${topic}
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Sequence } from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  // Title animation
  const titleOpacity = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: 'clamp' });
  const titleY = spring({ frame, fps, from: 50, to: 0, durationInFrames: 30 });
  
  return (
    <AbsoluteFill style={{ backgroundColor: '#0a0a0a' }}>
      {/* Hook Section - First 2 seconds */}
      <Sequence from={0} durationInFrames={60}>
        <AbsoluteFill style={{
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          <h1 style={{
            color: '#fff',
            fontSize: 72,
            fontFamily: 'Inter, sans-serif',
            fontWeight: 'bold',
            opacity: titleOpacity,
            transform: \`translateY(\${titleY}px)\`,
            textAlign: 'center',
            padding: '0 40px',
          }}>
            ${topic}
          </h1>
        </AbsoluteFill>
      </Sequence>
      
      {/* Main Content */}
      <Sequence from={60} durationInFrames={780}>
        {/* Add your animated content here */}
      </Sequence>
      
      {/* CTA Section */}
      <Sequence from={840} durationInFrames={60}>
        <AbsoluteFill style={{
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          <h2 style={{ color: '#8b5cf6', fontSize: 48 }}>
            Follow for more! 🔥
          </h2>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
\`\`\`

\`\`\`tsx
// config.ts
export const videoConfig = {
  fps: 30,
  durationInFrames: 900,
  width: 1080,
  height: 1920,
};
\`\`\`

[This is placeholder code - Claude AI will generate real, customized video code based on your topic]`;
}

function generateMockScript(topic) {
  const hooks = [
    `You've been doing this wrong your whole life.`,
    `Here's something they don't teach you in school.`,
    `I can't believe nobody talks about this.`,
    `This will blow your mind.`,
    `Wait until you hear this.`
  ];

  const hook = hooks[Math.floor(Math.random() * hooks.length)];
  
  return `[HOOK - 2 seconds]
${hook}

[MAIN CONTENT - 30 seconds]
Today we're talking about: ${topic}

[AI script generation unavailable - this is a placeholder]

The science behind this is fascinating...

And that's why ${topic.toLowerCase()}.

[CTA - 3 seconds]
Follow for more mind-blowing facts!

---
Suggested music: Curious, upbeat electronic
Key visuals: 3D object reveal, zoom into details, satisfying animation`;
}

// ============================================
// Voice Generation (ElevenLabs)
// ============================================

async function generateVoiceover(script, reelId) {
  if (!elevenlabs) {
    console.log('ElevenLabs not configured, skipping voiceover');
    return null;
  }

  try {
    // Extract just the spoken text from the script (remove formatting)
    const spokenText = script
      .replace(/\[.*?\]/g, '') // Remove [HOOK], [MAIN CONTENT], etc.
      .replace(/---[\s\S]*$/, '') // Remove everything after ---
      .replace(/```[\s\S]*?```/g, '') // Remove code blocks
      .replace(/\n+/g, ' ')
      .trim()
      .substring(0, 2500); // ElevenLabs limit

    if (!spokenText || spokenText.length < 10) {
      console.log('Script too short for voiceover');
      return null;
    }

    console.log(`Generating voiceover for reel ${reelId}...`);

    // Generate audio
    const audio = await elevenlabs.textToSpeech.convert('JBFqnCBsd6RMkjVDRZzb', {
      text: spokenText,
      model_id: 'eleven_multilingual_v2',
      output_format: 'mp3_44100_128'
    });

    // Convert stream to buffer
    const chunks = [];
    for await (const chunk of audio) {
      chunks.push(chunk);
    }
    const audioBuffer = Buffer.concat(chunks);
    
    // Convert to base64 data URL
    const base64Audio = `data:audio/mpeg;base64,${audioBuffer.toString('base64')}`;

    console.log(`✅ Voiceover generated for reel ${reelId}`);
    return base64Audio;

  } catch (error) {
    console.error('ElevenLabs error:', error.message);
    return null;
  }
}

// ============================================
// Serve Frontend
// ============================================

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// Catch-all for HTML files
app.get('*', (req, res) => {
  if (req.path.endsWith('.html') || !req.path.includes('.')) {
    const filePath = path.join(__dirname, 'public', req.path.endsWith('.html') ? req.path : req.path + '.html');
    if (fs.existsSync(filePath)) {
      return res.sendFile(filePath);
    }
  }
  res.status(404).send('Not found');
});

// ============================================
// Start Server
// ============================================

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║                                               ║
║   🎬 ReelForge Server                         ║
║                                               ║
║   Local:   http://localhost:${PORT}              ║
║   Status:  ${stripe ? '✅ Stripe connected' : '⚠️  Stripe not configured'}        ║
║   Database: JSON file (./data/database.json)  ║
║                                               ║
╚═══════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down... Saving database...');
  saveDB(db);
  process.exit(0);
});
