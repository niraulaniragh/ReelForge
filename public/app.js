// ReelzFactory - Interactive JavaScript

document.addEventListener('DOMContentLoaded', () => {
  // Initialize all modules
  initNavbar();
  initDemo();
  initFAQ();
  initModals();
  initAnimations();
});

// ==========================================
// NAVBAR
// ==========================================
function initNavbar() {
  const navbar = document.querySelector('.nav');
  
  // Scroll effect - only if navbar exists
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }
  
  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        const offset = 80;
        const position = target.offsetTop - offset;
        window.scrollTo({
          top: position,
          behavior: 'smooth'
        });
      }
    });
  });
}

// ==========================================
// INTERACTIVE DEMO
// ==========================================
function initDemo() {
  const tabs = document.querySelectorAll('.demo-tab');
  const panels = document.querySelectorAll('.demo-panel');
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetPanel = tab.dataset.panel;
      
      // Update tabs
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      // Update panels
      panels.forEach(p => p.classList.remove('active'));
      document.getElementById(targetPanel).classList.add('active');
      
      // Reset and play animation for the new panel
      if (targetPanel === 'panel-create') {
        resetAndPlayCreateDemo();
      } else if (targetPanel === 'panel-tasks') {
        resetAndPlayTasksDemo();
      }
    });
  });
  
  // Demo input
  const demoInput = document.querySelector('.demo-input');
  const demoSubmit = document.querySelector('.demo-submit');
  
  if (demoSubmit) {
    demoSubmit.addEventListener('click', () => {
      const topic = demoInput.value.trim() || 'morning routine hacks';
      playCreateDemo(topic);
    });
    
    demoInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        demoSubmit.click();
      }
    });
  }
  
  // Initialize first demo
  setTimeout(() => {
    resetAndPlayCreateDemo();
  }, 500);
}

function resetAndPlayCreateDemo() {
  const chatArea = document.getElementById('demo-chat');
  if (!chatArea) return;
  
  chatArea.innerHTML = '';
  
  const messages = [
    { type: 'user', text: 'Create a viral reel about morning routine hacks', delay: 0 },
    { type: 'ai', text: 'Got it! I\'ll create a 30-second hook-based reel about morning routines. Analyzing viral patterns in this niche...', delay: 1000 },
    { type: 'ai', text: '✨ Done! Your reel script is ready:\n\n🎬 Hook: "Stop ruining your mornings with these 3 mistakes..."\n📱 Format: Quick cuts, 5 scenes\n⏱️ Duration: 28 seconds\n🎵 Music: Upbeat, trending audio', delay: 3000 }
  ];
  
  messages.forEach((msg, index) => {
    setTimeout(() => {
      addChatMessage(chatArea, msg.type, msg.text);
    }, msg.delay);
  });
}

function playCreateDemo(topic) {
  const chatArea = document.getElementById('demo-chat');
  if (!chatArea) return;
  
  chatArea.innerHTML = '';
  
  const messages = [
    { type: 'user', text: `Create a viral reel about ${topic}`, delay: 0 },
    { type: 'ai', text: `Analyzing "${topic}" for viral potential. Checking trending formats, hooks, and engagement patterns...`, delay: 800 },
    { type: 'ai', text: `✨ Script generated!\n\n🎬 Hook: "Nobody talks about this ${topic} secret..."\n📱 Format: Story-driven, 6 scenes\n⏱️ Duration: 32 seconds\n🔥 Viral score: 87/100`, delay: 2500 }
  ];
  
  messages.forEach((msg, index) => {
    setTimeout(() => {
      addChatMessage(chatArea, msg.type, msg.text);
    }, msg.delay);
  });
}

function addChatMessage(container, type, text) {
  const msgDiv = document.createElement('div');
  msgDiv.className = 'chat-message';
  
  const avatar = document.createElement('div');
  avatar.className = `chat-avatar ${type}`;
  avatar.textContent = type === 'user' ? '👤' : '🤖';
  
  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble';
  bubble.innerHTML = `<p>${text.replace(/\n/g, '<br>')}</p>`;
  
  msgDiv.appendChild(avatar);
  msgDiv.appendChild(bubble);
  container.appendChild(msgDiv);
  
  // Scroll to bottom
  container.scrollTop = container.scrollHeight;
}

function resetAndPlayTasksDemo() {
  const tasks = document.querySelectorAll('.task-item');
  
  // Reset all tasks
  tasks.forEach(task => {
    task.classList.remove('completed', 'active');
    const icon = task.querySelector('.task-icon');
    if (icon) icon.textContent = '';
    const status = task.querySelector('.task-status');
    if (status) status.textContent = 'Pending';
  });
  
  // Animate tasks one by one
  tasks.forEach((task, index) => {
    setTimeout(() => {
      // Set previous task as completed
      if (index > 0) {
        const prevTask = tasks[index - 1];
        prevTask.classList.remove('active');
        prevTask.classList.add('completed');
        const prevIcon = prevTask.querySelector('.task-icon');
        if (prevIcon) prevIcon.textContent = '✓';
        const prevStatus = prevTask.querySelector('.task-status');
        if (prevStatus) prevStatus.textContent = 'Done';
      }
      
      // Set current task as active
      task.classList.add('active');
      const status = task.querySelector('.task-status');
      if (status) status.textContent = 'Running';
    }, index * 1500);
  });
  
  // Complete last task
  setTimeout(() => {
    const lastTask = tasks[tasks.length - 1];
    lastTask.classList.remove('active');
    lastTask.classList.add('completed');
    const lastIcon = lastTask.querySelector('.task-icon');
    if (lastIcon) lastIcon.textContent = '✓';
    const lastStatus = lastTask.querySelector('.task-status');
    if (lastStatus) lastStatus.textContent = 'Done';
  }, tasks.length * 1500);
}

// ==========================================
// FAQ ACCORDION
// ==========================================
function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');
  
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all others
      faqItems.forEach(i => i.classList.remove('active'));
      
      // Toggle current
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}

// ==========================================
// MODALS
// ==========================================
function initModals() {
  // Example card scripts
  const exampleScripts = {
    'finance': {
      title: 'Finance: 5 Money Mistakes',
      hook: "You're literally throwing away $500 a month and you don't even know it...",
      body: "Mistake #1: Keeping all your money in a checking account earning 0.01%\n\nMistake #2: Paying for subscriptions you forgot about\n\nMistake #3: Not using cashback on purchases you're already making\n\nMistake #4: Waiting to invest until you 'have enough'\n\nMistake #5: Not negotiating your bills - yes, you can do that",
      cta: "Save this before it gets buried. Which mistake were you making?",
      duration: "32 seconds",
      format: "Quick cuts with text overlay"
    },
    'fitness': {
      title: 'Fitness: Why You\'re Not Losing Fat',
      hook: "I lost 30 pounds in 3 months by STOPPING these 3 things...",
      body: "Thing #1: Stopped doing endless cardio. Switched to 20-minute strength sessions.\n\nThing #2: Stopped eating 'diet food'. Started eating real, whole foods I actually enjoy.\n\nThing #3: Stopped weighing myself daily. Started taking progress photos weekly.\n\nThe scale lies. Your reflection doesn't.",
      cta: "Follow for more fat loss tips that actually work. Drop a 🔥 if this helped!",
      duration: "28 seconds",
      format: "Before/after + talking head"
    },
    'productivity': {
      title: 'Productivity: Morning Routine',
      hook: "Stop ruining your mornings with these 3 mistakes...",
      body: "Mistake #1: Checking your phone first thing. You're starting the day reactive, not proactive.\n\nMistake #2: Skipping breakfast to 'save time'. Your brain needs fuel.\n\nMistake #3: No morning routine at all. Even 10 minutes of structure changes everything.\n\nMy routine: Water, 5-minute stretch, 3 priorities for the day. Done.",
      cta: "What's your morning routine? Comment below 👇",
      duration: "30 seconds",
      format: "Day-in-the-life style"
    },
    'motivation': {
      title: 'Motivation: Success Mindset',
      hook: "The harsh truth about success nobody tells you...",
      body: "It's not about working harder. Everyone works hard.\n\nIt's not about being smarter. Plenty of smart people are broke.\n\nIt's about doing the boring stuff consistently when nobody's watching.\n\nThe gym at 6am. The book instead of Netflix. The savings instead of the new shoes.\n\nSuccess is built in silence.",
      cta: "Save this for when you need a reminder. You've got this. 💪",
      duration: "26 seconds",
      format: "Text on screen + music"
    }
  };
  
  // Add click listeners to example cards
  const exampleCards = document.querySelectorAll('.example-card');
  exampleCards.forEach(card => {
    card.addEventListener('click', () => {
      const niche = card.dataset.niche;
      if (exampleScripts[niche]) {
        openScriptModal(exampleScripts[niche]);
      }
    });
  });
  
  // Close modal on overlay click
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      closeModal();
    }
    if (e.target.classList.contains('modal-close')) {
      closeModal();
    }
  });
  
  // Close on escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  });
}

function openScriptModal(script) {
  // Remove existing modal if any
  const existing = document.querySelector('.modal-overlay');
  if (existing) existing.remove();
  
  // Create modal
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3>${script.title}</h3>
        <button class="modal-close">×</button>
      </div>
      <div class="modal-body">
        <div class="script-content">
          <div class="script-section">
            <div class="script-label">🎬 Hook (First 3 seconds)</div>
            <div class="script-text">"${script.hook}"</div>
          </div>
          <div class="script-section">
            <div class="script-label">📝 Body</div>
            <div class="script-text">${script.body.replace(/\n/g, '<br>')}</div>
          </div>
          <div class="script-section">
            <div class="script-label">📢 Call-to-Action</div>
            <div class="script-text">"${script.cta}"</div>
          </div>
          <div class="script-section" style="display: flex; gap: 2rem; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border);">
            <div>
              <div class="script-label">⏱️ Duration</div>
              <div class="script-text">${script.duration}</div>
            </div>
            <div>
              <div class="script-label">🎥 Format</div>
              <div class="script-text">${script.format}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(overlay);
  
  // Trigger animation
  requestAnimationFrame(() => {
    overlay.classList.add('active');
  });
  
  // Prevent body scroll
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const overlay = document.querySelector('.modal-overlay');
  if (overlay) {
    overlay.classList.remove('active');
    setTimeout(() => {
      overlay.remove();
      document.body.style.overflow = '';
    }, 300);
  }
}

// ==========================================
// SCROLL ANIMATIONS
// ==========================================
function initAnimations() {
  // Intersection Observer for reveal animations
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  // Add reveal class to elements
  const revealElements = document.querySelectorAll(
    '.step-card, .example-card, .pricing-card, .autopilot-feature, .faq-item'
  );
  
  revealElements.forEach((el, index) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
    observer.observe(el);
  });
  
  // Add visible state styles
  const style = document.createElement('style');
  style.textContent = `
    .step-card.visible,
    .example-card.visible,
    .pricing-card.visible,
    .autopilot-feature.visible,
    .faq-item.visible {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
  `;
  document.head.appendChild(style);
  
  // Timeline animation for Autopilot section
  const timelineItems = document.querySelectorAll('.timeline-item');
  let currentTimelineItem = 0;
  
  function animateTimeline() {
    if (timelineItems.length === 0) return;
    
    timelineItems.forEach(item => item.classList.remove('active'));
    timelineItems[currentTimelineItem].classList.add('active');
    
    currentTimelineItem = (currentTimelineItem + 1) % timelineItems.length;
  }
  
  // Start timeline animation when section is visible
  const autopilotSection = document.querySelector('.autopilot-section');
  if (autopilotSection) {
    const timelineObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateTimeline();
          setInterval(animateTimeline, 3000);
          timelineObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    
    timelineObserver.observe(autopilotSection);
  }
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================
function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

// Throttle function for performance
function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}
