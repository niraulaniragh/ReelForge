/* ========================================
   ReelForge Dashboard JS
   Full API Integration + All Pages
   ======================================== */

const API_URL = '';
let currentUser = null;
let currentPage = 'dashboard';
let allReels = [];
let allTrending = [];

document.addEventListener('DOMContentLoaded', async function() {
  // Check cookie consent first
  const consent = localStorage.getItem('reelforge_cookie_consent');
  if (consent !== 'accepted') {
    const blockedOverlay = document.getElementById('blocked-overlay');
    if (blockedOverlay) {
      blockedOverlay.classList.add('show');
    }
    return;
  }
  
  // Check authentication
  const isAuth = await checkAuth();
  if (!isAuth) {
    window.location.href = '/index.html';
    return;
  }
  
  // Initialize
  await initDashboard();
  initSidebar();
  initCreateModal();
  initNavigation();
  checkUrlParams();
});

/* ----------------------------------------
   API Helper
   ---------------------------------------- */
async function api(endpoint, options = {}) {
  const config = {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...options
  };
  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }
  const response = await fetch(`${API_URL}${endpoint}`, config);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

/* ----------------------------------------
   Authentication
   ---------------------------------------- */
async function checkAuth() {
  try {
    const { user } = await api('/api/auth/me');
    currentUser = user;
    return true;
  } catch (error) {
    return false;
  }
}

/* ----------------------------------------
   Initialize Dashboard
   ---------------------------------------- */
async function initDashboard() {
  document.getElementById('user-name').textContent = currentUser.name.split(' ')[0];
  updatePlanStatus();
  await loadStats();
  await loadReels();
  await loadTrending();
}

function updatePlanStatus() {
  const trialBanner = document.getElementById('trial-banner');
  const trialStatus = document.getElementById('trial-status');
  if (!trialBanner) return;
  
  if (currentUser.plan === 'trial') {
    const trialEnd = new Date(currentUser.trialEndsAt);
    const daysLeft = Math.max(0, Math.ceil((trialEnd - new Date()) / (1000 * 60 * 60 * 24)));
    if (daysLeft > 0) {
      trialStatus.textContent = `${daysLeft} days remaining • ${currentUser.reelsRemaining} reels left`;
    } else {
      trialBanner.innerHTML = `
        <div class="trial-info">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <div><strong>Trial Expired</strong><span>Upgrade to continue creating reels</span></div>
        </div>
        <a href="/index.html#pricing" class="btn btn-sm btn-primary">Upgrade now</a>`;
      trialBanner.style.borderColor = 'var(--warning)';
    }
  } else if (currentUser.plan === 'expired') {
    trialBanner.innerHTML = `
      <div class="trial-info">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <div><strong>Subscription Expired</strong><span>Renew to continue creating reels</span></div>
      </div>
      <a href="/index.html#pricing" class="btn btn-sm btn-primary">Renew now</a>`;
    trialBanner.style.borderColor = 'var(--error)';
  } else {
    const planNames = { creator: 'Creator', pro: 'Pro', autopilot: 'Autopilot' };
    trialBanner.innerHTML = `
      <div class="trial-info">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        <div><strong>${planNames[currentUser.plan] || 'Pro'} Plan</strong><span>${currentUser.plan === 'autopilot' ? 'Unlimited reels' : currentUser.reelsRemaining + ' reels remaining'}</span></div>
      </div>
      <button class="btn btn-sm btn-secondary" onclick="openBillingPortal()">Manage billing</button>`;
    trialBanner.style.borderColor = 'var(--success)';
    trialBanner.style.background = 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(34, 197, 94, 0.05) 100%)';
  }
}

async function loadStats() {
  try {
    const { stats } = await api('/api/stats');
    const totalReels = document.getElementById('total-reels');
    const totalViews = document.getElementById('total-views');
    const totalLikes = document.getElementById('total-likes');
    const viralHits = document.getElementById('viral-hits');
    
    if (totalReels) totalReels.textContent = stats.reelsCreated || 0;
    if (totalViews) totalViews.textContent = formatNumber(stats.totalViews || 0);
    if (totalLikes) totalLikes.textContent = formatNumber(stats.totalLikes || 0);
    if (viralHits) viralHits.textContent = stats.viralHits || 0;
  } catch (error) {
    console.error('Failed to load stats:', error);
  }
}

async function loadReels() {
  try {
    const { reels } = await api('/api/reels');
    allReels = reels;
    renderRecentReels(reels);
  } catch (error) {
    console.error('Failed to load reels:', error);
  }
}

async function loadTrending() {
  try {
    const { topics } = await api('/api/trending');
    allTrending = topics;
    renderTrendingPreview(topics);
  } catch (error) {
    console.error('Failed to load trending:', error);
  }
}

function renderRecentReels(reels) {
  const reelsEmpty = document.getElementById('reels-empty');
  const reelsList = document.getElementById('reels-list');
  if (!reelsEmpty || !reelsList) return;
  
  if (reels.length === 0) {
    reelsEmpty.style.display = 'flex';
    reelsList.style.display = 'none';
  } else {
    reelsEmpty.style.display = 'none';
    reelsList.style.display = 'block';
    reelsList.innerHTML = reels.slice(0, 5).map(reel => `
      <div class="reel-item" data-id="${reel.id}">
        <div class="reel-thumb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor"/></svg></div>
        <div class="reel-info">
          <h4>${escapeHtml(reel.title)}</h4>
          <span>${formatDate(reel.createdAt)} • ${reel.status === 'completed' ? formatNumber(reel.views) + ' views' : reel.status}</span>
        </div>
        <button class="btn btn-sm btn-secondary view-reel-btn">View</button>
      </div>
    `).join('');
    reelsList.querySelectorAll('.view-reel-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        viewReel(this.closest('.reel-item').dataset.id);
      });
    });
  }
}

function renderTrendingPreview(topics) {
  const trendingList = document.querySelector('.trending-list');
  if (!trendingList) return;
  trendingList.innerHTML = topics.slice(0, 4).map((topic, i) => `
    <div class="trending-item" data-topic="${escapeHtml(topic.title)}">
      <span class="trending-rank">${i + 1}</span>
      <div class="trending-info">
        <h4>${escapeHtml(topic.title)}</h4>
        <span class="trending-meta">${getTrendEmoji(topic.trendScore)} ${formatNumber(topic.avgViews)} avg views • ${topic.category}</span>
      </div>
      <button class="btn btn-sm btn-primary use-topic-btn">Use</button>
    </div>
  `).join('');
  trendingList.querySelectorAll('.use-topic-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const topic = this.closest('.trending-item').dataset.topic;
      document.getElementById('topic-input').value = topic;
      document.getElementById('create-modal').classList.add('active');
      resetCreateModal();
      document.getElementById('topic-input').value = topic;
    });
  });
}

/* ----------------------------------------
   Navigation - Page Switching
   ---------------------------------------- */
function initNavigation() {
  document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const page = item.dataset.page;
      switchPage(page);
    });
  });
  
  // View all reels link
  document.querySelector('.view-all')?.addEventListener('click', (e) => {
    e.preventDefault();
    switchPage('reels');
  });
}

function switchPage(page) {
  currentPage = page;
  
  // Update active nav
  document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === page);
  });
  
  // Close mobile sidebar
  document.querySelector('.dashboard-sidebar')?.classList.remove('active');
  
  // Update header title
  const titles = {
    dashboard: `Welcome back, ${currentUser.name.split(' ')[0]}! 👋`,
    reels: 'My Reels',
    create: 'Create New Reel',
    trends: 'Viral Trends',
    analytics: 'Analytics',
    settings: 'Settings'
  };
  document.querySelector('.header-left h1').innerHTML = titles[page] || titles.dashboard;
  
  // Render page content
  const content = document.querySelector('.dashboard-content');
  
  switch(page) {
    case 'dashboard':
      renderDashboardPage();
      break;
    case 'reels':
      renderReelsPage();
      break;
    case 'create':
      document.getElementById('create-modal').classList.add('active');
      resetCreateModal();
      break;
    case 'trends':
      renderTrendsPage();
      break;
    case 'analytics':
      renderAnalyticsPage();
      break;
    case 'settings':
      renderSettingsPage();
      break;
  }
}

function renderDashboardPage() {
  location.reload(); // Easiest way to restore dashboard
}

function renderReelsPage() {
  const content = document.querySelector('.dashboard-content');
  content.innerHTML = `
    <div class="page-header">
      <h2>All Reels (${allReels.length})</h2>
      <button class="btn btn-primary" onclick="document.getElementById('create-modal').classList.add('active'); resetCreateModal();">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Create Reel
      </button>
    </div>
    <div class="reels-grid" id="all-reels-grid">
      ${allReels.length === 0 ? `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
          <h3>No reels yet</h3>
          <p>Create your first viral reel</p>
        </div>
      ` : allReels.map(reel => `
        <div class="reel-card" data-id="${reel.id}">
          <div class="reel-card-thumb">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor"/></svg>
            <span class="reel-status-badge status-${reel.status}">${reel.status}</span>
          </div>
          <div class="reel-card-body">
            <h4>${escapeHtml(reel.title)}</h4>
            <p class="reel-meta">${formatDate(reel.createdAt)}</p>
            <div class="reel-stats">
              <span>👁 ${formatNumber(reel.views)}</span>
              <span>❤️ ${formatNumber(reel.likes)}</span>
            </div>
          </div>
          <div class="reel-card-actions">
            <button class="btn btn-sm btn-secondary" onclick="viewReel('${reel.id}')">View</button>
            <button class="btn btn-sm btn-danger" onclick="deleteReel('${reel.id}')">Delete</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderTrendsPage() {
  const content = document.querySelector('.dashboard-content');
  content.innerHTML = `
    <div class="page-header">
      <h2>Viral Trends</h2>
      <span class="badge">Updated 2h ago</span>
    </div>
    <p class="page-description">Topics that are going viral right now. Click "Use" to create a reel about any topic.</p>
    <div class="trends-grid">
      ${allTrending.map((topic, i) => `
        <div class="trend-card" data-topic="${escapeHtml(topic.title)}">
          <div class="trend-rank">${i + 1}</div>
          <div class="trend-content">
            <h3>${escapeHtml(topic.title)}</h3>
            <div class="trend-meta">
              <span class="trend-category">${topic.category}</span>
              <span class="trend-views">${formatNumber(topic.avgViews)} avg views</span>
              <span class="trend-score">${getTrendEmoji(topic.trendScore)} ${topic.trendScore}% trending</span>
            </div>
          </div>
          <button class="btn btn-primary use-trend-btn">Use This Topic</button>
        </div>
      `).join('')}
    </div>
  `;
  
  content.querySelectorAll('.use-trend-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const topic = this.closest('.trend-card').dataset.topic;
      document.getElementById('topic-input').value = topic;
      document.getElementById('create-modal').classList.add('active');
      resetCreateModal();
      document.getElementById('topic-input').value = topic;
    });
  });
}

function renderAnalyticsPage() {
  const content = document.querySelector('.dashboard-content');
  const totalViews = allReels.reduce((sum, r) => sum + (r.views || 0), 0);
  const totalLikes = allReels.reduce((sum, r) => sum + (r.likes || 0), 0);
  const avgViews = allReels.length ? Math.round(totalViews / allReels.length) : 0;
  const viralReels = allReels.filter(r => r.isViral).length;
  
  content.innerHTML = `
    <div class="page-header">
      <h2>Analytics Overview</h2>
    </div>
    <div class="analytics-grid">
      <div class="analytics-card big">
        <h3>Total Views</h3>
        <span class="analytics-value">${formatNumber(totalViews)}</span>
        <p>Across all your reels</p>
      </div>
      <div class="analytics-card">
        <h3>Total Likes</h3>
        <span class="analytics-value">${formatNumber(totalLikes)}</span>
      </div>
      <div class="analytics-card">
        <h3>Reels Created</h3>
        <span class="analytics-value">${allReels.length}</span>
      </div>
      <div class="analytics-card">
        <h3>Avg Views/Reel</h3>
        <span class="analytics-value">${formatNumber(avgViews)}</span>
      </div>
      <div class="analytics-card">
        <h3>Viral Hits</h3>
        <span class="analytics-value">${viralReels}</span>
      </div>
      <div class="analytics-card">
        <h3>Engagement Rate</h3>
        <span class="analytics-value">${totalViews ? ((totalLikes / totalViews) * 100).toFixed(1) : 0}%</span>
      </div>
    </div>
    ${allReels.length > 0 ? `
      <div class="analytics-section">
        <h3>Top Performing Reels</h3>
        <div class="top-reels-list">
          ${allReels.sort((a, b) => b.views - a.views).slice(0, 5).map((reel, i) => `
            <div class="top-reel-item">
              <span class="top-rank">#${i + 1}</span>
              <div class="top-reel-info">
                <h4>${escapeHtml(reel.title)}</h4>
                <span>${formatNumber(reel.views)} views • ${formatNumber(reel.likes)} likes</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}
  `;
}

function renderSettingsPage() {
  const content = document.querySelector('.dashboard-content');
  content.innerHTML = `
    <div class="page-header">
      <h2>Account Settings</h2>
    </div>
    <div class="settings-sections">
      <div class="settings-section">
        <h3>Profile</h3>
        <div class="settings-form">
          <div class="form-group">
            <label>Name</label>
            <input type="text" id="settings-name" value="${escapeHtml(currentUser.name)}" class="form-input">
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" id="settings-email" value="${escapeHtml(currentUser.email)}" class="form-input" disabled>
          </div>
          <button class="btn btn-primary" onclick="updateProfile()">Save Changes</button>
        </div>
      </div>
      
      <div class="settings-section">
        <h3>Subscription</h3>
        <div class="subscription-info">
          <p><strong>Current Plan:</strong> ${currentUser.plan.charAt(0).toUpperCase() + currentUser.plan.slice(1)}</p>
          <p><strong>Reels Remaining:</strong> ${currentUser.reelsRemaining}</p>
          ${currentUser.plan !== 'trial' && currentUser.plan !== 'expired' ? 
            `<button class="btn btn-secondary" onclick="openBillingPortal()">Manage Subscription</button>` :
            `<a href="/index.html#pricing" class="btn btn-primary">Upgrade Plan</a>`
          }
        </div>
      </div>
      
      <div class="settings-section danger-zone">
        <h3>Danger Zone</h3>
        <p>Permanently delete your account and all data.</p>
        <button class="btn btn-danger" onclick="confirmDeleteAccount()">Delete Account</button>
      </div>
    </div>
  `;
}

async function updateProfile() {
  const name = document.getElementById('settings-name').value.trim();
  if (!name) {
    showToast('Name cannot be empty', 'error');
    return;
  }
  try {
    await api('/api/auth/update', { method: 'POST', body: { name } });
    currentUser.name = name;
    showToast('Profile updated!', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function confirmDeleteAccount() {
  if (confirm('Are you sure you want to delete your account? This cannot be undone!')) {
    if (confirm('Really? All your reels and data will be permanently deleted.')) {
      deleteAccount();
    }
  }
}

async function deleteAccount() {
  try {
    await api('/api/auth/delete', { method: 'DELETE' });
    localStorage.clear();
    window.location.href = '/index.html';
  } catch (error) {
    showToast(error.message, 'error');
  }
}

/* ----------------------------------------
   Sidebar
   ---------------------------------------- */
function initSidebar() {
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebar = document.querySelector('.dashboard-sidebar');
  
  sidebarToggle?.addEventListener('click', () => sidebar?.classList.toggle('active'));
  
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 && !sidebar?.contains(e.target) && !sidebarToggle?.contains(e.target)) {
      sidebar?.classList.remove('active');
    }
  });
  
  document.getElementById('logout-btn')?.addEventListener('click', async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch (e) {}
    localStorage.removeItem('reelforge_cookie_consent');
    window.location.href = '/index.html';
  });
}

/* ----------------------------------------
   Create Modal
   ---------------------------------------- */
function initCreateModal() {
  const modal = document.getElementById('create-modal');
  const closeBtn = document.getElementById('close-create-modal');
  const overlay = modal?.querySelector('.create-modal-overlay');
  const createBtns = document.querySelectorAll('#create-reel-btn, #create-first-btn');
  const generateBtn = document.getElementById('generate-btn');
  const topicInput = document.getElementById('topic-input');
  
  createBtns.forEach(btn => {
    btn?.addEventListener('click', () => {
      if ((currentUser.plan === 'trial' || currentUser.plan === 'expired') && currentUser.reelsRemaining <= 0) {
        showToast('No reels left. Please upgrade!', 'error');
        return;
      }
      modal.classList.add('active');
      resetCreateModal();
    });
  });
  
  closeBtn?.addEventListener('click', () => modal.classList.remove('active'));
  overlay?.addEventListener('click', () => modal.classList.remove('active'));
  
  generateBtn?.addEventListener('click', () => {
    const topic = topicInput?.value.trim();
    if (!topic) { showToast('Please enter a topic', 'error'); return; }
    startGeneration(topic);
  });
  
  topicInput?.addEventListener('keypress', (e) => { if (e.key === 'Enter') generateBtn?.click(); });
  
  document.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      topicInput.value = chip.textContent;
      startGeneration(chip.textContent);
    });
  });
}

function resetCreateModal() {
  document.querySelectorAll('.create-step').forEach((step, i) => step.classList.toggle('active', i === 0));
  document.getElementById('topic-input').value = '';
  document.querySelectorAll('.generation-progress .progress-step').forEach((step, i) => {
    step.classList.remove('done', 'active');
    if (i === 0) step.classList.add('active');
  });
}

async function startGeneration(topic) {
  document.querySelector('.create-step[data-step="1"]').classList.remove('active');
  document.querySelector('.create-step[data-step="2"]').classList.add('active');
  
  const progressSteps = document.querySelectorAll('.generation-progress .progress-step');
  
  try {
    const { reel } = await api('/api/reels', { method: 'POST', body: { topic } });
    
    for (let i = 0; i < progressSteps.length; i++) {
      await sleep(1000 + Math.random() * 500);
      progressSteps[i].classList.remove('active');
      progressSteps[i].classList.add('done');
      if (i + 1 < progressSteps.length) progressSteps[i + 1].classList.add('active');
    }
    
    await sleep(500);
    document.querySelector('.create-step[data-step="2"]').classList.remove('active');
    document.querySelector('.create-step[data-step="3"]').classList.add('active');
    
    if (currentUser.plan === 'trial') currentUser.reelsRemaining = Math.max(0, currentUser.reelsRemaining - 1);
    
    await loadStats();
    await loadReels();
    updatePlanStatus();
    showToast('Reel created successfully! 🎉', 'success');
  } catch (error) {
    showToast(error.message, 'error');
    document.getElementById('create-modal').classList.remove('active');
  }
}

/* ----------------------------------------
   View & Delete Reel
   ---------------------------------------- */
async function viewReel(reelId) {
  try {
    const { reel } = await api(`/api/reels/${reelId}`);
    const modal = document.createElement('div');
    modal.className = 'view-reel-modal active';
    modal.innerHTML = `
      <div class="view-reel-overlay"></div>
      <div class="view-reel-content">
        <button class="modal-close view-reel-close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
        <h2>${escapeHtml(reel.title)}</h2>
        <span class="reel-status status-${reel.status}">${reel.status}</span>
        
        <div class="reel-tabs">
          <button class="tab-btn active" data-tab="script">📝 Script</button>
          <button class="tab-btn" data-tab="video-code">💻 Video Code</button>
          <button class="tab-btn" data-tab="voiceover">🎙️ Voiceover</button>
        </div>
        
        <div class="tab-content active" id="tab-script">
          <div class="script-container">
            <pre class="script-text">${escapeHtml(reel.script || 'Generating...')}</pre>
          </div>
        </div>
        
        <div class="tab-content" id="tab-video-code">
          <div class="video-code-container">
            <div class="code-actions">
              <button class="btn btn-sm btn-secondary" onclick="copyVideoCode()">📋 Copy Code</button>
              <button class="btn btn-sm btn-primary" onclick="downloadVideoCode('${reel.id}')">⬇️ Download Project</button>
            </div>
            <pre class="code-text"><code>${escapeHtml(reel.videoCode || 'Generating video code...')}</code></pre>
            <div class="code-instructions">
              <h4>How to render this video:</h4>
              <ol>
                <li>Install Remotion: <code>npm create video@latest</code></li>
                <li>Replace the component code with the code above</li>
                <li>Add your voiceover file to the project</li>
                <li>Run: <code>npx remotion render</code></li>
              </ol>
            </div>
          </div>
        </div>
        
        <div class="tab-content" id="tab-voiceover">
          ${reel.voiceoverUrl ? `
            <div class="voiceover-player">
              <audio controls src="${reel.voiceoverUrl}" style="width:100%"></audio>
              <button class="btn btn-secondary" style="margin-top:16px;display:block;width:100%;" onclick="downloadVoiceover('${reel.id}')">Download MP3</button>
            </div>
          ` : '<p class="no-content">Voiceover generating...</p>'}
        </div>
        
        <div class="reel-meta">
          <span>Created: ${formatDate(reel.createdAt)}</span>
          <span>Views: ${formatNumber(reel.views)}</span>
          <span>Likes: ${formatNumber(reel.likes)}</span>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    
    // Tab switching
    modal.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        modal.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        modal.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        modal.querySelector(`#tab-${btn.dataset.tab}`).classList.add('active');
      });
    });
    
    // Store video code for copy function
    window.currentVideoCode = reel.videoCode;
    
    const closeModal = () => { modal.classList.remove('active'); setTimeout(() => modal.remove(), 300); };
    modal.querySelector('.view-reel-overlay').addEventListener('click', closeModal);
    modal.querySelector('.view-reel-close').addEventListener('click', closeModal);
  } catch (error) {
    showToast('Failed to load reel', 'error');
  }
}

function copyVideoCode() {
  if (window.currentVideoCode) {
    navigator.clipboard.writeText(window.currentVideoCode);
    showToast('Code copied to clipboard!', 'success');
  }
}

async function downloadVideoCode(reelId) {
  try {
    const { reel } = await api(`/api/reels/${reelId}`);
    
    // Create a downloadable project structure
    const projectContent = `# ReelForge Video Project
# Topic: ${reel.title}
# Created: ${new Date(reel.createdAt).toLocaleString()}

================================================================================
SETUP INSTRUCTIONS
================================================================================

1. Install Remotion:
   npx create-video@latest my-video
   cd my-video

2. Replace src/Root.tsx with the Video.tsx code below

3. Download the voiceover MP3 from the dashboard and add to public/ folder

4. Preview:
   npx remotion preview

5. Render final video:
   npx remotion render Video out/video.mp4

================================================================================
VIDEO CODE (Video.tsx)
================================================================================

${reel.videoCode || 'No video code generated yet'}

================================================================================
SCRIPT
================================================================================

${reel.script || 'No script generated yet'}

================================================================================
`;
    
    // Create and trigger download
    const blob = new Blob([projectContent], { type: 'text/plain;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reelforge-project-${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    showToast('Project downloaded!', 'success');
  } catch (error) {
    console.error('Download error:', error);
    showToast('Download failed: ' + error.message, 'error');
  }
}

async function downloadVoiceover(reelId) {
  try {
    const { reel } = await api(`/api/reels/${reelId}`);
    
    if (!reel.voiceoverUrl) {
      showToast('No voiceover available yet', 'error');
      return;
    }
    
    // Check if it's a base64 data URL
    if (reel.voiceoverUrl.startsWith('data:')) {
      // Extract base64 data and convert to blob
      const response = await fetch(reel.voiceoverUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `reelforge-voiceover-${Date.now()}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } else {
      // Regular URL - fetch and download
      const response = await fetch(reel.voiceoverUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `reelforge-voiceover-${Date.now()}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    }
    
    showToast('Voiceover downloaded!', 'success');
  } catch (error) {
    console.error('Voiceover download error:', error);
    showToast('Download failed: ' + error.message, 'error');
  }
}

async function deleteReel(reelId) {
  if (!confirm('Delete this reel? This cannot be undone.')) return;
  try {
    await api(`/api/reels/${reelId}`, { method: 'DELETE' });
    allReels = allReels.filter(r => r.id !== reelId);
    showToast('Reel deleted', 'success');
    if (currentPage === 'reels') renderReelsPage();
    else renderRecentReels(allReels);
  } catch (error) {
    showToast(error.message, 'error');
  }
}

/* ----------------------------------------
   Billing Portal
   ---------------------------------------- */
async function openBillingPortal() {
  try {
    const { url } = await api('/api/create-portal-session', { method: 'POST' });
    window.location.href = url;
  } catch (error) {
    showToast(error.message || 'Billing not configured yet', 'error');
  }
}

/* ----------------------------------------
   URL Params
   ---------------------------------------- */
function checkUrlParams() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('success') === 'true') {
    showToast('Payment successful! Welcome to your new plan 🎉', 'success');
    window.history.replaceState({}, '', '/dashboard.html');
    setTimeout(async () => { await checkAuth(); updatePlanStatus(); }, 1000);
  }
  if (params.get('canceled') === 'true') {
    showToast('Payment canceled', 'info');
    window.history.replaceState({}, '', '/dashboard.html');
  }
}

/* ----------------------------------------
   Helpers
   ---------------------------------------- */
function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const diff = Date.now() - date;
  const mins = Math.floor(diff / 60000), hrs = Math.floor(diff / 3600000), days = Math.floor(diff / 86400000);
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

function getTrendEmoji(score) {
  if (score >= 90) return '🔥';
  if (score >= 80) return '📈';
  if (score >= 70) return '✨';
  return '💡';
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function showToast(message, type = 'info') {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span class="toast-icon">${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}</span><span class="toast-message">${message}</span>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 4000);
}

// Make functions global
window.viewReel = viewReel;
window.deleteReel = deleteReel;
window.resetCreateModal = resetCreateModal;
window.openBillingPortal = openBillingPortal;
window.copyVideoCode = copyVideoCode;
window.downloadVideoCode = downloadVideoCode;
window.downloadVoiceover = downloadVoiceover;
