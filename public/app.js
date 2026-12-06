/* ========================================
   ReelForge - Landing Page JavaScript
   ======================================== */

document.addEventListener('DOMContentLoaded', function() {
  initFAQ();
  initStickyCTA();
  initScrollAnimations();
  initDemoAnimation();
  initSmoothScroll();
  initButtonEffects();
});

/* ----------------------------------------
   FAQ Accordion
   ---------------------------------------- */
function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');
  
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    
    question.addEventListener('click', () => {
      // Close others
      faqItems.forEach(other => {
        if (other !== item && other.classList.contains('active')) {
          other.classList.remove('active');
        }
      });
      
      // Toggle current
      item.classList.toggle('active');
    });
  });
}

/* ----------------------------------------
   Sticky CTA
   ---------------------------------------- */
function initStickyCTA() {
  const stickyCTA = document.querySelector('.sticky-cta');
  const hero = document.querySelector('.hero');
  
  if (!stickyCTA || !hero) return;
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        stickyCTA.classList.remove('visible');
      } else {
        stickyCTA.classList.add('visible');
      }
    });
  }, {
    threshold: 0,
    rootMargin: '-100px 0px 0px 0px'
  });
  
  observer.observe(hero);
}

/* ----------------------------------------
   Scroll Animations
   ---------------------------------------- */
function initScrollAnimations() {
  const animatedElements = document.querySelectorAll(
    '.feature-card, .step-card, .stat-card, .testimonial-card, .pricing-card, .requirement'
  );
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, index * 50);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });
  
  animatedElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });
}

/* ----------------------------------------
   Demo Animation
   ---------------------------------------- */
function initDemoAnimation() {
  const demoSection = document.querySelector('.demo-container');
  const tasks = document.querySelectorAll('.task-list .task');
  
  if (!demoSection || tasks.length === 0) return;
  
  // Reset tasks initially
  tasks.forEach(task => {
    task.classList.remove('done');
  });
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateTasks(tasks);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.5
  });
  
  observer.observe(demoSection);
}

function animateTasks(tasks) {
  tasks.forEach((task, index) => {
    setTimeout(() => {
      task.classList.add('done');
    }, (index + 1) * 400);
  });
}

/* ----------------------------------------
   Smooth Scroll
   ---------------------------------------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const offset = 80; // Account for sticky header if any
        const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - offset;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

/* ----------------------------------------
   Button Effects
   ---------------------------------------- */
function initButtonEffects() {
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      // Ripple effect
      const ripple = document.createElement('span');
      ripple.style.cssText = `
        position: absolute;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s ease-out;
        pointer-events: none;
      `;
      
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      
      this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(ripple);
      
      setTimeout(() => ripple.remove(), 600);
    });
  });
}

// Add ripple animation
const style = document.createElement('style');
style.textContent = `
  @keyframes ripple {
    to {
      transform: scale(4);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

/* ----------------------------------------
   Buy Button Handlers
   ---------------------------------------- */
document.getElementById('buy-starter')?.addEventListener('click', function(e) {
  e.preventDefault();
  // Replace with your payment link (Stripe, Gumroad, LemonSqueezy, etc.)
  alert('Payment integration coming soon! This will redirect to checkout for Starter ($39).');
  // window.location.href = 'YOUR_STRIPE_PAYMENT_LINK';
});

document.getElementById('buy-pro')?.addEventListener('click', function(e) {
  e.preventDefault();
  // Replace with your payment link
  alert('Payment integration coming soon! This will redirect to checkout for Pro ($79).');
  // window.location.href = 'YOUR_STRIPE_PAYMENT_LINK';
});

/* ----------------------------------------
   Stats Counter Animation
   ---------------------------------------- */
function animateCounter(element, target, suffix = '', prefix = '') {
  const duration = 2000;
  const start = 0;
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easeOut = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(start + (target - start) * easeOut);
    
    element.textContent = prefix + current.toLocaleString() + suffix;
    
    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }
  
  requestAnimationFrame(update);
}

// Animate stats when visible
const statsSection = document.querySelector('.stats-grid');
if (statsSection) {
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const statNumbers = entry.target.querySelectorAll('.stat-number');
        statNumbers.forEach(stat => {
          const text = stat.textContent;
          if (text.includes('M+')) {
            animateCounter(stat, 2, 'M+');
          } else if (text.includes('500+')) {
            animateCounter(stat, 500, '+');
          }
        });
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  
  statsObserver.observe(statsSection);
}

/* ----------------------------------------
   Console Easter Egg
   ---------------------------------------- */
console.log('%c🎬 ReelForge', 'font-size: 24px; font-weight: bold; color: #6366f1;');
console.log('%cYour AI makes the reels. You just upload them.', 'font-size: 14px; color: #a1a1aa;');
console.log('%cInterested in the tech? Get ReelForge at reelforge.app', 'font-size: 12px; color: #52525b;');
