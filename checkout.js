/**
 * ReelForge Checkout Handler
 * Handles Stripe checkout integration
 */

// Stripe Configuration
// Replace with your actual Stripe publishable key and price IDs
const STRIPE_CONFIG = {
  publishableKey: 'pk_test_YOUR_STRIPE_PUBLISHABLE_KEY',
  prices: {
    'starter': 'price_starter_one_time',    // $59 one-time
    'autopilot': 'price_autopilot_one_time' // $399 one-time
  },
  // Success and cancel URLs (update with your domain)
  successUrl: window.location.origin + '/success.html',
  cancelUrl: window.location.origin + '/#pricing'
};

/**
 * Initialize the page
 */
document.addEventListener('DOMContentLoaded', function() {
  initCheckoutButtons();
});

/**
 * Initialize checkout buttons
 */
function initCheckoutButtons() {
  const checkoutButtons = document.querySelectorAll('[data-checkout]');
  
  checkoutButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      const productId = this.dataset.checkout;
      handleCheckout(productId);
    });
  });
}

/**
 * Handle checkout process
 */
async function handleCheckout(productId) {
  const priceId = STRIPE_CONFIG.prices[productId];
  
  if (!priceId) {
    console.error('Invalid product ID:', productId);
    showError('Invalid product selected. Please try again.');
    return;
  }
  
  // Show loading state
  showLoading(true);
  
  try {
    // Option 1: Client-side only (redirect to Stripe Checkout)
    // This requires setting up Stripe Checkout in your Stripe Dashboard
    
    // For testing/demo, show a modal with product info
    if (STRIPE_CONFIG.publishableKey.includes('YOUR_STRIPE')) {
      showDemoCheckout(productId);
      return;
    }
    
    // Option 2: Call your backend to create a checkout session
    const response = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        priceId: priceId,
        successUrl: STRIPE_CONFIG.successUrl,
        cancelUrl: STRIPE_CONFIG.cancelUrl,
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to create checkout session');
    }
    
    const { sessionId } = await response.json();
    
    // Redirect to Stripe Checkout
    const stripe = Stripe(STRIPE_CONFIG.publishableKey);
    const { error } = await stripe.redirectToCheckout({ sessionId });
    
    if (error) {
      throw error;
    }
    
  } catch (error) {
    console.error('Checkout error:', error);
    showError('Something went wrong. Please try again or contact support.');
  } finally {
    showLoading(false);
  }
}

/**
 * Show demo checkout modal (for testing without Stripe)
 */
function showDemoCheckout(productId) {
  const products = {
    'starter': { name: 'Starter Pack', price: '$59', type: 'one-time' },
    'autopilot': { name: 'Autopilot', price: '$399', type: 'one-time' }
  };
  
  const product = products[productId];
  
  // Create modal
  const modal = document.createElement('div');
  modal.className = 'checkout-modal';
  modal.innerHTML = `
    <div class="checkout-modal-content">
      <button class="checkout-modal-close">&times;</button>
      <div class="checkout-modal-icon">🚀</div>
      <h3>Ready to checkout!</h3>
      <div class="checkout-product">
        <span class="checkout-product-name">${product.name}</span>
        <span class="checkout-product-price">${product.price}</span>
      </div>
      <p class="checkout-note">
        ${product.type === 'subscription' ? 'You can cancel anytime.' : 'One-time payment, lifetime access.'}
      </p>
      <div class="checkout-demo-notice">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <span>Demo mode: Connect your Stripe account to enable real payments</span>
      </div>
      <button class="btn btn-primary btn-full checkout-demo-btn">
        Complete Purchase (Demo)
      </button>
      <p class="checkout-secure">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
        Secure checkout powered by Stripe
      </p>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Add modal styles
  addModalStyles();
  
  // Show modal with animation
  requestAnimationFrame(() => {
    modal.classList.add('active');
  });
  
  // Close button
  modal.querySelector('.checkout-modal-close').addEventListener('click', () => {
    closeModal(modal);
  });
  
  // Click outside to close
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal(modal);
    }
  });
  
  // Demo purchase button
  modal.querySelector('.checkout-demo-btn').addEventListener('click', () => {
    // Simulate successful purchase
    modal.querySelector('.checkout-modal-content').innerHTML = `
      <div class="checkout-success">
        <div class="checkout-modal-icon success">✓</div>
        <h3>Purchase Complete!</h3>
        <p>Check your email for download instructions.</p>
        <p class="checkout-note">This is a demo. In production, you would receive the actual product.</p>
        <button class="btn btn-primary" onclick="this.closest('.checkout-modal').remove()">
          Got it!
        </button>
      </div>
    `;
  });
  
  showLoading(false);
}

/**
 * Add modal styles dynamically
 */
function addModalStyles() {
  if (document.getElementById('checkout-modal-styles')) return;
  
  const styles = document.createElement('style');
  styles.id = 'checkout-modal-styles';
  styles.textContent = `
    .checkout-modal {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.8);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      opacity: 0;
      visibility: hidden;
      transition: all 0.3s ease;
      padding: 20px;
    }
    
    .checkout-modal.active {
      opacity: 1;
      visibility: visible;
    }
    
    .checkout-modal-content {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-xl);
      padding: 40px;
      max-width: 420px;
      width: 100%;
      text-align: center;
      position: relative;
      transform: scale(0.9);
      transition: transform 0.3s ease;
    }
    
    .checkout-modal.active .checkout-modal-content {
      transform: scale(1);
    }
    
    .checkout-modal-close {
      position: absolute;
      top: 16px;
      right: 16px;
      background: none;
      border: none;
      color: var(--text-muted);
      font-size: 1.5rem;
      cursor: pointer;
      padding: 4px 8px;
      line-height: 1;
    }
    
    .checkout-modal-close:hover {
      color: var(--text-primary);
    }
    
    .checkout-modal-icon {
      font-size: 3rem;
      margin-bottom: 16px;
    }
    
    .checkout-modal-icon.success {
      width: 64px;
      height: 64px;
      background: var(--success);
      color: white;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
    }
    
    .checkout-modal h3 {
      font-size: 1.5rem;
      margin-bottom: 20px;
    }
    
    .checkout-product {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--bg-elevated);
      padding: 16px 20px;
      border-radius: var(--radius-md);
      margin-bottom: 16px;
    }
    
    .checkout-product-name {
      font-weight: 600;
    }
    
    .checkout-product-price {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--accent-primary);
    }
    
    .checkout-note {
      font-size: 0.9rem;
      color: var(--text-secondary);
      margin-bottom: 20px;
    }
    
    .checkout-demo-notice {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(245, 158, 11, 0.1);
      border: 1px solid rgba(245, 158, 11, 0.3);
      padding: 12px 16px;
      border-radius: var(--radius-md);
      margin-bottom: 20px;
      text-align: left;
    }
    
    .checkout-demo-notice svg {
      width: 20px;
      height: 20px;
      color: var(--warning);
      flex-shrink: 0;
    }
    
    .checkout-demo-notice span {
      font-size: 0.8rem;
      color: var(--text-secondary);
    }
    
    .checkout-secure {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-top: 16px;
    }
    
    .checkout-secure svg {
      width: 16px;
      height: 16px;
      color: var(--success);
    }
    
    .checkout-success {
      padding: 20px 0;
    }
    
    .checkout-success h3 {
      color: var(--success);
    }
    
    .checkout-success p {
      color: var(--text-secondary);
      margin-bottom: 12px;
    }
  `;
  
  document.head.appendChild(styles);
}

/**
 * Close modal with animation
 */
function closeModal(modal) {
  modal.classList.remove('active');
  setTimeout(() => modal.remove(), 300);
}

/**
 * Show loading state
 */
function showLoading(show) {
  // You can implement a loading spinner here
  document.body.style.cursor = show ? 'wait' : 'default';
}

/**
 * Show error message
 */
function showError(message) {
  alert(message); // Replace with a nicer error UI
}

// Export for use in other modules if needed
window.ReelForgeCheckout = {
  handleCheckout,
  STRIPE_CONFIG
};
