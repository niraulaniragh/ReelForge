/* ReelzFactory - Interactive Landing Page */

document.addEventListener('DOMContentLoaded', () => {
  initNavScroll();
  initStickyCTA();
  initDemo();
  initDemoTabs();
  initExamples();
  initFAQ();
  initBuyButtons();
  initScrollAnimations();
});

/* Nav Scroll Effect */
function initNavScroll() {
  const nav = document.querySelector('.nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  });
}

/* Sticky CTA */
function initStickyCTA() {
  const sticky = document.querySelector('.sticky-cta');
  const hero = document.querySelector('.hero');
  
  if (!sticky || !hero) return;
  
  const observer = new IntersectionObserver(([entry]) => {
    sticky.classList.toggle('visible', !entry.isIntersecting);
  }, { threshold: 0, rootMargin: '-200px' });
  
  observer.observe(hero);
}

/* Demo Animation */
function initDemo() {
  const demoSection = document.querySelector('.demo-container');
  if (!demoSection) return;
  
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      runDemoAnimation();
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.3 });
  
  observer.observe(demoSection);
}

function runDemoAnimation() {
  const tasks = document.querySelectorAll('.task');
  const response = document.querySelector('.demo-response');
  
  tasks.forEach((task, i) => {
    setTimeout(() => {
      task.classList.add('visible', 'done');
    }, i * 500);
  });
  
  setTimeout(() => {
    response.classList.add('visible');
  }, tasks.length * 500 + 300);
}

/* Demo Tabs */
function initDemoTabs() {
  const tabs = document.querySelectorAll('.demo-tab');
  
  const demos = {
    headphones: {
      prompt: "Make me a reel: How do noise-canceling headphones give you silence?",
      tasks: [
        "Research the science and verify facts",
        "Write viral hook and script",
        "Generate voiceover with emotion",
        "Create 3D animation for each scene",
        "Add subtitles and sound effects",
        "Review frame by frame"
      ],
      files: [
        { name: "noise-canceling.mp4", meta: "33s • 1080×1920", type: "video" },
        { name: "thumbnail.jpg", meta: "Cover image", type: "image" },
        { name: "caption.txt", meta: "With hashtags", type: "text" }
      ]
    },
    ice: {
      prompt: "Make me a reel: Why is ice actually slippery?",
      tasks: [
        "Research molecular physics of ice",
        "Write myth-busting hook and script",
        "Generate curious voiceover tone",
        "Animate ice molecules in 3D",
        "Add subtitles and whoosh effects",
        "Final quality review"
      ],
      files: [
        { name: "ice-slippery.mp4", meta: "31s • 1080×1920", type: "video" },
        { name: "thumbnail.jpg", meta: "Cover image", type: "image" },
        { name: "caption.txt", meta: "With hashtags", type: "text" }
      ]
    },
    phone: {
      prompt: "Make me a reel: Why does my phone die faster in cold weather?",
      tasks: [
        "Research battery chemistry",
        "Write relatable hook and script",
        "Generate explanatory voiceover",
        "Animate battery and ion flow",
        "Add subtitles and transitions",
        "Review and optimize"
      ],
      files: [
        { name: "phone-cold.mp4", meta: "35s • 1080×1920", type: "video" },
        { name: "thumbnail.jpg", meta: "Cover image", type: "image" },
        { name: "caption.txt", meta: "With hashtags", type: "text" }
      ]
    }
  };
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const demoKey = tab.dataset.demo;
      const demo = demos[demoKey];
      
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      updateDemo(demo);
    });
  });
}

function updateDemo(demo) {
  const promptText = document.querySelector('.prompt-text');
  const tasksContainer = document.querySelector('.demo-tasks');
  const filesContainer = document.querySelector('.demo-files');
  const response = document.querySelector('.demo-response');
  
  // Reset
  response.classList.remove('visible');
  
  // Update prompt
  promptText.textContent = demo.prompt;
  
  // Update tasks
  const tasksHTML = `
    <div class="tasks-header">
      <span class="tasks-icon">⚡</span>
      <span>Working on it...</span>
    </div>
    ${demo.tasks.map((task, i) => `
      <div class="task" data-delay="${i}">
        <span class="task-check">✓</span>
        <span class="task-text">${task}</span>
      </div>
    `).join('')}
  `;
  tasksContainer.innerHTML = tasksHTML;
  
  // Update files
  filesContainer.innerHTML = demo.files.map(file => `
    <div class="demo-file ${file.type === 'video' ? 'video' : ''}">
      <span class="file-icon">${file.type === 'video' ? '▶' : file.type === 'image' ? '🖼' : '📝'}</span>
      <div class="file-info">
        <span class="file-name">${file.name}</span>
        <span class="file-meta">${file.meta}</span>
      </div>
    </div>
  `).join('');
  
  // Run animation
  setTimeout(runDemoAnimation, 100);
}

/* Examples & Modal */
function initExamples() {
  const examples = document.querySelectorAll('.example-card');
  const modal = document.getElementById('script-modal');
  const modalClose = modal?.querySelector('.modal-close');
  const modalBackdrop = modal?.querySelector('.modal-backdrop');
  const modalTitle = document.getElementById('modal-title');
  const modalScript = document.getElementById('modal-script');
  
  const scripts = {
    1: {
      title: "Why ice is slippery",
      script: `<p><strong>HOOK:</strong> Ice isn't slippery. Your brain is lying to you.</p>
<p><strong>SETUP:</strong> Everyone thinks ice has a thin layer of water on top that makes you slip. That's what we were taught in school. But scientists recently proved that's not quite right.</p>
<p><strong>CONTENT:</strong> The surface of ice is actually chaotic. The molecules on top can't fully bond to anything, so they vibrate in a weird, disordered state. It's not water, but it's not solid ice either. Scientists call it a "quasi-liquid layer."</p>
<p><strong>PAYOFF:</strong> So you're not slipping on water. You're slipping on molecular chaos.</p>`
    },
    2: {
      title: "Phone battery in cold weather",
      script: `<p><strong>HOOK:</strong> Your phone isn't broken. The cold is stealing your battery.</p>
<p><strong>SETUP:</strong> Ever notice your phone goes from 50% to dead the moment it gets cold? Here's why that happens.</p>
<p><strong>CONTENT:</strong> Your battery is basically a chemical reaction. Lithium ions flow between two ends, creating power. But cold temperatures slow down chemistry. The ions move sluggishly, like honey in a freezer. Your phone thinks "slow ions = no power" and shuts down to protect itself.</p>
<p><strong>PAYOFF:</strong> The battery isn't actually dead. Warm it up, and those missing percentages come right back. Your phone's not dying — it's just hibernating.</p>`
    },
    3: {
      title: "Noise-canceling headphones",
      script: `<p><strong>HOOK:</strong> Your headphones don't block sound. They create silence.</p>
<p><strong>SETUP:</strong> Noise-canceling feels like magic. Put them on and the world disappears. But how?</p>
<p><strong>CONTENT:</strong> Inside your headphones are tiny microphones constantly listening to outside noise. A processor analyzes each sound wave and creates an exact opposite wave. When these waves meet, they cancel each other out. It's called destructive interference. Your headphones are literally fighting sound with sound.</p>
<p><strong>PAYOFF:</strong> So you're not hearing silence. You're hearing noise being erased in real-time, 48,000 times per second.</p>`
    },
    4: {
      title: "Why USB never fits first try",
      script: `<p><strong>HOOK:</strong> USB never fits the first time. And it's not bad luck.</p>
<p><strong>SETUP:</strong> You try one way. Wrong. Flip it. Wrong again. Third try works. Why does this happen?</p>
<p><strong>CONTENT:</strong> USB-A ports are almost symmetrical — but not quite. The difference is tiny: just the position of the plastic piece inside. Your brain can't see this detail, so it guesses. And humans are terrible at 50/50 guesses. Studies show we actually fail more than 50% of the time due to something called the "USB uncertainty effect."</p>
<p><strong>PAYOFF:</strong> This is why USB-C exists. It works both ways. The engineers finally admitted defeat.</p>`
    }
  };
  
  examples.forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.example;
      const data = scripts[id];
      
      if (data && modal) {
        modalTitle.textContent = data.title;
        modalScript.innerHTML = data.script;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  });
  
  function closeModal() {
    modal?.classList.remove('active');
    document.body.style.overflow = '';
  }
  
  modalClose?.addEventListener('click', closeModal);
  modalBackdrop?.addEventListener('click', closeModal);
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

/* FAQ Accordion */
function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');
  
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    
    question?.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      faqItems.forEach(i => i.classList.remove('active'));
      
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}

/* Buy Buttons */
function initBuyButtons() {
  const starterBtn = document.getElementById('buy-starter');
  const proBtn = document.getElementById('buy-pro');
  
  starterBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    // Replace with your payment link
    alert('🎬 Starter — $39\n\nPayment integration coming soon!\n\nThis will redirect to Stripe/Gumroad checkout.');
  });
  
  proBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    alert('🚀 Pro + Autopilot — $79\n\nPayment integration coming soon!\n\nThis will redirect to Stripe/Gumroad checkout.');
  });
}

/* Scroll Animations */
function initScrollAnimations() {
  const animatedElements = document.querySelectorAll(
    '.step-card, .example-card, .included-item, .pricing-card, .testimonial-card, .easy-step'
  );
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, i * 50);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  
  animatedElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'all 0.5s ease';
    observer.observe(el);
  });
}

/* Smooth Scroll */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      const offset = 100;
      const position = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: position, behavior: 'smooth' });
    }
  });
});

/* Console */
console.log('%c🎬 ReelzFactory', 'font-size: 24px; font-weight: bold; color: #a855f7;');
console.log('%cAI makes your reels. You just post them.', 'font-size: 14px; color: #a1a1aa;');
