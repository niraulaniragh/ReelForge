/* ========================================
   ReelForge - Main Application JS
   Full API Integration
   ======================================== */

// API Base URL
const API_URL = '';

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function() {
  initCookieConsent();
  initMobileMenu();
  initPricingToggle();
  initSmoothScroll();
  initNavbarScroll();
  initModals();
  initFAQAccordion();
  initDemoVideo();
  initAnimations();
  checkAuthState();
});

/* ----------------------------------------
   Cookie Consent
   ---------------------------------------- */
function initCookieConsent() {
  const banner = document.getElementById('cookie-banner');
  const blockedOverlay = document.getElementById('blocked-overlay');
  const acceptBtn = document.getElementById('accept-cookies');
  const rejectBtn = document.getElementById('reject-cookies');
  const reconsiderBtn = document.getElementById('reconsider-cookies');
  
  if (!banner) return;
  
  // Check if user already made a choice
  const consent = localStorage.getItem('reelforge_cookie_consent');
  
  if (consent === 'accepted') {
    banner.classList.add('hidden');
    return;
  } else if (consent === 'rejected') {
    banner.classList.add('hidden');
    blockedOverlay.classList.add('show');
    return;
  }
  
  // Show banner after a short delay
  setTimeout(() => {
    banner.classList.add('show');
  }, 1000);
  
  // Accept cookies
  acceptBtn?.addEventListener('click', () => {
    localStorage.setItem('reelforge_cookie_consent', 'accepted');
    banner.classList.remove('show');
    setTimeout(() => banner.classList.add('hidden'), 300);
    showToast('Welcome to ReelForge! 🎉', 'success');
  });
  
  // Reject cookies
  rejectBtn?.addEventListener('click', () => {
    localStorage.setItem('reelforge_cookie_consent', 'rejected');
    banner.classList.remove('show');
    setTimeout(() => {
      banner.classList.add('hidden');
      blockedOverlay.classList.add('show');
    }, 300);
  });
  
  // Reconsider (from blocked screen)
  reconsiderBtn?.addEventListener('click', () => {
    localStorage.removeItem('reelforge_cookie_consent');
    blockedOverlay.classList.remove('show');
    setTimeout(() => {
      banner.classList.remove('hidden');
      banner.classList.add('show');
    }, 100);
  });
}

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
   Auth State Check
   ---------------------------------------- */
async function checkAuthState() {
  try {
    const { user } = await api('/api/auth/me');
    updateUIForLoggedInUser(user);
  } catch (error) {
    // Not logged in - that's fine for landing page
  }
}

function updateUIForLoggedInUser(user) {
  const loginLink = document.querySelector('a[href="#login"]');
  const signupBtn = document.querySelector('.nav-actions .btn-primary');
  
  if (loginLink) {
    loginLink.textContent = 'Dashboard';
    loginLink.href = '/dashboard.html';
  }
  if (signupBtn) {
    signupBtn.textContent = user.name.split(' ')[0];
    signupBtn.href = '/dashboard.html';
  }
}

/* ----------------------------------------
   Mobile Menu
   ---------------------------------------- */
function initMobileMenu() {
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const navLinks = document.querySelector('.nav-links');
  const navActions = document.querySelector('.nav-actions');
  
  if (!menuBtn) return;
  
  menuBtn.addEventListener('click', function() {
    this.classList.toggle('active');
    navLinks?.classList.toggle('active');
    navActions?.classList.toggle('active');
    document.body.classList.toggle('menu-open');
  });
  
  // Close menu when clicking a link
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      menuBtn.classList.remove('active');
      navLinks?.classList.remove('active');
      navActions?.classList.remove('active');
      document.body.classList.remove('menu-open');
    });
  });
}

/* ----------------------------------------
   Pricing Toggle (Monthly/Yearly)
   ---------------------------------------- */
function initPricingToggle() {
  const toggle = document.querySelector('.toggle-switch');
  const priceAmounts = document.querySelectorAll('.price-amount[data-monthly]');
  const priceBilled = document.querySelectorAll('.price-billed[data-monthly]');
  const toggleLabels = document.querySelectorAll('.toggle-label');
  
  if (!toggle) return;
  
  let isYearly = toggle.dataset.active === 'yearly';
  
  function updatePrices() {
    const period = isYearly ? 'yearly' : 'monthly';
    
    priceAmounts.forEach(el => {
      el.textContent = '$' + el.dataset[period];
    });
    
    priceBilled.forEach(el => {
      el.textContent = el.dataset[period];
    });
    
    toggleLabels.forEach(label => {
      if (label.dataset.period === period) {
        label.classList.add('active');
      } else {
        label.classList.remove('active');
      }
    });
    
    toggle.dataset.active = period;
  }
  
  // Initialize
  updatePrices();
  
  toggle.addEventListener('click', function() {
    isYearly = !isYearly;
    updatePrices();
  });
  
  // Also allow clicking the labels
  toggleLabels.forEach(label => {
    label.addEventListener('click', function() {
      isYearly = this.dataset.period === 'yearly';
      updatePrices();
    });
  });
}

/* ----------------------------------------
   Smooth Scrolling
   ---------------------------------------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      
      // Skip if it's a modal trigger
      if (href === '#signup' || href === '#login' || href === '#demo') {
        e.preventDefault();
        openModal(href.substring(1));
        return;
      }
      
      // Skip if href is just "#"
      if (href === '#') return;
      
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const navHeight = document.querySelector('.navbar')?.offsetHeight || 0;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

/* ----------------------------------------
   Navbar Scroll Effect
   ---------------------------------------- */
function initNavbarScroll() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;
  
  let lastScroll = 0;
  
  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    // Add/remove scrolled class
    if (currentScroll > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    
    // Hide/show on scroll direction (optional)
    if (currentScroll > lastScroll && currentScroll > 500) {
      navbar.classList.add('hidden');
    } else {
      navbar.classList.remove('hidden');
    }
    
    lastScroll = currentScroll;
  });
}

/* ----------------------------------------
   Modals (Signup, Login, Demo)
   ---------------------------------------- */
function initModals() {
  // Create modal container if it doesn't exist
  if (!document.getElementById('modal-container')) {
    const modalContainer = document.createElement('div');
    modalContainer.id = 'modal-container';
    modalContainer.innerHTML = `
      <div class="modal-overlay"></div>
      <div class="modal-content">
        <button class="modal-close" aria-label="Close">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>
        <div class="modal-body"></div>
      </div>
    `;
    document.body.appendChild(modalContainer);
    
    // Close modal events
    modalContainer.querySelector('.modal-overlay').addEventListener('click', closeModal);
    modalContainer.querySelector('.modal-close').addEventListener('click', closeModal);
    
    // Close on escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }
}

function openModal(type) {
  const container = document.getElementById('modal-container');
  const body = container.querySelector('.modal-body');
  
  let content = '';
  
  switch(type) {
    case 'signup':
      content = getSignupModal();
      break;
    case 'login':
      content = getLoginModal();
      break;
    case 'demo':
      content = getDemoModal();
      break;
    default:
      content = getSignupModal();
  }
  
  body.innerHTML = content;
  container.classList.add('active');
  document.body.classList.add('modal-open');
  
  // Initialize form in modal
  initModalForm();
}

function closeModal() {
  const container = document.getElementById('modal-container');
  container?.classList.remove('active');
  document.body.classList.remove('modal-open');
}

function getSignupModal() {
  return `
    <div class="modal-header">
      <h2>Start your free trial</h2>
      <p>3 days free • 3 reels included • No credit card required</p>
    </div>
    <form class="modal-form" id="signup-form">
      <div class="form-group">
        <label for="signup-name">Full name</label>
        <input type="text" id="signup-name" name="name" required placeholder="John Doe">
      </div>
      <div class="form-group">
        <label for="signup-email">Email address</label>
        <input type="email" id="signup-email" name="email" required placeholder="john@example.com">
      </div>
      <div class="form-group">
        <label for="signup-password">Password</label>
        <input type="password" id="signup-password" name="password" required placeholder="At least 8 characters" minlength="8">
      </div>
      <div class="form-error" id="signup-error" style="display:none;"></div>
      <button type="submit" class="btn btn-primary btn-full">
        <span class="btn-text">Create account</span>
        <span class="btn-loading" style="display:none;">
          <svg class="spinner" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" fill="none" stroke-dasharray="30 70"/></svg>
          Creating...
        </span>
      </button>
      <p class="form-footer">
        Already have an account? <a href="#login" class="modal-switch" data-modal="login">Log in</a>
      </p>
    </form>
  `;
}

function getLoginModal() {
  return `
    <div class="modal-header">
      <h2>Welcome back</h2>
      <p>Log in to your ReelForge account</p>
    </div>
    <form class="modal-form" id="login-form">
      <div class="form-group">
        <label for="login-email">Email address</label>
        <input type="email" id="login-email" name="email" required placeholder="john@example.com">
      </div>
      <div class="form-group">
        <label for="login-password">Password</label>
        <input type="password" id="login-password" name="password" required placeholder="Your password">
      </div>
      <div class="form-error" id="login-error" style="display:none;"></div>
      <button type="submit" class="btn btn-primary btn-full">
        <span class="btn-text">Log in</span>
        <span class="btn-loading" style="display:none;">
          <svg class="spinner" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" fill="none" stroke-dasharray="30 70"/></svg>
          Logging in...
        </span>
      </button>
      <p class="form-footer">
        Don't have an account? <a href="#signup" class="modal-switch" data-modal="signup">Sign up free</a>
      </p>
    </form>
  `;
}

function getDemoModal() {
  return `
    <div class="modal-header">
      <h2>See ReelForge in action</h2>
      <p>Watch how we create viral reels automatically</p>
    </div>
    <div class="demo-video-container">
      <div class="demo-video-placeholder">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"/>
          <polygon points="10 8 16 12 10 16 10 8" fill="currentColor"/>
        </svg>
        <p>Demo video coming soon</p>
        <span>In the meantime, start your free trial to explore the dashboard</span>
      </div>
    </div>
    <a href="#signup" class="btn btn-primary btn-full modal-switch" data-modal="signup">Start free trial instead</a>
  `;
}

function initModalForm() {
  // Handle form submission
  const signupForm = document.getElementById('signup-form');
  const loginForm = document.getElementById('login-form');
  
  if (signupForm) {
    signupForm.addEventListener('submit', handleSignup);
  }
  
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }
  
  // Handle modal switching
  document.querySelectorAll('.modal-switch').forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const modal = this.dataset.modal || this.getAttribute('href').substring(1);
      openModal(modal);
    });
  });
}

async function handleSignup(e) {
  e.preventDefault();
  
  const form = e.target;
  const submitBtn = form.querySelector('button[type="submit"]');
  const btnText = submitBtn.querySelector('.btn-text');
  const btnLoading = submitBtn.querySelector('.btn-loading');
  const errorDiv = document.getElementById('signup-error');
  
  // Get form data
  const name = form.querySelector('#signup-name').value.trim();
  const email = form.querySelector('#signup-email').value.trim();
  const password = form.querySelector('#signup-password').value;
  
  // Show loading state
  btnText.style.display = 'none';
  btnLoading.style.display = 'flex';
  submitBtn.disabled = true;
  errorDiv.style.display = 'none';
  
  try {
    const data = await api('/api/auth/signup', {
      method: 'POST',
      body: { name, email, password }
    });
    
    showToast('Account created! Welcome to ReelForge 🎉', 'success');
    closeModal();
    
    // Redirect to dashboard
    setTimeout(() => {
      window.location.href = '/dashboard.html';
    }, 500);
    
  } catch (error) {
    errorDiv.textContent = error.message;
    errorDiv.style.display = 'block';
    btnText.style.display = 'block';
    btnLoading.style.display = 'none';
    submitBtn.disabled = false;
  }
}

async function handleLogin(e) {
  e.preventDefault();
  
  const form = e.target;
  const submitBtn = form.querySelector('button[type="submit"]');
  const btnText = submitBtn.querySelector('.btn-text');
  const btnLoading = submitBtn.querySelector('.btn-loading');
  const errorDiv = document.getElementById('login-error');
  
  // Get form data
  const email = form.querySelector('#login-email').value.trim();
  const password = form.querySelector('#login-password').value;
  
  // Show loading state
  btnText.style.display = 'none';
  btnLoading.style.display = 'flex';
  submitBtn.disabled = true;
  errorDiv.style.display = 'none';
  
  try {
    const data = await api('/api/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    
    showToast('Welcome back! 👋', 'success');
    closeModal();
    
    // Redirect to dashboard
    setTimeout(() => {
      window.location.href = '/dashboard.html';
    }, 500);
    
  } catch (error) {
    errorDiv.textContent = error.message;
    errorDiv.style.display = 'block';
    btnText.style.display = 'block';
    btnLoading.style.display = 'none';
    submitBtn.disabled = false;
  }
}

/* ----------------------------------------
   Toast Notifications
   ---------------------------------------- */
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

/* ----------------------------------------
   FAQ Accordion
   ---------------------------------------- */
function initFAQAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  
  faqItems.forEach(item => {
    const question = item.querySelector('h3');
    const answer = item.querySelector('p');
    
    if (!question || !answer) return;
    
    // Wrap in clickable container
    question.style.cursor = 'pointer';
    
    // Add toggle icon
    const icon = document.createElement('span');
    icon.className = 'faq-toggle';
    icon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>`;
    question.appendChild(icon);
    
    // Set initial state
    answer.style.maxHeight = '0';
    answer.style.overflow = 'hidden';
    answer.style.transition = 'max-height 0.3s ease, padding 0.3s ease';
    answer.style.paddingTop = '0';
    
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      
      // Close all others
      faqItems.forEach(other => {
        other.classList.remove('open');
        const otherAnswer = other.querySelector('p');
        if (otherAnswer) {
          otherAnswer.style.maxHeight = '0';
          otherAnswer.style.paddingTop = '0';
        }
      });
      
      // Toggle current
      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
        answer.style.paddingTop = '12px';
      }
    });
  });
}

/* ----------------------------------------
   Demo Video
   ---------------------------------------- */
function initDemoVideo() {
  const demoBtn = document.querySelector('a[href="#demo"]');
  if (demoBtn) {
    demoBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal('demo');
    });
  }
}

/* ----------------------------------------
   Scroll Animations
   ---------------------------------------- */
function initAnimations() {
  // Add animation classes to elements
  const animateElements = document.querySelectorAll(
    '.feature-card, .step, .testimonial-card, .pricing-card, .faq-item'
  );
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });
  
  animateElements.forEach(el => {
    el.classList.add('animate-on-scroll');
    observer.observe(el);
  });
}

// Make showToast globally available
window.showToast = showToast;
