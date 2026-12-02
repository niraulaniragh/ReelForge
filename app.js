/* ========================================
   ReelForge - Main Application JS
   ======================================== */

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function() {
  initMobileMenu();
  initPricingToggle();
  initSmoothScroll();
  initNavbarScroll();
  initModals();
  initFAQAccordion();
  initDemoVideo();
  initFormValidation();
  initAnimations();
});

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
    <div class="modal-divider"><span>or continue with</span></div>
    <div class="social-login">
      <button type="button" class="btn btn-social btn-google">
        <svg viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
        Google
      </button>
      <button type="button" class="btn btn-social btn-github">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
        GitHub
      </button>
    </div>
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
      <div class="form-row">
        <label class="checkbox-label">
          <input type="checkbox" name="remember">
          <span>Remember me</span>
        </label>
        <a href="#" class="forgot-link">Forgot password?</a>
      </div>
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
    <div class="modal-divider"><span>or continue with</span></div>
    <div class="social-login">
      <button type="button" class="btn btn-social btn-google">
        <svg viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
        Google
      </button>
      <button type="button" class="btn btn-social btn-github">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
        GitHub
      </button>
    </div>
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
  const forms = document.querySelectorAll('.modal-form');
  forms.forEach(form => {
    form.addEventListener('submit', handleFormSubmit);
  });
  
  // Handle modal switching
  document.querySelectorAll('.modal-switch').forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const modal = this.dataset.modal || this.getAttribute('href').substring(1);
      openModal(modal);
    });
  });
  
  // Handle social login buttons
  document.querySelectorAll('.btn-social').forEach(btn => {
    btn.addEventListener('click', function() {
      const provider = this.classList.contains('btn-google') ? 'Google' : 'GitHub';
      showToast(`${provider} login coming soon! Use email for now.`, 'info');
    });
  });
}

async function handleFormSubmit(e) {
  e.preventDefault();
  
  const form = e.target;
  const submitBtn = form.querySelector('button[type="submit"]');
  const btnText = submitBtn.querySelector('.btn-text');
  const btnLoading = submitBtn.querySelector('.btn-loading');
  
  // Show loading state
  btnText.style.display = 'none';
  btnLoading.style.display = 'flex';
  submitBtn.disabled = true;
  
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // Get form data
  const formData = new FormData(form);
  const data = Object.fromEntries(formData);
  
  // Store in localStorage (demo purposes)
  if (form.id === 'signup-form') {
    localStorage.setItem('reelforge_user', JSON.stringify({
      name: data.name,
      email: data.email,
      plan: 'trial',
      reelsRemaining: 3,
      trialEnds: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
    }));
    
    showToast('Account created! Welcome to ReelForge 🎉', 'success');
    closeModal();
    
    // Redirect to dashboard (or show success)
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 1000);
  } else if (form.id === 'login-form') {
    const user = localStorage.getItem('reelforge_user');
    if (user) {
      showToast('Welcome back! 👋', 'success');
      closeModal();
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1000);
    } else {
      showToast('No account found. Please sign up first.', 'error');
      btnText.style.display = 'block';
      btnLoading.style.display = 'none';
      submitBtn.disabled = false;
    }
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
   Form Validation
   ---------------------------------------- */
function initFormValidation() {
  // Add real-time validation styling
  document.addEventListener('input', (e) => {
    if (e.target.matches('input[required]')) {
      const input = e.target;
      if (input.validity.valid) {
        input.classList.remove('invalid');
        input.classList.add('valid');
      } else {
        input.classList.remove('valid');
        input.classList.add('invalid');
      }
    }
  });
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

/* ----------------------------------------
   Utility: Check if user is logged in
   ---------------------------------------- */
function isLoggedIn() {
  return localStorage.getItem('reelforge_user') !== null;
}

function getUser() {
  const user = localStorage.getItem('reelforge_user');
  return user ? JSON.parse(user) : null;
}

// Update nav if logged in
document.addEventListener('DOMContentLoaded', () => {
  const user = getUser();
  if (user) {
    const loginLink = document.querySelector('a[href="#login"]');
    const signupBtn = document.querySelector('.nav-actions .btn-primary');
    
    if (loginLink) {
      loginLink.textContent = 'Dashboard';
      loginLink.href = 'dashboard.html';
    }
    if (signupBtn) {
      signupBtn.textContent = user.name.split(' ')[0];
      signupBtn.href = 'dashboard.html';
    }
  }
});
