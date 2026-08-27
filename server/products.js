// Server-side product catalog for PetalStudioon.
// This is the ONLY place prices are set — never trust a price sent from
// the browser when creating a Stripe Checkout session.
//
// To add a new template:
//   1. Add an object below with a unique `id`.
//   2. Drop the deliverable file in server/downloads/ and point `file` at it.
//   3. Restart the server.
//
// fields:
//   id          – unique slug, used in the "Buy" button and the API
//   title       – product name
//   tag         – short category label
//   desc        – one-line description shown on the card
//   emoji       – placeholder visual until real thumbnail images are ready
//   bg          – card thumbnail background color (hex)
//   priceCents  – price in the smallest currency unit (550 = €5.50)
//   currency    – lowercase ISO currency code Stripe expects
//   file        – filename inside server/downloads/ delivered after payment

module.exports = [
  {
    id: "bee-birthday-invite",
    title: "Bee birthday invitation",
    tag: "Birthday",
    desc: "A soft honey-and-petal invitation, editable in Canva.",
    emoji: "🐝",
    bg: "#F0C265",
    priceCents: 550,
    currency: "eur",
    file: "bee-birthday-invite.zip"
  },
  {
    id: "garden-wedding-suite",
    title: "Garden wedding invite suite",
    tag: "Wedding",
    desc: "Invitation, RSVP card and menu, all matching.",
    emoji: "🌿",
    bg: "#A8B89F",
    priceCents: 1200,
    currency: "eur",
    file: "garden-wedding-suite.zip"
  },
  {
    id: "baby-shower-sign",
    title: "Baby shower welcome sign",
    tag: "Baby shower",
    desc: "A printable welcome sign in soft pastel tones.",
    emoji: "🌸",
    bg: "#F4C6D0",
    priceCents: 600,
    currency: "eur",
    file: "baby-shower-sign.zip"
  },
  {
    id: "birthday-bundle",
    title: "Birthday party bundle",
    tag: "Birthday",
    desc: "Invitation, thank-you card and cupcake toppers.",
    emoji: "🎂",
    bg: "#F0C265",
    priceCents: 900,
    currency: "eur",
    file: "birthday-bundle.zip"
  }
];
