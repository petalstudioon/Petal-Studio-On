// PetalStudioon — frontend script
// Loads the catalog from the server and wires each "Buy" button to a
// Stripe Checkout session created by the backend.

document.getElementById("year").textContent = new Date().getFullYear();

// Fill in your real shop links once they exist.
document.getElementById("etsy-link").href = "#";
document.getElementById("instagram-link").href = "#";

async function loadProducts() {
  const grid = document.getElementById("product-grid");
  try {
    const res = await fetch("/api/products");
    const products = await res.json();
    grid.innerHTML = products.map(productCard).join("");
    grid.querySelectorAll("[data-buy]").forEach((btn) => {
      btn.addEventListener("click", () => startCheckout(btn.dataset.buy, btn));
    });
  } catch (err) {
    grid.innerHTML = `<p>Couldn't load the shop right now. Please refresh the page.</p>`;
    console.error(err);
  }
}

function productCard(product) {
  const price = (product.priceCents / 100).toFixed(2);
  return `
    <article class="product-card">
      <div class="product-thumb" style="background:${product.bg}">${product.emoji}</div>
      <div class="product-body">
        <span class="product-tag">${product.tag}</span>
        <h3 class="product-title">${product.title}</h3>
        <p class="product-desc">${product.desc}</p>
        <div class="product-footer">
          <span class="product-price">€${price}</span>
          <button class="product-link" data-buy="${product.id}" type="button">Buy now</button>
        </div>
      </div>
    </article>
  `;
}

async function startCheckout(productId, button) {
  const originalText = button.textContent;
  button.textContent = "Loading…";
  button.disabled = true;
  try {
    const res = await fetch("/api/create-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId })
    });
    const data = await res.json();
    if (data.url) {
      window.location.href = data.url;
    } else {
      throw new Error(data.error || "Checkout failed");
    }
  } catch (err) {
    console.error(err);
    button.textContent = "Try again";
    button.disabled = false;
    setTimeout(() => (button.textContent = originalText), 2000);
  }
}

// ---- Newsletter form (front-end only placeholder) ----
// Wire this up to your email provider (Mailchimp, Brevo, etc.) when ready.
const newsletterForm = document.getElementById("newsletter-form");
const newsletterNote = document.getElementById("newsletter-note");
newsletterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  newsletterNote.textContent = "Thanks — you're on the list!";
  newsletterForm.reset();
});

loadProducts();
