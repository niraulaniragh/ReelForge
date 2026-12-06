/* ========================================
   CrearVideoViral Clone - JavaScript
   ======================================== */

document.addEventListener('DOMContentLoaded', function() {
  initFAQ();
  initStickyFooter();
  initAnimations();
  initDemoAnimation();
});

/* ----------------------------------------
   FAQ Accordion
   ---------------------------------------- */
function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');
  
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    
    question.addEventListener('click', () => {
      // Close other items
      faqItems.forEach(other => {
        if (other !== item && other.classList.contains('active')) {
          other.classList.remove('active');
        }
      });
      
      // Toggle current item
      item.classList.toggle('active');
    });
  });
}

/* ----------------------------------------
   Sticky Footer
   ---------------------------------------- */
function initStickyFooter() {
  const stickyFooter = document.querySelector('.sticky-footer');
  const hero = document.querySelector('.hero');
  
  if (!stickyFooter || !hero) return;
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        stickyFooter.classList.remove('visible');
      } else {
        stickyFooter.classList.add('visible');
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
function initAnimations() {
  const animatedElements = document.querySelectorAll(
    '.pricing-card, .step-card, .easy-step, .review-card, .viral-card'
  );
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, index * 100);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });
  
  animatedElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });
}

/* ----------------------------------------
   Demo Animation
   ---------------------------------------- */
function initDemoAnimation() {
  const tasks = document.querySelectorAll('.task-list .task');
  
  if (tasks.length === 0) return;
  
  // Animate tasks when demo section is visible
  const demoSection = document.querySelector('.demo-container');
  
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
    task.style.opacity = '0.3';
    task.classList.remove('done');
    
    setTimeout(() => {
      task.style.opacity = '1';
      task.classList.add('done');
    }, (index + 1) * 600);
  });
}

/* ----------------------------------------
   Progress Animation in Step 2
   ---------------------------------------- */
const progressSection = document.querySelector('.progress-box');
if (progressSection) {
  const progressObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const progressFill = entry.target.querySelector('.progress-fill');
        const progressTasks = entry.target.querySelectorAll('.progress-task');
        
        if (progressFill) {
          progressFill.style.width = '0%';
          setTimeout(() => {
            progressFill.style.width = '80%';
          }, 300);
        }
        
        progressTasks.forEach((task, i) => {
          task.style.opacity = '0.3';
          setTimeout(() => {
            task.style.opacity = '1';
            if (i < 4) task.classList.add('done');
          }, (i + 1) * 400);
        });
        
        progressObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  
  progressObserver.observe(progressSection);
}

/* ----------------------------------------
   Smooth Scroll for Anchor Links
   ---------------------------------------- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      e.preventDefault();
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

/* ----------------------------------------
   Button Click Effects
   ---------------------------------------- */
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', function(e) {
    // Create ripple effect
    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position: absolute;
      background: rgba(255,255,255,0.3);
      border-radius: 50%;
      transform: scale(0);
      animation: ripple 0.6s ease-out;
      pointer-events: none;
    `;
    
    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size/2) + 'px';
    
    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    
    setTimeout(() => ripple.remove(), 600);
  });
});

// Add ripple animation style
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
   Counter Animation for Stats
   ---------------------------------------- */
function animateCounter(element, target, suffix = '') {
  const duration = 2000;
  const start = 0;
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Easing function
    const easeOut = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(start + (target - start) * easeOut);
    
    element.textContent = current + suffix;
    
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      element.textContent = target + suffix;
    }
  }
  
  requestAnimationFrame(update);
}

// Animate the big stat when visible
const bigStat = document.querySelector('.big-stat');
if (bigStat) {
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target, 410, ' M');
        entry.target.textContent = '+410 M';
        statObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  
  statObserver.observe(bigStat);
}
