/**
 * Database Setup Script
 * Run with: npm run setup
 */

const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, 'data', 'reelforge.db');

// Create data directory if it doesn't exist
const fs = require('fs');
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);

console.log('🔧 Setting up ReelForge database...\n');

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create Users table
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    plan TEXT DEFAULT 'trial',
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    reels_remaining INTEGER DEFAULT 3,
    reels_total INTEGER DEFAULT 0,
    trial_ends_at DATETIME,
    subscription_ends_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Create Reels table
db.exec(`
  CREATE TABLE IF NOT EXISTS reels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    topic TEXT NOT NULL,
    script TEXT,
    voiceover_url TEXT,
    video_url TEXT,
    thumbnail_url TEXT,
    status TEXT DEFAULT 'pending',
    views INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    is_viral INTEGER DEFAULT 0,
    published_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )
`);

// Create Social Accounts table
db.exec(`
  CREATE TABLE IF NOT EXISTS social_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    platform TEXT NOT NULL,
    account_name TEXT,
    access_token TEXT,
    refresh_token TEXT,
    expires_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )
`);

// Create Trending Topics table
db.exec(`
  CREATE TABLE IF NOT EXISTS trending_topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT,
    avg_views INTEGER DEFAULT 0,
    trend_score REAL DEFAULT 0,
    source TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Create Sessions table (for persistent sessions)
db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    sid TEXT PRIMARY KEY,
    sess TEXT NOT NULL,
    expired DATETIME NOT NULL
  )
`);

// Create indexes
db.exec(`
  CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
  CREATE INDEX IF NOT EXISTS idx_users_stripe_customer ON users(stripe_customer_id);
  CREATE INDEX IF NOT EXISTS idx_reels_user ON reels(user_id);
  CREATE INDEX IF NOT EXISTS idx_reels_status ON reels(status);
  CREATE INDEX IF NOT EXISTS idx_social_user ON social_accounts(user_id);
`);

console.log('✅ Tables created\n');

// Insert sample trending topics
const insertTopic = db.prepare(`
  INSERT OR IGNORE INTO trending_topics (title, category, avg_views, trend_score, source)
  VALUES (?, ?, ?, ?, ?)
`);

const topics = [
  ['Why airplane windows have tiny holes', 'Science', 4200000, 95, 'TikTok'],
  ['How noise-canceling headphones work', 'Tech', 2800000, 88, 'YouTube'],
  ['The science behind ASMR tingles', 'Psychology', 1900000, 82, 'Instagram'],
  ['Why ice is slippery', 'Science', 1500000, 78, 'TikTok'],
  ['How QR codes store data', 'Tech', 1200000, 75, 'YouTube'],
  ['Why we get goosebumps', 'Biology', 980000, 72, 'TikTok'],
  ['How touchscreens know where you tap', 'Tech', 850000, 70, 'Instagram'],
  ['Why the sky is blue', 'Science', 2100000, 85, 'TikTok'],
  ['How WiFi works through walls', 'Tech', 1600000, 80, 'YouTube'],
  ['Why cats always land on their feet', 'Animals', 3200000, 90, 'TikTok'],
];

topics.forEach(topic => {
  insertTopic.run(...topic);
});

console.log('✅ Sample trending topics added\n');

// Create a demo user (optional)
const demoPassword = bcrypt.hashSync('demo123', 10);
const trialEnds = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();

const insertDemoUser = db.prepare(`
  INSERT OR IGNORE INTO users (email, password_hash, name, plan, reels_remaining, trial_ends_at)
  VALUES (?, ?, ?, ?, ?, ?)
`);

try {
  insertDemoUser.run('demo@reelforge.ai', demoPassword, 'Demo User', 'trial', 3, trialEnds);
  console.log('✅ Demo user created:');
  console.log('   Email: demo@reelforge.ai');
  console.log('   Password: demo123\n');
} catch (e) {
  console.log('ℹ️  Demo user already exists\n');
}

db.close();

console.log('🎉 Database setup complete!');
console.log('   Location: ./data/reelforge.db\n');
console.log('Run "npm start" to start the server.');
