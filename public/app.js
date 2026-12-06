/* ReelzFactory - JS */

document.addEventListener('DOMContentLoaded', () => {
  initSticky();
  initFAQ();
  initBuyButtons();
});

// Sticky CTA
function initSticky() {
  const sticky = document.querySelector('.sticky');
  const hero = document.querySelector('.hero');
  
  if (!sticky || !hero) return;
  
  const observer = new IntersectionObserver(([entry]) => {
    sticky.classList.toggle('show', !entry.isIntersecting);
  }, { threshold: 0, rootMargin: '-100px' });
  
  observer.observe(hero);
}

// FAQ
function initFAQ() {
  document.querySelectorAll('details').forEach(detail => {
    detail.addEventListener('toggle', () => {
      if (detail.open) {
        document.querySelectorAll('details').forEach(d => {
          if (d !== detail) d.open = false;
        });
      }
    });
  });
}

// Buy buttons
function initBuyButtons() {
  document.getElementById('buy-starter')?.addEventListener('click', (e) => {
    e.preventDefault();
    // Replace with your payment link (Stripe, Gumroad, LemonSqueezy)
    alert('Payment coming soon! Redirect to Stripe checkout for $39.');
  });
  
  document.getElementById('buy-pro')?.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Payment coming soon! Redirect to Stripe checkout for $79.');
  });
}
