// PetalStudioon — server
//
// Serves the static site in ../public and exposes three API routes that
// power the Stripe Checkout flow:
//   GET  /api/products                 -> public catalog (no file paths)
//   POST /api/create-checkout-session  -> starts a Stripe Checkout session
//   GET  /api/order-status             -> confirms payment, returns a
//                                          one-time download link
//   GET  /downloads/:sessionId/:file   -> serves the file, only after
//                                          verifying the session was paid
//
// Setup:
//   1. cd server && npm install
//   2. Copy .env.example to .env and fill in your real Stripe keys
//   3. Put your deliverable .zip files in server/downloads/
//   4. npm start
//
// This is an MVP backend: payment status is checked against Stripe on
// every download request, which is simple and correct but means every
// download does a live API call. For higher traffic, swap this for a
// small database that records paid sessions from the Stripe webhook
// instead (see the commented webhook route below for where to start).

require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const products = require("./products");

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn(
    "\n⚠️  STRIPE_SECRET_KEY is not set. Copy .env.example to .env and add your Stripe test key.\n"
  );
}

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY || "");
const app = express();
const PORT = process.env.PORT || 4242;
const SITE_URL = process.env.SITE_URL || `http://localhost:${PORT}`;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

// ---- Public catalog (never leaks the internal `file` field) ----
app.get("/api/products", (req, res) => {
  const publicProducts = products.map(({ file, ...rest }) => rest);
  res.json(publicProducts);
});

// ---- Start a Checkout session for one product ----
app.post("/api/create-checkout-session", async (req, res) => {
  try {
    const { productId } = req.body;
    const product = products.find((p) => p.id === productId);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: product.currency,
            unit_amount: product.priceCents,
            product_data: { name: product.title }
          },
          quantity: 1
        }
      ],
      success_url: `${SITE_URL}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/#shop`
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error("Checkout session error:", err.message);
    res.status(500).json({ error: "Could not start checkout" });
  }
});

// ---- Confirm payment and hand back a download link ----
app.get("/api/order-status", async (req, res) => {
  try {
    const { session_id } = req.query;
    if (!session_id) {
      return res.status(400).json({ error: "Missing session_id" });
    }

    const session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["line_items"]
    });

    if (session.payment_status !== "paid") {
      return res.json({ paid: false });
    }

    const purchasedTitle = session.line_items.data[0]?.description;
    const product = products.find((p) => p.title === purchasedTitle);

    if (!product) {
      return res.status(404).json({ error: "Purchased product not found" });
    }

    res.json({
      paid: true,
      title: product.title,
      downloadUrl: `/downloads/${session.id}/${product.file}`
    });
  } catch (err) {
    console.error("Order status error:", err.message);
    res.status(500).json({ error: "Could not check order status" });
  }
});

// ---- Serve the actual file, re-checking payment on every request ----
app.get("/downloads/:sessionId/:file", async (req, res) => {
  try {
    const { sessionId, file } = req.params;
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return res.status(403).send("This link is not valid.");
    }

    const filePath = path.join(__dirname, "downloads", file);
    res.download(filePath);
  } catch (err) {
    console.error("Download error:", err.message);
    res.status(404).send("File not found.");
  }
});

// ---- Optional: Stripe webhook for a database-backed setup later ----
// app.post("/api/webhook", express.raw({ type: "application/json" }), (req, res) => {
//   const sig = req.headers["stripe-signature"];
//   let event;
//   try {
//     event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
//   } catch (err) {
//     return res.status(400).send(`Webhook Error: ${err.message}`);
//   }
//   if (event.type === "checkout.session.completed") {
//     // Record the paid session in a database here.
//   }
//   res.json({ received: true });
// });

app.listen(PORT, () => {
  console.log(`PetalStudioon server running at ${SITE_URL}`);
});
