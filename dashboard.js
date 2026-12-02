/* ========================================
   ReelForge Dashboard JS
   ======================================== */

document.addEventListener('DOMContentLoaded', function() {
  // Check if user is logged in
  const user = getUser();
  if (!user) {
    window.location.href = 'index.html';
    return;
  }
  
  initDashboard(user);
  initSidebar();
  initCreateModal();
  initQuickActions();
  initTrendingItems();
});

/* ----------------------------------------
   Initialize Dashboard
   ---------------------------------------- */
function initDashboard(user) {
  // Set user name
  const userName = document.getElementById('user-name');
  if (userName && user.name) {
    userName.textContent = user.name.split(' ')[0];
  }
  
  // Update trial status
  const trialStatus = document.getElementById('trial-status');
  const trialBanner = document.getElementById('trial-banner');
  
  if (user.plan === 'trial' && user.trialEnds) {
    const trialEnd = new Date(user.trialEnds);
    const now = new Date();
    const daysLeft = Math.max(0, Math.ceil((trialEnd - now) / (1000 * 60 * 60 * 24)));
    const reelsLeft = user.reelsRemaining || 0;
    
    if (trialStatus) {
      trialStatus.textContent = `${daysLeft} days remaining • ${reelsLeft} reels left`;
    }
    
    if (daysLeft === 0 && trialBanner) {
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
        <a href="index.html#pricing" class="btn btn-sm btn-primary">Upgrade now</a>
      `;
      trialBanner.style.borderColor = 'var(--warning)';
    }
  } else if (user.plan !== 'trial' && trialBanner) {
    trialBanner.style.display = 'none';
  }
  
  // Load stats from localStorage
  const stats = getStats();
  document.getElementById('total-reels').textContent = stats.reels || 0;
  document.getElementById('total-views').textContent = formatNumber(stats.views || 0);
  document.getElementById('total-likes').textContent = formatNumber(stats.likes || 0);
  document.getElementById('viral-hits').textContent = stats.viral || 0;
  
  // Load reels
  const reels = getReels();
  if (reels.length > 0) {
    document.getElementById('reels-empty').style.display = 'none';
    document.getElementById('reels-list').style.display = 'block';
    renderReels(reels);
  }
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
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('reelforge_user');
      window.location.href = 'index.html';
    });
  }
  
  // Nav items - show coming soon for non-implemented features
  document.querySelectorAll('.nav-item:not(.active):not(#logout-btn):not([href="index.html"])').forEach(item => {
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
      const user = getUser();
      if (user.plan === 'trial' && user.reelsRemaining <= 0) {
        showToast('No reels left in your trial. Please upgrade!', 'error');
        return;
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
    if (i === 0) step.classList.add('done');
    if (i === 1) step.classList.add('active');
  });
}

async function startGeneration(topic) {
  // Show step 2 (generation)
  document.querySelector('.create-step[data-step="1"]').classList.remove('active');
  document.querySelector('.create-step[data-step="2"]').classList.add('active');
  
  const progressSteps = document.querySelectorAll('.generation-progress .progress-step');
  
  // Simulate progress
  for (let i = 1; i < progressSteps.length; i++) {
    await sleep(1500 + Math.random() * 1000);
    progressSteps[i - 1].classList.remove('active');
    progressSteps[i - 1].classList.add('done');
    progressSteps[i].classList.add('active');
  }
  
  // Final step
  await sleep(1500);
  progressSteps[progressSteps.length - 1].classList.remove('active');
  progressSteps[progressSteps.length - 1].classList.add('done');
  
  // Show step 3 (preview)
  await sleep(500);
  document.querySelector('.create-step[data-step="2"]').classList.remove('active');
  document.querySelector('.create-step[data-step="3"]').classList.add('active');
  
  // Save reel
  saveReel({
    id: Date.now(),
    topic: topic,
    createdAt: new Date().toISOString(),
    views: 0,
    likes: 0
  });
  
  // Update user reels remaining
  const user = getUser();
  if (user.plan === 'trial') {
    user.reelsRemaining = Math.max(0, (user.reelsRemaining || 3) - 1);
    localStorage.setItem('reelforge_user', JSON.stringify(user));
  }
  
  // Update stats
  const stats = getStats();
  stats.reels = (stats.reels || 0) + 1;
  localStorage.setItem('reelforge_stats', JSON.stringify(stats));
  
  showToast('Reel created successfully! 🎉', 'success');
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
  document.querySelectorAll('.trending-item .btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const topic = btn.closest('.trending-item').querySelector('h4').textContent;
      document.getElementById('topic-input').value = topic;
      document.getElementById('create-modal').classList.add('active');
      resetCreateModal();
    });
  });
}

/* ----------------------------------------
   Render Reels
   ---------------------------------------- */
function renderReels(reels) {
  const container = document.getElementById('reels-list');
  if (!container) return;
  
  container.innerHTML = reels.slice(0, 5).map(reel => `
    <div class="reel-item">
      <div class="reel-thumb">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor"/>
        </svg>
      </div>
      <div class="reel-info">
        <h4>${reel.topic}</h4>
        <span>${formatDate(reel.createdAt)} • ${formatNumber(reel.views)} views</span>
      </div>
      <button class="btn btn-sm btn-secondary">View</button>
    </div>
  `).join('');
  
  // Add click handler for view buttons
  container.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', () => {
      showToast('Reel preview coming soon!', 'info');
    });
  });
}

/* ----------------------------------------
   Helper Functions
   ---------------------------------------- */
function getUser() {
  const user = localStorage.getItem('reelforge_user');
  return user ? JSON.parse(user) : null;
}

function getStats() {
  const stats = localStorage.getItem('reelforge_stats');
  return stats ? JSON.parse(stats) : { reels: 0, views: 0, likes: 0, viral: 0 };
}

function getReels() {
  const reels = localStorage.getItem('reelforge_reels');
  return reels ? JSON.parse(reels) : [];
}

function saveReel(reel) {
  const reels = getReels();
  reels.unshift(reel);
  localStorage.setItem('reelforge_reels', JSON.stringify(reels));
}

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
