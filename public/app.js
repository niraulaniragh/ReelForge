// ReelzFactory - Interactive JavaScript

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initDemo();
  initExamples();
  initFAQ();
  initAnimations();
});

// ===== NAVBAR =====
function initNavbar() {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        const offset = 100;
        window.scrollTo({
          top: target.offsetTop - offset,
          behavior: 'smooth'
        });
      }
    });
  });
}

// ===== DEMO ANIMATION =====
function initDemo() {
  const tasks = document.querySelectorAll('.demo-tasks .task');
  if (tasks.length === 0) return;

  // Animate tasks sequentially
  function animateTasks() {
    tasks.forEach((task, i) => {
      task.classList.remove('done');
    });

    tasks.forEach((task, i) => {
      setTimeout(() => {
        task.classList.add('done');
      }, (i + 1) * 600);
    });
  }

  // Start animation
  setTimeout(animateTasks, 1000);

  // Repeat every 8 seconds
  setInterval(animateTasks, 8000);

  // Demo tabs
  const tabs = document.querySelectorAll('.demo-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      animateTasks();
    });
  });
}

// ===== EXAMPLE MODALS =====
function initExamples() {
  const modal = document.getElementById('script-modal');
  if (!modal) return;

  const modalTitle = document.getElementById('modal-title');
  const modalScript = document.getElementById('modal-script');
  const backdrop = modal.querySelector('.modal-backdrop');
  const closeBtn = modal.querySelector('.modal-close');

  const scripts = {
    1: {
      title: 'Why ice is slippery',
      script: `HOOK: "Ice isn't slippery because it's smooth..."

SCENE 1: Close-up of ice surface
"Scientists were wrong about this for over 150 years."

SCENE 2: Molecular animation
"They thought pressure from your foot melts the ice, creating a water layer."

SCENE 3: Diagram showing molecules
"But the real reason? The molecules at the surface are constantly vibrating."

SCENE 4: Slow-mo of skating
"They can't bond properly to the ice below, creating a permanent slippery layer."

SCENE 5: Mind-blown reaction
"Ice is slippery... because it's always a little bit liquid."

CTA: "Follow for more science that'll blow your mind."`
    },
    2: {
      title: 'Phone battery in cold',
      script: `HOOK: "Your phone isn't dying in the cold. It's lying to you."

SCENE 1: Phone showing 30% then dying
"Ever seen your phone go from 30% to dead in seconds when it's cold?"

SCENE 2: Battery diagram
"The battery isn't actually empty. The chemical reactions just slow down."

SCENE 3: Animation of ions moving
"Lithium ions can't move as fast through the electrolyte."

SCENE 4: Voltage dropping
"So the phone THINKS it's dead because voltage drops."

SCENE 5: Phone coming back to life indoors
"Warm it up, and boom — your battery's back."

CTA: "Save this for winter. You'll thank me later."`
    },
    3: {
      title: 'Noise-canceling headphones',
      script: `HOOK: "These headphones don't block sound. They create silence."

SCENE 1: Sound wave animation
"Every sound is just air vibrating in waves."

SCENE 2: Microphone picking up sound
"Noise-canceling headphones have tiny mics that listen to the noise around you."

SCENE 3: Anti-wave being generated
"Then they play the EXACT OPPOSITE sound wave."

SCENE 4: Waves canceling each other
"When a wave meets its opposite, they cancel out. Physics calls this 'destructive interference.'"

SCENE 5: Person in silence
"The result? The sound literally disappears."

CTA: "Mind = blown? Follow for more."`
    },
    4: {
      title: 'Why USB never fits',
      script: `HOOK: "USB ports aren't badly designed. Your brain is."

SCENE 1: Person flipping USB
"You flip it, try again, flip it back... then it works?"

SCENE 2: USB diagram
"USBs only fit ONE way. That's a 50/50 chance."

SCENE 3: Brain animation
"But your brain is terrible at judging 50/50 odds with flat objects."

SCENE 4: Studies referenced
"Studies show we guess wrong 60% of the time with symmetric shapes."

SCENE 5: USB-C reveal
"This is why USB-C exists. It fits both ways."

CTA: "Follow for more 'why didn't I know this' content."`
    }
  };

  document.querySelectorAll('.example-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.example;
      const data = scripts[id];
      if (!data) return;

      modalTitle.textContent = data.title;
      modalScript.textContent = data.script;
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  backdrop.addEventListener('click', closeModal);
  closeBtn.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

// ===== FAQ ACCORDION =====
function initFAQ() {
  const items = document.querySelectorAll('.faq-item');

  items.forEach(item => {
    const question = item.querySelector('.faq-question');
    if (!question) return;

    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all
      items.forEach(i => i.classList.remove('active'));
      
      // Open clicked if wasn't active
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}

// ===== SCROLL ANIMATIONS =====
function initAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  // Observe cards and items
  document.querySelectorAll('.step-card, .example-card, .included-item, .pricing-card, .testimonial-card, .timeline-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });

  // Add visible styles
  const style = document.createElement('style');
  style.textContent = `
    .step-card.visible,
    .example-card.visible,
    .included-item.visible,
    .pricing-card.visible,
    .testimonial-card.visible,
    .timeline-item.visible {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
  `;
  document.head.appendChild(style);

  // Autopilot timeline animation
  const timelineItems = document.querySelectorAll('.autopilot-timeline .timeline-item');
  if (timelineItems.length > 0) {
    let current = 0;
    
    function cycleTimeline() {
      timelineItems.forEach(item => item.classList.remove('active'));
      timelineItems[current].classList.add('active');
      current = (current + 1) % timelineItems.length;
    }

    // Start cycling when section is visible
    const autopilotSection = document.querySelector('.autopilot-section');
    if (autopilotSection) {
      const autopilotObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          cycleTimeline();
          setInterval(cycleTimeline, 2500);
          autopilotObserver.disconnect();
        }
      }, { threshold: 0.3 });
      
      autopilotObserver.observe(autopilotSection);
    }
  }
}
