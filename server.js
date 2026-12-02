/**
 * ReelForge Backend Server
 * Handles Stripe checkout sessions and webhooks
 * 
 * To use:
 * 1. Install dependencies: npm install express stripe cors dotenv
 * 2. Create a .env file with your Stripe keys
 * 3. Run: node server.js
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.static('.')); // Serve static files from current directory

// Use raw body for webhook signature verification
app.use('/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());

// Stripe Price IDs - replace with your actual price IDs from Stripe Dashboard
const PRICE_IDS = {
  'starter': process.env.STRIPE_PRICE_STARTER,     // $59 one-time
  'autopilot': process.env.STRIPE_PRICE_AUTOPILOT  // $399 one-time
};

// All prices are one-time payments
const PRICE_MODES = {
  'starter': 'payment',
  'autopilot': 'payment'
};

/**
 * Create Stripe Checkout Session
 */
app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { priceId, productId } = req.body;
    
    // Get the actual Stripe price ID
    const stripePriceId = priceId || PRICE_IDS[productId];
    
    if (!stripePriceId) {
      return res.status(400).json({ error: 'Invalid product' });
    }
    
    // Determine if it's a subscription or one-time payment
    const mode = PRICE_MODES[productId] || 'payment';
    
    const sessionConfig = {
      payment_method_types: ['card'],
      line_items: [
        {
          price: stripePriceId,
          quantity: 1,
        },
      ],
      mode: mode,
      success_url: `${req.headers.origin}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.origin}/#pricing`,
      allow_promotion_codes: true,
      billing_address_collection: 'required',
    };
    
    // Add customer email collection
    sessionConfig.customer_email = req.body.email || undefined;
    
    // For subscriptions, allow customer to manage billing
    if (mode === 'subscription') {
      sessionConfig.subscription_data = {
        metadata: {
          product: productId
        }
      };
    } else {
      sessionConfig.payment_intent_data = {
        metadata: {
          product: productId
        }
      };
    }
    
    const session = await stripe.checkout.sessions.create(sessionConfig);
    
    res.json({ sessionId: session.id, url: session.url });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Get checkout session details (for success page)
 */
app.get('/api/checkout-session/:sessionId', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId, {
      expand: ['line_items', 'customer']
    });
    
    res.json({
      customerEmail: session.customer_details?.email,
      productName: session.line_items?.data[0]?.description,
      amount: session.amount_total / 100,
      currency: session.currency.toUpperCase()
    });
  } catch (error) {
    console.error('Error retrieving session:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Create customer portal session (for subscription management)
 */
app.post('/api/create-portal-session', async (req, res) => {
  try {
    const { customerId } = req.body;
    
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${req.headers.origin}/account.html`,
    });
    
    res.json({ url: session.url });
  } catch (error) {
    console.error('Error creating portal session:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Stripe Webhook Handler
 * Configure webhook in Stripe Dashboard: https://dashboard.stripe.com/webhooks
 */
app.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
  
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      await handleSuccessfulPurchase(session);
      break;
      
    case 'customer.subscription.created':
      const subscription = event.data.object;
      console.log('New subscription:', subscription.id);
      // Add user to your database, send welcome email, etc.
      break;
      
    case 'customer.subscription.deleted':
      const canceledSubscription = event.data.object;
      console.log('Subscription canceled:', canceledSubscription.id);
      // Update user access in your database
      break;
      
    case 'invoice.payment_failed':
      const failedInvoice = event.data.object;
      console.log('Payment failed for:', failedInvoice.customer);
      // Send email to customer about failed payment
      break;
      
    default:
      console.log(`Unhandled event type: ${event.type}`);
  }
  
  res.json({ received: true });
});

/**
 * Handle successful purchase
 */
async function handleSuccessfulPurchase(session) {
  const customerEmail = session.customer_details?.email;
  const product = session.metadata?.product || 'unknown';
  
  console.log(`New purchase: ${product} by ${customerEmail}`);
  
  // TODO: Implement your fulfillment logic here:
  // 1. Add customer to database
  // 2. Send download email with product links
  // 3. Grant access to product
  
  // Example: Send email using your preferred email service
  // await sendEmail({
  //   to: customerEmail,
  //   subject: 'Your ReelForge Download is Ready!',
  //   template: 'purchase-confirmation',
  //   data: { product, downloadLink: generateDownloadLink(product) }
  // });
}

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`ReelForge server running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} to view the site`);
  
  if (!process.env.STRIPE_SECRET_KEY) {
    console.warn('\n⚠️  Warning: STRIPE_SECRET_KEY not set. Payments will not work.');
    console.warn('   Create a .env file with your Stripe keys to enable payments.\n');
  }
});
