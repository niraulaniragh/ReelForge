/* ========================================
   ReelForge Dashboard JS
   Full API Integration
   ======================================== */

// API Base URL
const API_URL = '';

// Current user state
let currentUser = null;

document.addEventListener('DOMContentLoaded', async function() {
  // Check cookie consent first
  const consent = localStorage.getItem('reelforge_cookie_consent');
  if (consent !== 'accepted') {
    const blockedOverlay = document.getElementById('blocked-overlay');
    if (blockedOverlay) {
      blockedOverlay.classList.add('show');
    }
    return; // Don't load dashboard
  }
  
  // Check authentication
  const isAuth = await checkAuth();
  if (!isAuth) {
    window.location.href = '/index.html';
    return;
  }
  
  // Initialize dashboard
  await initDashboard();
  initSidebar();
  initCreateModal();
  initQuickActions();
  initTrendingItems();
  checkUrlParams();
});

/* ----------------------------------------
   API Helper
   ---------------------------------------- */
async function api(endpoint, options = {}) {
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    ...options
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${API_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
}

/* ----------------------------------------
   Check Authentication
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
  // Set user name
  const userName = document.getElementById('user-name');
  if (userName && currentUser.name) {
    userName.textContent = currentUser.name.split(' ')[0];
  }
  
  // Update trial/plan status
  updatePlanStatus();
  
  // Load stats
  await loadStats();
  
  // Load reels
  await loadReels();
  
  // Load trending topics
  await loadTrending();
}

function updatePlanStatus() {
  const trialBanner = document.getElementById('trial-banner');
  const trialStatus = document.getElementById('trial-status');
  
  if (!trialBanner) return;
  
  if (currentUser.plan === 'trial') {
    const trialEnd = new Date(currentUser.trialEndsAt);
    const now = new Date();
    const daysLeft = Math.max(0, Math.ceil((trialEnd - now) / (1000 * 60 * 60 * 24)));
    
    if (daysLeft > 0) {
      trialStatus.textContent = `${daysLeft} days remaining • ${currentUser.reelsRemaining} reels left`;
    } else {
      trialBanner.innerHTML = `
        <div class="trial-info">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <div>
            <strong>Trial Expired</strong>
            <span>Upgrade to continue creating reels</span>
          </div>
        </div>
        <a href="/index.html#pricing" class="btn btn-sm btn-primary">Upgrade now</a>
      `;
      trialBanner.style.borderColor = 'var(--warning)';
    }
  } else if (currentUser.plan === 'expired') {
    trialBanner.innerHTML = `
      <div class="trial-info">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <div>
          <strong>Subscription Expired</strong>
          <span>Renew to continue creating reels</span>
        </div>
      </div>
      <a href="/index.html#pricing" class="btn btn-sm btn-primary">Renew now</a>
    `;
    trialBanner.style.borderColor = 'var(--error)';
  } else {
    // Active paid plan
    const planNames = { creator: 'Creator', pro: 'Pro', autopilot: 'Autopilot' };
    trialBanner.innerHTML = `
      <div class="trial-info">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
          <polyline points="22 4 12 14.01 9 11.01"/>
        </svg>
        <div>
          <strong>${planNames[currentUser.plan] || 'Pro'} Plan</strong>
          <span>${currentUser.plan === 'autopilot' ? 'Unlimited reels' : currentUser.reelsRemaining + ' reels remaining this month'}</span>
        </div>
      </div>
      <button class="btn btn-sm btn-secondary" id="manage-billing-btn">Manage billing</button>
    `;
    trialBanner.style.borderColor = 'var(--success)';
    trialBanner.style.background = 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(34, 197, 94, 0.05) 100%)';
    
    // Add manage billing handler
    setTimeout(() => {
      document.getElementById('manage-billing-btn')?.addEventListener('click', openBillingPortal);
    }, 0);
  }
}

async function loadStats() {
  try {
    const { stats } = await api('/api/stats');
    
    document.getElementById('total-reels').textContent = stats.reelsCreated || 0;
    document.getElementById('total-views').textContent = formatNumber(stats.totalViews || 0);
    document.getElementById('total-likes').textContent = formatNumber(stats.totalLikes || 0);
    document.getElementById('viral-hits').textContent = stats.viralHits || 0;
  } catch (error) {
    console.error('Failed to load stats:', error);
  }
}

async function loadReels() {
  try {
    const { reels } = await api('/api/reels');
    
    const reelsEmpty = document.getElementById('reels-empty');
    const reelsList = document.getElementById('reels-list');
    
    if (reels.length === 0) {
      reelsEmpty.style.display = 'flex';
      reelsList.style.display = 'none';
    } else {
      reelsEmpty.style.display = 'none';
      reelsList.style.display = 'block';
      renderReels(reels);
    }
  } catch (error) {
    console.error('Failed to load reels:', error);
  }
}

async function loadTrending() {
  try {
    const { topics } = await api('/api/trending');
    const trendingList = document.querySelector('.trending-list');
    
    if (trendingList && topics.length > 0) {
      trendingList.innerHTML = topics.slice(0, 4).map((topic, i) => `
        <div class="trending-item" data-topic="${escapeHtml(topic.title)}">
          <span class="trending-rank">${i + 1}</span>
          <div class="trending-info">
            <h4>${escapeHtml(topic.title)}</h4>
            <span class="trending-meta">${getTrendEmoji(topic.trend_score)} ${formatNumber(topic.avg_views)} avg views • ${topic.category || 'General'}</span>
          </div>
          <button class="btn btn-sm btn-primary use-topic-btn">Use</button>
        </div>
      `).join('');
      
      // Add click handlers
      initTrendingItems();
    }
  } catch (error) {
    console.error('Failed to load trending:', error);
  }
}

function renderReels(reels) {
  const container = document.getElementById('reels-list');
  if (!container) return;
  
  container.innerHTML = reels.slice(0, 5).map(reel => `
    <div class="reel-item" data-id="${reel.id}">
      <div class="reel-thumb">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor"/>
        </svg>
      </div>
      <div class="reel-info">
        <h4>${escapeHtml(reel.title)}</h4>
        <span>${formatDate(reel.created_at)} • ${reel.status === 'completed' ? formatNumber(reel.views) + ' views' : reel.status}</span>
      </div>
      <button class="btn btn-sm btn-secondary view-reel-btn">View</button>
    </div>
  `).join('');
  
  // Add click handlers
  container.querySelectorAll('.view-reel-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const reelId = this.closest('.reel-item').dataset.id;
      viewReel(reelId);
    });
  });
}

/* ----------------------------------------
   Sidebar
   ---------------------------------------- */
function initSidebar() {
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebar = document.querySelector('.dashboard-sidebar');
  
  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('active');
    });
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 768 && 
          !sidebar.contains(e.target) && 
          !sidebarToggle.contains(e.target)) {
        sidebar.classList.remove('active');
      }
    });
  }
  
  // Logout
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await api('/api/auth/logout', { method: 'POST' });
        window.location.href = '/index.html';
      } catch (error) {
        // Still redirect on error
        window.location.href = '/index.html';
      }
    });
  }
  
  // Nav items - show coming soon for non-implemented features
  document.querySelectorAll('.sidebar-nav .nav-item:not(.active)').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('This feature is coming soon!', 'info');
    });
  });
}

/* ----------------------------------------
   Create Modal
   ---------------------------------------- */
function initCreateModal() {
  const modal = document.getElementById('create-modal');
  const closeBtn = document.getElementById('close-create-modal');
  const overlay = modal?.querySelector('.create-modal-overlay');
  const createBtns = document.querySelectorAll('#create-reel-btn, #create-first-btn, #action-create');
  const generateBtn = document.getElementById('generate-btn');
  const topicInput = document.getElementById('topic-input');
  const suggestionChips = document.querySelectorAll('.suggestion-chip');
  
  // Open modal
  createBtns.forEach(btn => {
    btn?.addEventListener('click', () => {
      // Check if user can create reels
      if (currentUser.plan === 'trial' || currentUser.plan === 'expired') {
        if (currentUser.reelsRemaining <= 0) {
          showToast('No reels left. Please upgrade!', 'error');
          return;
        }
      }
      
      modal.classList.add('active');
      resetCreateModal();
    });
  });
  
  // Close modal
  closeBtn?.addEventListener('click', closeCreateModal);
  overlay?.addEventListener('click', closeCreateModal);
  
  // Generate reel
  generateBtn?.addEventListener('click', () => {
    const topic = topicInput?.value.trim();
    if (!topic) {
      showToast('Please enter a topic', 'error');
      return;
    }
    startGeneration(topic);
  });
  
  // Enter key to generate
  topicInput?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      generateBtn?.click();
    }
  });
  
  // Suggestion chips
  suggestionChips.forEach(chip => {
    chip.addEventListener('click', () => {
      topicInput.value = chip.textContent;
      startGeneration(chip.textContent);
    });
  });
}

function closeCreateModal() {
  const modal = document.getElementById('create-modal');
  modal?.classList.remove('active');
}

function resetCreateModal() {
  const steps = document.querySelectorAll('.create-step');
  steps.forEach((step, i) => {
    step.classList.toggle('active', i === 0);
  });
  
  const topicInput = document.getElementById('topic-input');
  if (topicInput) topicInput.value = '';
  
  // Reset progress steps
  const progressSteps = document.querySelectorAll('.generation-progress .progress-step');
  progressSteps.forEach((step, i) => {
    step.classList.remove('done', 'active');
    if (i === 0) step.classList.add('active');
  });
}

async function startGeneration(topic) {
  // Show step 2 (generation)
  document.querySelector('.create-step[data-step="1"]').classList.remove('active');
  document.querySelector('.create-step[data-step="2"]').classList.add('active');
  
  const progressSteps = document.querySelectorAll('.generation-progress .progress-step');
  
  try {
    // Create reel via API
    const { reel } = await api('/api/reels', {
      method: 'POST',
      body: { topic }
    });
    
    // Simulate progress animation
    for (let i = 0; i < progressSteps.length; i++) {
      await sleep(1000 + Math.random() * 500);
      progressSteps[i].classList.remove('active');
      progressSteps[i].classList.add('done');
      if (i + 1 < progressSteps.length) {
        progressSteps[i + 1].classList.add('active');
      }
    }
    
    // Show step 3 (preview)
    await sleep(500);
    document.querySelector('.create-step[data-step="2"]').classList.remove('active');
    document.querySelector('.create-step[data-step="3"]').classList.add('active');
    
    // Update user state
    if (currentUser.plan === 'trial') {
      currentUser.reelsRemaining = Math.max(0, currentUser.reelsRemaining - 1);
    }
    
    // Reload data
    await loadStats();
    await loadReels();
    updatePlanStatus();
    
    showToast('Reel created successfully! 🎉', 'success');
    
  } catch (error) {
    showToast(error.message, 'error');
    closeCreateModal();
  }
}

/* ----------------------------------------
   Quick Actions
   ---------------------------------------- */
function initQuickActions() {
  const actions = {
    'action-trends': 'Browse Trends',
    'action-schedule': 'Schedule Posts',
    'action-connect': 'Connect Accounts'
  };
  
  Object.entries(actions).forEach(([id, name]) => {
    document.getElementById(id)?.addEventListener('click', () => {
      showToast(`${name} coming soon!`, 'info');
    });
  });
}

/* ----------------------------------------
   Trending Items
   ---------------------------------------- */
function initTrendingItems() {
  document.querySelectorAll('.use-topic-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const topic = this.closest('.trending-item').dataset.topic;
      const topicInput = document.getElementById('topic-input');
      if (topicInput) {
        topicInput.value = topic;
      }
      document.getElementById('create-modal').classList.add('active');
      resetCreateModal();
      topicInput.value = topic;
    });
  });
}

/* ----------------------------------------
   View Reel
   ---------------------------------------- */
async function viewReel(reelId) {
  try {
    const { reel } = await api(`/api/reels/${reelId}`);
    
    // Create modal for viewing reel
    const modal = document.createElement('div');
    modal.className = 'view-reel-modal';
    modal.innerHTML = `
      <div class="view-reel-overlay"></div>
      <div class="view-reel-content">
        <button class="modal-close view-reel-close">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>
        <h2>${escapeHtml(reel.title)}</h2>
        <span class="reel-status status-${reel.status}">${reel.status}</span>
        
        ${reel.voiceoverUrl ? `
          <div class="voiceover-player">
            <h4>🎙️ Voiceover</h4>
            <audio controls src="${reel.voiceoverUrl}">
              Your browser does not support audio.
            </audio>
            <a href="${reel.voiceoverUrl}" download class="btn btn-sm btn-secondary">Download MP3</a>
          </div>
        ` : ''}
        
        <div class="script-container">
          <h4>📝 Script</h4>
          <pre class="script-text">${escapeHtml(reel.script || 'Generating...')}</pre>
        </div>
        
        <div class="reel-meta">
          <span>Created: ${formatDate(reel.createdAt)}</span>
          <span>Views: ${formatNumber(reel.views)}</span>
          <span>Likes: ${formatNumber(reel.likes)}</span>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('active'), 10);
    
    // Close handlers
    modal.querySelector('.view-reel-overlay').addEventListener('click', () => {
      modal.classList.remove('active');
      setTimeout(() => modal.remove(), 300);
    });
    modal.querySelector('.view-reel-close').addEventListener('click', () => {
      modal.classList.remove('active');
      setTimeout(() => modal.remove(), 300);
    });
    
  } catch (error) {
    showToast('Failed to load reel', 'error');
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
    showToast(error.message || 'Failed to open billing portal', 'error');
  }
}

/* ----------------------------------------
   Check URL Parameters
   ---------------------------------------- */
function checkUrlParams() {
  const params = new URLSearchParams(window.location.search);
  
  if (params.get('success') === 'true') {
    showToast('Payment successful! Welcome to your new plan 🎉', 'success');
    // Clean URL
    window.history.replaceState({}, '', '/dashboard.html');
    // Reload user data
    setTimeout(async () => {
      await checkAuth();
      updatePlanStatus();
    }, 1000);
  }
  
  if (params.get('canceled') === 'true') {
    showToast('Payment canceled', 'info');
    window.history.replaceState({}, '', '/dashboard.html');
  }
}

/* ----------------------------------------
   Helper Functions
   ---------------------------------------- */
function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now - date;
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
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

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function showToast(message, type = 'info') {
  // Remove existing toasts
  document.querySelectorAll('.toast').forEach(t => t.remove());
  
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">
      ${type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}
    </span>
    <span class="toast-message">${message}</span>
  `;
  
  document.body.appendChild(toast);
  
  // Trigger animation
  setTimeout(() => toast.classList.add('show'), 10);
  
  // Auto remove
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}
