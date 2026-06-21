# FUNZELO - Store Documentation

> **SDK Version:** @rovela-ai/sdk latest
> **Next.js:** 16.0.0 | **React:** 19.2.0 | **TypeScript:** 5.5.3
> **NextAuth:** v4.24.13 (NOT v5) | **Stripe:** v20 with Direct Charges
> **Generated:** 2026-06-20T17:45:48.985Z

---

## 0. Absolute Rules — read first

1. **Call MCP tools yourself in the main session.** Directly-spawned `Agent`/`Task` subagents outside of a skill context don't reliably inherit MCP access in Claude Code 2.x (anthropics/claude-code #7296, #38920). Applies to every `mcp__r2__*`, `mcp__postgres__*`, and `mcp__next-devtools__*` call. (Note the postgres prefix: `mcp__postgres__`, NOT `mcp__postgres-mcp__`. The server name is `postgres`; the binary name `postgres-mcp` does not affect the tool prefix.) `Agent`/`Task` remains useful for non-MCP work (file searches, code reads). Skills are the exception — delegation INSIDE a skill's execution context inherits MCP correctly (#30280), so trust the skills for image gen / DB work.

2. **Generate images for the initial homepage build via the BATCH tool `mcp__r2__generate_images` (plural).** Pass an array of `{ prompt, filename, aspect_ratio }` (max 12 entries) — the server fans out at concurrency 4, lands in ~12s vs ~48s sequential. Returns `{ images: [{ success, url?, error? }, ...] }` preserving input order. Wire each successful URL into its component; for any `success: false` entry, fall back to a CSS gradient with brand primary for that one image only. For edit-mode iteration (regenerate just ONE image, or prompts that depend on prior result), use the singular `mcp__r2__generate_image` instead. The `generate-images` skill has the canonical call shape, aspect ratios, filename conventions, and prompt format. If you ever think *"the MCP tool isn't available"* — that thought is wrong; the platform runs you in resume mode specifically so the MCP surface is fully registered before your first turn.

3. **Check errors after every file edit** with `mcp__next-devtools__get_errors`, NOT `npm run build`. See §6 and the `debug-errors` skill.

4. **All design decisions route per §4's "Design — Source of Truth Routing" table.** Before writing any color, font, copy, or layout code, look up the authoritative source in that table. Do NOT reconcile across multiple specs — the table tells you which one source to use. The Visual Creative Brief below it is the rationale; the table is the contract. A compact mirror lives at §13 for end-of-doc recall.

5. **Binary assets the storefront references live in R2 — NEVER in the repo.** The sandbox→GitHub sync is text-only and silently corrupts any binary file (font, image, video, icon) committed to the repo: it looks correct in this live preview, then breaks the instant the store is saved or published. Concretely:
   - **Images / video**: reference the R2 URLs from `mcp__r2__generate_image(s)` (or a merchant-provided R2 URL). Never download them into `/public`.
   - **Custom / merchant font files** (`.otf` `.ttf` `.woff` `.woff2` — any font that is NOT a Google Font): serve them from R2 via `@font-face { src: url('<R2 URL>') }`. A merchant-attached font is already uploaded to R2 — use the R2 URL given in the message. If you need to place a font in R2 yourself, use `mcp__r2__put_object`. **Do NOT copy a font into `/public/fonts` and do NOT use `next/font/local` on a repo file** — both put a binary in the repo, which the save/publish sync corrupts.
   - **Google Fonts are the only exception**: `next/font/google` fetches them at build time, so no binary lands in the repo (this is what §4 Typography mandates for the heading/body fonts).

6. **Chat attachments are ALREADY downloaded to `/app/.attachments/` — the local path in the message is the only channel.** Use the Read tool on that path: it reads text, code, images, AND PDFs natively (pass the `pages` parameter for long PDFs). **NEVER install packages (npm, apk, pip) to parse an attachment**, never re-fetch attachments via the r2 MCP tools, and never improvise from the filename or URL alone. If the Read tool genuinely cannot handle a format, say so and ask the merchant for a friendlier format (PDF, images, text, CSV).

---

## EXECUTIVE SUMMARY

**FUNZELO** - physical store | USD | Built with Rovela SDK

| Category | Summary |
|----------|---------|
| **Pages** | 35 (18 customer + 17 admin) |
| **API Routes** | 53 (all SDK re-exports) |
| **Database** | 14 tables (Neon branch-per-store) |
| **SDK** | 11 modules, 35 subpath exports, 64 components |
| **MCP Tools** | postgres (9), next-devtools (4), r2 (4) |

**Key Files:**
- Blueprint: `.rovela/blueprint.json`
- Theme: `app/globals.css` + `tailwind.config.ts`
- Providers: `components/Providers.tsx`

---

## 1. Store Context

### Original User Request

> FUNZELO is an e-commerce brand selling fun, safe, imaginative toys and play products for children ages 2-10. Brand vibe: bright, playful, rounded, parent-trustworthy (bold primary colors, friendly illustrated style). 

Products to feature:
1. Rainbow Stacking Blocks - colorful wooden blocks for motor skills and early counting
2. Little Shopkeeper Cash Register Set - pretend till with play money, scanner, card reader
3. Counting Coins Piggy Bank - clear piggy bank with chunky play coins for saving/counting
4. Magnetic Tile Builder Kit - translucent magnetic tiles for building towers and shapes
5. Wooden Kitchen Playset - mini kitchen with pretend food for imaginative cooking
6. Glow Bricks Construction Set - building bricks that glow in the dark
7. Bedtime Buddy Plush Collection - soft animal plushies with gentle sound features
8. Junior Doctor Kit - roleplay medical set with stethoscope and carry case
9. Sensory Squish Ball Pack - textured squeezable balls for sensory play
10. Wooden Train Track Adventure - expandable wooden track set with train and figures
11. Art & Craft Mega Bundle - washable paints, crayons, and stickers





### Store Identity

| Field | Value |
|-------|-------|
| **Name** | FUNZELO |
| **Description** | FUNZELO is a fun, safe, and imaginative toy brand for children ages 2–10. We sell carefully curated play products — from wooden stacking blocks and magnetic tile builders to pretend play sets and sensory toys — designed to spark creativity, build skills, and earn the trust of parents. Our brand is bright, playful, and built around child development. |
| **Logo** | *No logo uploaded* |
| **Product Type** | physical |
| **Business Stage** | startup |
| **Currency** | USD |

### Target Audience

US parents and gift-giving relatives of children ages 2–10, typically millennial parents who value developmental play, safety, and quality; they shop online, read reviews, care about non-toxic materials, and want toys that are both genuinely fun and good for their child's growth.

---

## 2. Business Configuration

The following settings were configured during questionnaire:

### Store Basics
- **Store Name**: FUNZELO
- **Description**: FUNZELO is a fun, safe, and imaginative toy brand for children ages 2–10. We sell carefully curated play products — from wooden stacking blocks and magnetic tile builders to pretend play sets and sensory toys — designed to spark creativity, build skills, and earn the trust of parents. Our brand is bright, playful, and built around child development.
- **Business Stage**: Just starting
- **Currency**: USD

### Customer Experience
- **Customer Accounts**: Enabled
- **Guest Checkout**: Enabled

### Taxes & Shipping
- **Tax Handling**: Add at checkout
- **Shipping**: Flat rate
- **Processing Time**: 1-2 days
- **Fulfillment**: Carrier

### Products
- **Product Variants**: No
- **Inventory Management**: Yes

### Policies
- **Return Policy**: 30 days
- **Refund Type**: Full refund

### Operations
- **Order Processing**: Instant/automated
- **Discount Strategy**: Percentage off, Fixed amount
- **Communications**: Order confirmation, Shipping updates, Marketing emails

---

## 3. Brand Identity

### Unique Value Proposition

Bright, safe, skill-building toys curated for ages 2–10 — joy kids feel and quality parents trust.

### Brand Archetype

Innocent

### Brand Voice

- **Tone**: warm and joyful, playfully encouraging, parent-reassuring, bright and clear, wonder-sparking
- **Personality**: 
- **Preferred Words**: spark imagination, safe, smart play, built to be loved (and dropped), grow as they play, made for little hands, hours of happy play, watch them discover, playtime, sorted
- **Avoid**: edutainment, STEM-approved buzzword soup, screen-free (overused guilt trip), premium luxury toys, synergistic learning outcomes

### Market Positioning

> FUNZELO sells fun, safe, imaginative toys for children ages 2–10 that spark creativity and build real skills — curated to delight kids and earn the trust of the parents buying them.

- **Target**: US parents and gift-giving relatives of children ages 2–10, typically millennial parents who value developmental play, safety, and quality; they shop online, read reviews, care about non-toxic materials, and want toys that are both genuinely fun and good for their child's growth.
- **Unique Value**: Bright, safe, skill-building toys curated for ages 2–10 — joy kids feel and quality parents trust.
- **Competitive Advantage**: 

---

## 4. Visual Design System

### Design — Source of Truth Routing

This store has multiple design inputs. For each decision below, the authoritative source is exactly ONE place. When you write code, look up the source here. Do NOT reconcile across multiple specs.

| Decision | Source |
|---|---|
| Primary color | **Visual Creative Brief** — COLOR PHILOSOPHY |
| Secondary color | **Visual Creative Brief** — COLOR PHILOSOPHY |
| Color scales 50/100/200/300/400/600/700/800/900/950 | Derived deterministically from primary/secondary (OKLCH-style lightness sweep) |
| Heading font | **Visual Creative Brief** — TYPOGRAPHY CHARACTER |
| Body font | **Visual Creative Brief** — TYPOGRAPHY CHARACTER |
| Brand mood | **brand_essentials.voice** (extracted from brief) |
| Brand voice + vocabulary | **brand_essentials.voice** (tone, preferred phrases, avoid list) |
| Differentiators | **Visual Creative Brief** — UNIQUE DIFFERENTIATORS |
| Hero headline / tagline | **Visual Creative Brief** + business description (see Hero Copy Hint when present) |
| Hero layout | **Visual Creative Brief** — SPATIAL DESIGN |
| Section separation | **Visual Creative Brief** — SPATIAL DESIGN |
| Product showcase | **Visual Creative Brief** — SPATIAL DESIGN |
| Spacing scale (py / px / gap values) | **Visual Creative Brief** — SPATIAL DESIGN |
| Motion timing + easing | **Visual Creative Brief** — MOTION & INTERACTION |
| Image direction + photography style | **Visual Creative Brief** — IMAGE DIRECTION |
| Typography mode | **Brief**: `decorative` — see TYPOGRAPHY_MODES_CATALOG |
| Editorial accent (off-palette) | **Brief**: `#3DBE8B` — used ONLY at: the 'Safe & non-toxic' parent-trust strip below the hero |
| Photography style (REUSE across all images) | **Brief STYLE LOCK**: camera=50mm prime at f/4, clean product-and-play coverage; lighting=high-key bright daylight, large softbox fill, no harsh shadows; tone=warm cream highlights with fully saturated primary-color toys popping forward; subject=the toys mid-play only — no adult models, no faces, no scary or sharp props, no cluttered chaotic flat-lays |
| Signature move (ONE bespoke interaction) | **Brief**: intersection-reveal at homepage product + category sections — see SIGNATURE_MOVES_CATALOG |
| Signature component (bespoke beyond shadcn) | **Brief**: AgeBlockBadge (themed-indicator) |
| Homepage section composition | **Brief**: hero(xl) → values-strip(xs) → product-showcase(lg) → features(md) → testimonials(sm) → newsletter-cta(md) → cta(sm) |
| All other section content | **Visual Creative Brief** + business context |

The Visual Creative Brief below is the long-form rationale. **This table is the contract.** If the brief appears to disagree at any point, the table wins by definition — the brief was authored AROUND these choices and any apparent conflict is misread.

---










### Hero Copy Hint

The merchant did not supply a verbatim hero line, but their business description below contains their own elevator pitch in their own voice. **Lift your hero headline (and tagline / subheading where it fits) directly from this description** — use the first sentence verbatim if it reads as a strong hook, or extract a tight phrase that captures the same spirit. Do NOT invent a generic tagline like "Quality products for everyone" or "Discover our collection" when the merchant has already written something specific.

Description (verbatim):
> FUNZELO is a fun, safe, and imaginative toy brand for children ages 2–10. We sell carefully curated play products — from wooden stacking blocks and magnetic tile builders to pretend play sets and sensory toys — designed to spark creativity, build skills, and earn the trust of parents. Our brand is bright, playful, and built around child development.

Rule of thumb: if the first sentence works as a hero (≤ 12 words and stands alone), use it as-is. Otherwise compose a hero by tightening the first clause. Either way, the hero should sound like the merchant — not like generic ecommerce copy.

### Visual Creative Brief

The following is the unique visual creative brief for FUNZELO. This prose document guides all visual, interactive, and stylistic decisions.

## VISUAL IDENTITY OVERVIEW

FUNZELO is a toy box flipped open on a sunny living-room floor — that first gasp of color when the lid lifts and everything spills out, sortable and stackable and full of "what if." The visual identity behaves like a playroom that a thoughtful parent has organized: riotous joy contained inside clear, safe edges. Landing feels like walking into a primary-color play zone where rounded shapes invite touch. Browsing is sorting toys into bins — chunky cards, big tappable targets, fat rounded corners that signal "nothing here can hurt you." Checkout is calm and reassuring — the bright noise quiets into a confident, parent-trustworthy clarity, because the grown-up with the credit card needs to feel as safe as the kid feels delighted. Loud for children, legible for parents, never chaotic.

## COLOR PHILOSOPHY

Bold primary energy, controlled by warmth. **Primary is a sunshine yellow-gold #FFB627** — the color of building blocks and the inside of a happy crayon box, used for CTAs and brand moments. **Secondary is a confident sky blue #2E86DE** — trustworthy, the "safe sky" parents read as dependable, anchoring nav and structure. **Accent is a candy coral-red #FF5C5C** for badges, sale tags, and play-energy punctuation. **Neutral is a soft warm putty #8B8178**, never cold grey — even our text feels hugged. The unexpected choice: backgrounds aren't white but a gentle cream #FFF8EE, so screens never glare and the palette reads like sun on a nursery wall rather than a clinical catalog. Green and purple appear only inside product photography, keeping the chrome disciplined while the toys themselves provide the full rainbow.

## TYPOGRAPHY CHARACTER

Headings in **Baloo 2's cousin — Fredoka**, no, we commit to **Poppins** for its perfectly geometric, rounded-terminal letterforms that feel like balloon-soft building blocks while staying crisply legible for parents. Bold (700) for headlines, the circular 'o' becomes a quiet brand signature. Body in **Nunito** — its rounded, friendly humanist curves echo the heading geometry but soften into warm, highly readable paragraphs at 400/600 weights. The pairing is all curves, zero sharp corners — typographic embodiment of "rounded and safe." Typographic signature: oversized rounded numerals for ages, prices, and the "2–10" range, treated like playful counting blocks.

## SPATIAL DESIGN

Generous and bouncy. Section padding py-20 to py-24, card gaps gap-6 to gap-8, everything wrapped in rounded-2xl to rounded-3xl corners — no hard edges anywhere. Density is balanced: airy enough to feel safe and uncluttered, full enough to feel like a toy shop bursting with options. Product grid maxes at 12 columns desktop logic resolving to a comfortable 3-up so chunky cards breathe. Big tappable CTA buttons (py-4 px-8 rounded-full) sized for confidence. Cards lift on a soft drop shadow, like toys sitting slightly off the shelf. Color-block section backgrounds alternate cream, pale blue, and pale yellow tints to keep scroll momentum playful.

- Hero pattern: bento
- Section separation: asymmetric-alt
- Product showcase: bento-grid
- Header pattern: sticky-condensed
- Footer pattern: editorial-massive

## MOTION & INTERACTION

Bouncy but never frantic — parents distrust frenetic. Hover lifts on cards: translate-y-[-6px] over 200ms with a cubic-bezier(0.34, 1.56, 0.64, 1) overshoot, so things spring like a pressed toy. CTAs scale to 1.05 in 150ms. Page sections fade-up + translate-y on scroll via IntersectionObserver, 400ms, 100ms stagger between cards — toys arriving on the shelf one by one. Signature animation: a gentle wobble (rotate ±2deg, 600ms ease-in-out) on the hero mascot/featured product, like it's wiggling hello. Playful animation style throughout; transitions snappy enough to feel responsive, springy enough to feel fun.

## IMAGE DIRECTION

Bright, real, joyful. Unsplash queries: "colorful wooden toys white background", "children playing building blocks", "magnetic tiles construction kids", "kids pretend play kitchen", "soft plush toys nursery". Photography style: high-key bright lighting, clean cream/white surfaces, saturated toy colors popping, shallow-ish depth keeping the product hero-sharp. On brand: toys mid-play, small hands (not faces) reaching, primary-color confetti energy, warm natural daylight. Off brand: dim moody lighting, cluttered chaotic flat-lays, anything sharp-edged or remotely scary, stock-photo forced smiles, cold studio grey.

## UNIQUE DIFFERENTIATORS

A counting-block numeral system where every age, price, and quantity is rendered as a playful stacked-block digit. A bento hero that literally looks like an organized toy bin — one big featured tile beside smaller category cubes. And the spring-overshoot wobble interaction making featured products physically feel like pressable, squishable toys — competitors photograph toys; FUNZELO makes the whole page behave like one.

### Theme Colors

- **Primary**: 50: #fdf9f1, 100: #fbf2df, 200: #f9e5be, 300: #f7d38d, 400: #f9bd48, 500: #FFB627, 600: #d28c04, 700: #a67107, 800: #7d5508, 900: #543a07, 950: #372706
- **Secondary**: 50: #f3f7fc, 100: #e3edf7, 200: #c6dbf1, 300: #9bc2e9, 400: #60a1e1, 500: #2E86DE, 600: #206bb6, 700: #1d5791, 800: #18426d, 900: #122e4a, 950: #0d1f31
- **Accent**: 50: #fdf1f1, 100: #fbdfdf, 200: #f9bebe, 300: #f78d8d, 400: #f94848, 500: #FF5C5C, 600: #d20404, 700: #a60707, 800: #7d0808, 900: #540707, 950: #370606
- **Neutral**: 50: #f8f7f7, 100: #efedec, 200: #dedbd9, 300: #c6c2bd, 400: #a8a09a, 500: #8B8178, 600: #736b63, 700: #5d5650, 800: #47423d, 900: #312e2a, 950: #211e1c
- **Success**: #10b981
- **Error**: #ef4444
- **Warning**: #f59e0b
- **Info**: #3b82f6

### Typography

- **Heading Font**: Poppins
  - Weights: 600, 700, 800
  - Import: `import { Poppins } from 'next/font/google'`
- **Body Font**: Nunito
  - Weights: 400, 500, 600
  - Import: `import { Nunito } from 'next/font/google'`
- **Mono Font**: JetBrains_Mono

**MANDATORY**: You MUST update `app/layout.tsx` to import and use the fonts listed above via `next/font/google`. The template ships with Inter as a placeholder — replace both `fontBody` and `fontHeading` imports with the specified fonts. Never leave Inter in place when a different font is specified above.

### Spacing System

- **Base Unit**: 4px
- **Container Padding**: mobile: 1rem, tablet: 2rem, desktop: 3rem
- **Section Spacing**: mobile: 3rem, tablet: 4rem, desktop: 6rem

### Animation System

- **Durations**: fast: 120ms, slow: 350ms, normal: 200ms, slower: 500ms
- **Easings**: in: `cubic-bezier(0.36, 0, 0.66, -0.56)`, out: `cubic-bezier(0.34, 1.56, 0.64, 1)`, inOut: `cubic-bezier(0.68, -0.6, 0.32, 1.6)`, default: `cubic-bezier(0.34, 1.56, 0.64, 1)`

### Border System

- **Radius Scale**: lg: 0.75rem, md: 0.5rem, sm: 0.25rem, xl: 1rem, 2xl: 1.5rem, full: 9999px, none: 0px

### Imagery Guidelines

- **Style**: photography
- **Tone**: professional, clean
- **Subjects**: products, lifestyle
- **Avoid**: generic stock photos

### Video Assets

When the merchant uploads or references a video URL (any URL ending in `.mp4`, `.webm`, or `.mov`, or a chat attachment with `type: 'video'`), embed it via the native HTML5 `<video>` element. **Never embed YouTube/Vimeo iframes** — out of scope for now.

Two patterns:

```tsx
// Foreground / product / testimonial — explicit user control
<video
  src={videoUrl}
  controls
  preload="metadata"
  className="w-full rounded-lg"
/>

// Background / hero loop — autoplay required
<video
  src={videoUrl}
  autoPlay
  muted
  loop
  playsInline
  preload="metadata"
  className="absolute inset-0 w-full h-full object-cover motion-reduce:hidden"
/>
```

Rules of thumb:

1. **`muted` is required for autoplay.** Browsers (Chrome, Safari, Firefox) reject unmuted autoplay. If the merchant wants sound, they get explicit `controls`, never autoplay.
2. **`playsInline` is required on iOS.** Without it Safari hijacks the video into fullscreen.
3. **`preload="metadata"`** loads ~256KB to extract dimensions + first-frame poster, then waits. Don't use `preload="auto"` (downloads the whole file unconditionally — kills LCP and mobile data plans).
4. **No poster image needed.** The browser auto-extracts the first frame as the poster when `preload="metadata"` runs. Skip generating one.
5. **Respect `prefers-reduced-motion`.** For background/hero loops add `motion-reduce:hidden` (Tailwind) and pair the `<video>` with a still `<img>` fallback that has `motion-reduce:block hidden`. Foreground videos with `controls` are fine to ship as-is — the user controls playback.
6. **Persistence.** Video URLs go in `products.videos` (jsonb `string[]`) or `productVariants.video` (`varchar(500)`, nullable) when persisting. Treat them like image URLs everywhere else.
7. **Detection.** If you receive a generic media URL and need to decide between `<img>` and `<video>`, check the file extension: `.mp4`/`.webm`/`.mov` → video, else image. The SDK exports `isVideoUrl(url)` from `@rovela-ai/sdk/media` for this.

### Theme Application

**MANDATORY**: You MUST apply the theme from the blueprint to the template files. The template ships with a generic gray palette as a placeholder. Run these SDK functions early in your generation:

```typescript
import { getBlueprint } from '@rovela-ai/sdk/core/server'
import { generateThemeFiles } from '@rovela-ai/sdk/theme'

const blueprint = getBlueprint()
const { globalsCss, tailwindConfig } = generateThemeFiles(blueprint.theme)
// Write globalsCss to app/globals.css
// Write tailwindConfig to tailwind.config.ts
```

Never leave the default gray palette in place. The blueprint theme contains all the unique colors, spacing, and typography data for this store.

For spacing, animation timings, border radius, and imagery direction beyond what the SDK generates, reference the values listed above and the Visual Creative Brief.

---

## 5. Technical Reference

### 5.1 Directory Structure

| Directory | Contents | Notes |
|-----------|----------|-------|
| `app/` | 35 pages | 18 customer + 17 admin |
| `app/api/` | 53 routes | All SDK re-exports |
| `app/admin/(dashboard)/` | Admin dashboard | Protected by AdminGuard |
| `components/layout/` | Header, Footer | MUST customize to match brand (see Header & Hero rules) |
| `components/sections/` | Hero, Features, Trust, CTA | Created by Claude from blueprint |
| `components/Providers.tsx` | Provider hierarchy | Session → StoreSettings → Cart |
| `.rovela/blueprint.json` | Blueprint data | Homepage content, theme, brand |

**Provider Hierarchy:**
```
SessionProvider (NextAuth)
  └─ StoreSettingsProvider (@rovela-ai/sdk/core)
       └─ CartProvider (only for non-admin routes)
```

### 5.2 SDK Module Reference

| Module | Components | Hooks | Key Exports |
|--------|------------|-------|-------------|
| `core` | - | 1 | StoreSettingsProvider, useStoreSettings, getBlueprint, cn, formatPrice |
| `core/server` | - | - | getSql, db, findProducts, findOrders, findCustomers, getStoreStats + 50 query helpers |
| `theme` | - | 3 | generateGlobalsCss, generateTailwindConfig, useTheme, hexToHSL |
| `products` | 10 | 4 | ProductCard, ProductGrid, ProductDetails, VariantSelector, useProducts |
| `cart` | 6 | - | CartProvider, CartDrawer, AddToCartButton, useCart (Zustand store) |
| `checkout` | 6 | 2 | CheckoutButton, ShippingForm, createCheckoutSession, handleStripeWebhook |
| `auth` | 7 | 1 | SignInForm, SignUpForm, AuthGuard, useAuth, createCustomerAuthOptions |
| `auth/server` | - | - | hashPassword, verifyEmail, resetPassword, sendVerificationEmail |
| `admin` | 32 | 6 | AdminGuard, AdminLayout, OrderDetails, RefundDialog, useAdminOrders |
| `admin/api` | - | - | 51 handlers: getOrders, processRefund, approveReturn, rejectReturn, etc. |
| `emails` | - | - | sendOrderConfirmation, sendRefundProcessed, 8 templates |
| `media` | 3 | 1 | ImageUpload, DropZone, useUpload, createPresignedUpload |
| `shipping` | - | - | Shippo integration: getShippoRates, purchaseShippoLabel |

---

### Essential Imports by Use Case

**Blueprint & Config:**
```typescript
import { getBlueprint } from '@rovela-ai/sdk/core/server'
import { useStoreSettings } from '@rovela-ai/sdk/core'
```

**Products:**
```typescript
import { ProductCard, ProductGrid, useProducts } from '@rovela-ai/sdk/products'
import { findProducts, findProductBySlug } from '@rovela-ai/sdk/core/server'
```

**Cart:**
```typescript
import { CartProvider, CartDrawer, AddToCartButton, useCart } from '@rovela-ai/sdk/cart'
```

**Checkout:**
```typescript
import { CheckoutButton, ShippingForm } from '@rovela-ai/sdk/checkout'
import { createCheckoutSession, handleStripeWebhook } from '@rovela-ai/sdk/checkout/server'
```

**Customer Auth:**
```typescript
import { SignInForm, SignUpForm, AuthGuard, useAuth } from '@rovela-ai/sdk/auth'
import { createCustomerAuthOptions } from '@rovela-ai/sdk/auth'
```

**Admin Dashboard:**
```typescript
import { AdminGuard, AdminLayout, OrderDetails, RefundDialog } from '@rovela-ai/sdk/admin'
import { useAdminOrders, useAdminProducts } from '@rovela-ai/sdk/admin/hooks'
```

**Admin Sidebar**: To add custom pages to the admin sidebar, pass `navItems` to `AdminLayout` in `app/admin/(dashboard)/layout.tsx`. Items appear in a "Features" group. Active state is auto-detected from the URL.

**API Route Pattern (SDK re-exports):**
```typescript
export { GET, POST } from '@rovela-ai/sdk/products'
export { POST } from '@rovela-ai/sdk/checkout/api'
```

**Database Access (for custom features):**
```typescript
// Existing tables — use query helpers (preferred)
import { findProducts, findOrders, findCustomerByEmail } from '@rovela-ai/sdk/core/server'
const products = await findProducts({ status: 'active' })

// Custom tables — use getSql() tagged templates
import { getSql } from '@rovela-ai/sdk/core/server'
const sql = getSql()
const rows = await sql`SELECT * FROM my_table WHERE id = ${id}`
// rows is an array directly: [{...}, {...}] — NOT {rows: [...]}

// NEVER use db.query() or db.execute() — they don't exist on the Drizzle ORM proxy
```

### 5.3 Database Schema (14 Tables)

**Enums:**
- `product_status`: draft | active | archived
- `order_status`: pending | paid | shipped | delivered | cancelled | refunded | return_requested
- `admin_role`: owner | admin

**Order Status Flow:**
```
pending → paid → shipped → delivered
              ↘ cancelled
              ↘ refunded
              ↘ return_requested (customer initiates return)
```

| Table | Purpose | Key Columns |
|-------|---------|-------------|
| `products` | Catalog items | id, name, slug, price, status, categoryId, hasVariants, images (JSONB) |
| `product_variants` | Size/color options | id, productId (CASCADE), sku, name, price, inventory, attributes (JSONB) |
| `categories` | Product taxonomy | id, name, slug, parentId (self-ref for hierarchy), order |
| `orders` | Customer purchases | id, customerId, email, status, total, refundAmount, returnReason, shippingAddress (JSONB) |
| `order_items` | Line items (snapshot) | id, orderId (CASCADE), productId, variantId, name, price, quantity |
| `customers` | Registered users | id, email (unique), name, passwordHash, stripeCustomerId, emailVerified |
| `customer_verification_tokens` | Email verification | id, customerId (CASCADE), token, expires (24h) |
| `customer_password_reset_tokens` | Password reset | id, customerId (CASCADE), token, expires (1h) |
| `store_settings` | Runtime config | id, storeName, storeCurrency, taxIncludedInPrices, shippingMode, shippoApiKey |
| `store_admins` | Dashboard admins | id, email (unique), name, passwordHash, role |
| `shipping_carriers` | Manual providers | id, name, code (unique), isActive, sortOrder |
| `shipping_zones` | Geographic regions | id, carrierId (CASCADE), name, countries (array), isActive |
| `shipping_rates` | Cost matrix | id, zoneId (CASCADE), name, price, minOrderAmount, estimatedDays |
| `tax_zones` | Tax by region | id, name, countries (array), states (array), taxRate, isActive |

**Common Queries:**
```sql
-- Get active products
SELECT * FROM products WHERE status = 'active'

-- Get product with variants
SELECT p.*, json_agg(pv.*) as variants
FROM products p
LEFT JOIN product_variants pv ON pv.product_id = p.id
WHERE p.slug = 'product-slug' GROUP BY p.id

-- Update order status
UPDATE orders SET status = 'shipped', updated_at = NOW() WHERE id = 'uuid' RETURNING *

-- Request return
UPDATE orders SET status = 'return_requested', return_reason = 'reason' WHERE id = 'uuid'
```

---

## 6. MCP Tools Reference

**MCP tools must be called directly — never delegate to subagents.**

Subagents (spawned via the Task tool) do not reliably inherit MCP server access. If you call Task with a prompt that requires an MCP tool — e.g., "generate images for the gallery" or "query the products table" — the subagent will report the tool isn't available and the work won't get done.

Always call MCP tools yourself in this session:

- `mcp__postgres__*` — for any database query (read or write). Tool prefix is `mcp__postgres__` (the server is named `postgres` in `.mcp.json`; the binary it spawns is `postgres-mcp`, but the binary name is NOT the tool prefix). Examples: `mcp__postgres__execute_sql`, `mcp__postgres__list_schemas`, `mcp__postgres__list_objects`.
- `mcp__next-devtools__*` — for `get_errors`, `get_build_status`, etc.
- `mcp__r2__*` — for `generate_images` (plural, batched), `generate_image` (singular), `r2_get_object`, `r2_put_object`, etc.

The Task tool is still useful — keep using it for parallel file searches, code exploration, and reading multiple files at once. Just never for MCP work.

❌ `Task(prompt="Generate 4 hero images via mcp__r2__generate_image")`
✅ Call `mcp__r2__generate_image` four times yourself, in sequence.

❌ `Task(prompt="Query the products table for low stock items")`
✅ Call `mcp__postgres__execute_sql` yourself with the SELECT.

✅ `Task(prompt="Search the codebase for places using ProductCard")` — fine, no MCP needed.

---

### postgres-mcp (9 Tools)

| Tool | Purpose | Primary Use |
|------|---------|-------------|
| `execute_sql` | ⭐ **PRIMARY** - Run any SQL (SELECT, INSERT, UPDATE, DELETE) | ALL data operations |
| `list_schemas` | List all database schemas | Exploring structure |
| `list_objects` | Show tables, views, sequences in a schema | Discovering tables |
| `get_object_details` | Get columns, types, constraints for a table | Before writing queries |
| `explain_query` | Generate execution plan for a query | Performance debugging |
| `get_top_queries` | Report slowest queries by execution time | Finding bottlenecks |
| `analyze_workload_indexes` | Recommend indexes for workload | Optimization |
| `analyze_query_indexes` | Recommend indexes for specific query | Targeted optimization |
| `analyze_db_health` | Health check (cache, connections, indexes) | Monitoring |

**Best Practices:**
- Always use `RETURNING *` for INSERT/UPDATE
- Use `status = 'archived'` instead of DELETE for products (preserves order history)
- Handle NULL `customer_id` for guest checkout orders

---

### next-devtools (4 Tools) - CRITICAL FOR ERROR CHECKING

| Tool | Purpose | When to Use |
|------|---------|-------------|
| `get_errors` | ⭐ **PRIMARY** - Get TypeScript/compilation errors instantly | After EVERY file change |
| `get_routes` | List all routes in the app | Debugging routing issues |
| `clear_cache` | Clear stale build cache | When seeing stale errors |
| `get_build_status` | Check if build is ready | Before final npm run build |

**Usage Pattern:**
```
1. Make changes to file(s)
2. Call nextjs_call with port="3000", toolName="get_errors"
3. Fix any errors shown
4. Repeat until no errors
5. ONLY run npm run build as FINAL verification
```

**Why this matters:** `npm run build` takes 30-60 seconds. `get_errors` is instant (<1 second).

---

### mcp-r2 (6 Tools) - Image Storage + Generation

| Tool | Purpose | Key Feature |
|------|---------|-------------|
| `generate_images` | ⭐ **PRIMARY for batches** — generate N images in parallel via Gemini and upload to R2 | Server-side fan-out at concurrency 4, max 12 per call. Returns `{ images: [{ success, url?, error? }, ...] }`. Use for initial homepage build (hero + features + about + products) in ONE call |
| `generate_image` | Generate a SINGLE image via Gemini and upload to R2 | Returns public URL; use for one-off edits + iterative refinement |
| `r2_get_object` | Retrieve files from R2 | **Claude can SEE images** returned by this tool |
| `r2_put_object` | Upload content to R2 | Returns public URL |
| `r2_list_objects` | List objects with optional prefix | Browse storage |
| `r2_delete_object` | Delete an object | Cleanup |

**Note:** Images are auto-resized if >750KB to stay under MCP limits.

---

## 7. API Routes Reference (53 Routes)

All routes are SDK re-exports. Pattern: `export { METHOD } from '@rovela-ai/sdk/module/api'`

| Category | Count | Example Pattern |
|----------|-------|-----------------|
| **Products** | 2 | `export { GET } from '@rovela-ai/sdk/products'` |
| **Checkout** | 4 | `export { POST } from '@rovela-ai/sdk/checkout/api'` |
| **Customer Auth** | 6 | `export { POST } from '@rovela-ai/sdk/auth/api/register'` |
| **Customer Account** | 6 | `export { GET, PUT } from '@rovela-ai/sdk/auth/api'` |
| **Admin Auth** | 3 | `import NextAuth from 'next-auth'; import { createAdminAuthOptions } from '@rovela-ai/sdk/admin'; const handler = NextAuth(createAdminAuthOptions()); export { handler as GET, handler as POST }` |
| **Admin Products** | 2 | `export { getProduct as GET, PUT, DELETE } from '@rovela-ai/sdk/admin/api/products'` |
| **Admin Orders** | 8 | `export { GET } from '@rovela-ai/sdk/admin/api/orders'` |
| **Admin Categories** | 2 | `export { GET, POST } from '@rovela-ai/sdk/admin/api/categories'` |
| **Admin Customers** | 2 | `export { GET } from '@rovela-ai/sdk/admin/api/customers'` |
| **Admin Shipping** | 8 | `export { getZones as GET } from '@rovela-ai/sdk/admin/api/shipping'` |
| **Admin Tax** | 2 | `export { getTaxZones as GET } from '@rovela-ai/sdk/admin/api'` |
| **Admin Other** | 5 | Stats, settings, setup, check, stripe-status, branding |
| **Media** | 2 | `export { POST, DELETE } from '@rovela-ai/sdk/media/api'` |
| **Webhooks** | 1 | `export { POST } from '@rovela-ai/sdk/checkout/api'` (Stripe) |

---

## 7.5 Admin User Management (Roles + Auth)

This store has a full role-based admin user management system. There are FOUR roles, and permissions are enforced at the service layer, not the UI layer.

### The four roles

| Role | Rank | Can do |
|---|---|---|
| **Owner** | 0 | Everything. Can manage other owners. Always at least one active owner must exist. |
| **Administrator** | 1 | Everything except manage owners or other administrators (no lateral escalation). |
| **Manager** | 2 | Full operational access (products, orders, customers, refunds). Cannot touch settings, billing, or users. |
| **User** | 3 | Read products/customers, update order status and tracking (fulfillment staff). |

The legacy `'admin'` enum value is treated identically to `'administrator'` — never use it for new rows.

### Permission matrix

Permissions are grouped by resource:

| Resource | Owner | Admin | Manager | User |
|---|---|---|---|---|
| `products.read` | ✓ | ✓ | ✓ | ✓ |
| `products.write` | ✓ | ✓ | ✓ | – |
| `products.delete` | ✓ | ✓ | – | – |
| `orders.read` | ✓ | ✓ | ✓ | ✓ |
| `orders.write` | ✓ | ✓ | ✓ | ✓ |
| `orders.refund` | ✓ | ✓ | ✓ | – |
| `returns.approve` / `returns.reject` | ✓ | ✓ | ✓ | – |
| `customers.read` | ✓ | ✓ | ✓ | – |
| `customers.write` | ✓ | ✓ | ✓ | – |
| `customers.delete` | ✓ | ✓ | – | – |
| `settings.read` | ✓ | ✓ | ✓ | – |
| `settings.write` | ✓ | ✓ | – | – |
| `billing.*` | ✓ | ✓ | – | – |
| `users.read` / `users.write` | ✓ | ✓ | – | – |
| `users.delete` | ✓ | – | – | – |

### Available admin routes (already mounted)

| Route | Purpose |
|---|---|
| `/admin/login` | Sign in (+ "Forgot password?" link) |
| `/admin/forgot-password` | Request reset email |
| `/admin/reset-password?token=X` | Consume reset token |
| `/admin/accept-invite?token=X` | New admin claims their invite |
| `/admin/users` | List / invite / deactivate / delete / role change (owner + administrator only) |
| `/admin/users/[id]` | Admin detail view |
| `/admin/account` | Self-service profile + password change |

### SDK imports you'll use in admin UI

```typescript
// Hooks
import {
  useAdminAuth,        // session state + signIn/signOut
  useAdminUsers,       // list + invite + lifecycle actions
  useAdminPermissions, // client-side role check (can() / canManageUser())
  useAdminMe,          // logged-in admin's own profile
} from '@rovela-ai/sdk/admin'

// Components (pre-built, don't reinvent)
import {
  AdminLoginForm,
  AdminForgotPasswordForm,
  AdminResetPasswordForm,
  AdminAcceptInviteForm,
  AdminAccountPage,
  UsersTable,
  InviteUserDialog,
} from '@rovela-ai/sdk/admin'

// Pure permission helpers
import {
  hasPermission,
  canManageUser,
  roleLabel,
  canonicalRole,
} from '@rovela-ai/sdk/admin'
```

### CRITICAL: role-based UI gating

**NEVER read roles from the JWT directly.** Always use the helper hooks:

```tsx
// ✗ WRONG — bypasses the permission matrix, breaks for legacy 'admin' role
const { admin } = useAdminAuth()
if (admin?.role === 'owner') { ... }

// ✓ CORRECT — uses the shared matrix, handles legacy alias
const { can, canManageUser, isOwner } = useAdminPermissions()
if (can('users.write')) { ... }
if (canManageUser(targetUser)) { ... }
```

```tsx
// ✗ WRONG — would render a button the server will reject anyway
<button onClick={deleteUser}>Delete</button>

// ✓ CORRECT — only shows the button if the actor can execute it
{can('users.delete') && canManageUser(target) && (
  <button onClick={() => deleteUser(target.id)}>Delete</button>
)}
```

### CRITICAL: server-side enforcement

Every admin API route already uses `requireAdmin({ permission })` from the SDK. When you add new custom admin routes, use the same pattern:

```typescript
import { requireAdmin } from '@rovela-ai/sdk/admin/server'

export async function POST(request: NextRequest) {
  const guard = await requireAdmin({ permission: 'settings.write' })
  if (!guard.ok) return guard.response
  const { admin } = guard
  // ...proceed, admin.role is known, admin.status === 'active', session is valid
}
```

`requireAdmin` does ALL of this automatically:
- NextAuth session validation
- Fresh DB lookup (30s cache per admin)
- Status check (deactivated/invited admins blocked)
- Session version check (password-change forced logout)
- Permission check (if `permission` or `minRole` specified)

Never roll your own auth check — always use `requireAdmin`.

### Invariants enforced by the SDK

The SDK guarantees these rules for you. You don't need to re-implement them:

1. **Self-protection** — actor cannot deactivate/delete/change-role on themselves
2. **Last-owner protection** — cannot deactivate/demote/delete the last active owner (atomic conditional UPDATE, no race window)
3. **Lateral-escalation protection** — administrators cannot touch owners or other administrators
4. **Two-step destruction** — hard-delete requires prior deactivation
5. **Email uniqueness** — distinct error codes for active/invited/deactivated collisions
6. **Session versioning** — password change → all existing JWTs for that admin are invalidated on their next request
7. **Token single-use** — invite and reset tokens are deleted on consumption

---

## 8. Custom Features Guide

When building custom features (booking, reviews, loyalty, etc.) that need **new tables or custom API routes**, follow these patterns.

### Database Access (3 Tiers)

| Priority | Method | Use When | Import |
|----------|--------|----------|--------|
| 1st | **Query helpers** | Operating on existing tables (products, orders, etc.) | `import { findProducts, findOrders } from '@rovela-ai/sdk/core/server'` |
| 2nd | **`getSql()` tagged templates** | Custom tables, raw SQL, CREATE TABLE | `import { getSql } from '@rovela-ai/sdk/core/server'` |
| 3rd | **Drizzle ORM (`db`)** | Complex joins on existing schema tables | `import { db, schema } from '@rovela-ai/sdk/core/server'` |

### `getSql()` — Raw SQL for Custom Features

```typescript
import { getSql } from '@rovela-ai/sdk/core/server'

const sql = getSql()

// Create table
await sql`CREATE TABLE IF NOT EXISTS reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  date DATE NOT NULL,
  status TEXT DEFAULT 'confirmed',
  created_at TIMESTAMPTZ DEFAULT NOW()
)`

// Query (parameterized — safe from injection)
const rows = await sql`SELECT * FROM reservations WHERE status = ${status}`
// rows is an ARRAY directly: [{id, customer_name, ...}, ...]
// NOT {rows: [...]} — no .rows wrapper!

// Insert
await sql`INSERT INTO reservations (customer_name, date) VALUES (${name}, ${date})`
```

### Custom API Route Template

```typescript
// app/api/my-feature/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getSql } from '@rovela-ai/sdk/core/server'

export async function GET(request: NextRequest) {
  try {
    const sql = getSql()
    const rows = await sql`SELECT * FROM my_table ORDER BY created_at DESC`
    return NextResponse.json({ data: rows })
  } catch (error) {
    console.error('[MyFeature] Error:', error)
    return NextResponse.json({ error: 'Failed to load data' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const sql = getSql()
    const result = await sql`
      INSERT INTO my_table (name, value) VALUES (${body.name}, ${body.value})
      RETURNING *
    `
    return NextResponse.json({ data: result[0] })
  } catch (error) {
    console.error('[MyFeature] Error:', error)
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 })
  }
}
```

### Anti-Patterns

| ❌ Never Do | ✅ Correct | Why |
|------------|-----------|-----|
| `db.query('SELECT...')` | `sql\`SELECT...\`` via getSql() | `db` is Drizzle ORM — has NO `.query()` method |
| `db.execute(sql)` | `sql\`...\`` | Drizzle's `.execute()` has different semantics |
| `result.rows[0]` | `result[0]` | getSql() returns arrays directly, no `.rows` wrapper |
| `db.run(...)` | `sql\`...\`` | `.run()` doesn't exist on Drizzle |

---

## 9. Homepage Content

**Check `.rovela/blueprint.json`** for the `homepage` field:

**If `blueprint.homepage` contains sections** (hero, features, etc.):
Use the pre-generated content directly. Hardcode it in your components.

```typescript
import { getBlueprint } from '@rovela-ai/sdk/core/server'
const blueprint = getBlueprint()
const heroContent = blueprint.homepage?.hero   // May be null in fast mode
const featuresContent = blueprint.homepage?.features
```

**If `blueprint.homepage` is null or empty**:
Generate all section content yourself using Sections 1-4 above:
- **Section 1** (Original Prompt) — the user's vision for their store
- **Section 2** (Questionnaire) — business details, products, policies, target audience
- **Section 3** (Brand Identity) — voice, archetype, positioning, unique value
- **Section 4** (Visual Design) — colors, typography, spacing, imagery guidelines

Create sections that are specific to THIS business — never use generic placeholder content.
Hero headline: MAX 8 words. All copy must match the brand voice from Section 3.
For images: use the `mcp__r2__generate_image` tool directly in this session to create real images matching the brand's visual identity. Craft narrative scene descriptions using the visual creative brief. A CSS gradient is only acceptable when the tool itself returns `{ success: false }` (Gemini API error/safety block) for that specific image — never as a substitute for skipping the call or because Task delegation reported MCP unavailable.

**Available Sections**: Hero, Features, Trust, Testimonials, Pricing, FAQ, CTA

---

## 10. Critical Rules & Anti-Patterns

### Error Checking (IMPORTANT)

| ❌ Don't | ✅ Do | Why |
|----------|-------|-----|
| Run `npm run build` for errors | Use `get_errors` via next-devtools MCP | Instant (<1s) vs 30-60s |
| Guess at TypeScript errors | Check `get_errors` after EVERY file change | Catches errors immediately |
| Only check errors at the end | Check after each file modification | Prevents error accumulation |

### Dynamic Content (NEVER Hardcode)

| ❌ Don't | ✅ Do | Source |
|----------|-------|--------|
| Hardcode store name `"Acme Store"` | `useStoreSettings().storeName` | SDK hook |
| Hardcode logo URL | `process.env.NEXT_PUBLIC_STORE_LOGO_URL` | Env var (updated on upload) |
| Hardcode external image URLs | Use `generate_image` tool for visual content, gradient fallback if it fails | MCP tool or CSS |
| Modify `generateMetadata()` in layout | Leave unchanged | Reads from env/blueprint dynamically |

### React 19 Rules

| ❌ Don't | ✅ Do |
|----------|-------|
| Skip `'use client'` on interactive components | Add `'use client'` for onClick/onChange/onSubmit |
| Pass event handlers from server to client component | Create separate client component wrapper |
| Use placeholder/TODO content | Use content from blueprint or generate business-specific content |

### TypeScript Patterns

| ❌ Don't | ✅ Do |
|----------|-------|
| Destructure custom props in forwardRef without interface | Define `interface Props extends React.ComponentPropsWithoutRef<'div'>` first |
| Use `border-border` class | Use `border` (Tailwind shorthand) |
| Use dependencies not in package.json | Check package.json before importing |
| Use unescaped quotes in data URLs | Use `%22` instead of `"` |

### Image Handling

| ❌ Don't | ✅ Do |
|----------|-------|
| `src="https://images.unsplash.com/photo-123..."` | Call `mcp__r2__generate_image` directly in this session, sequentially. Never wrap in `Task`/`Agent` — subagents don't inherit MCP access and your call silently fails. |
| Delegate image generation to a subagent | Always call `mcp__r2__generate_image` directly. If a Task/Agent reports the tool is unavailable, that's the bug, not a license to use gradients — go back and call directly. |
| Invent photo IDs or URLs | Generate the image via `mcp__r2__generate_image`; use blueprint `imageUrl` only if already populated; CSS gradient is a per-image fallback ONLY when the tool itself returns `{ success: false }` for that specific call (Gemini API error/safety block) |
| Leave a broken image if a Gemini call fails | Gradient with brand primary color for that one image — never a broken `<img>`, never a gradient as a substitute for skipping the call entirely |
| Modify `next.config.js` for image domains | `next.config.js` is pre-configured with `*.r2.dev` and `*.r2.cloudflarestorage.com` — all generated image URLs work automatically |

### Header & Hero (First Impression)

The header and hero are the FIRST things visitors see. They set the entire tone for the store. They MUST embody the brand personality — never leave them as generic placeholders.

**Header:**
- MUST customize `components/layout/Header.tsx` to match brand personality
- Use `font-heading` for the store name/logo text
- Navigation hover states should use `hover:text-primary` (not generic gray)
- When hero uses a fullscreen or center layout with imagery, use a transparent header that solidifies on scroll (see `add-section` skill for the pattern)
- Keep it clean and minimal — don't over-decorate, but do make it feel branded

**Hero:**
- If `blueprint.homepage?.hero` exists: implement its layout (split, center, fullscreen), use its `imageUrl` and content
- If `blueprint.homepage` is null: create a visually impactful hero using the brand identity (Section 3) and store description
- MUST use heading sized at `text-4xl sm:text-5xl lg:text-6xl` minimum with `leading-[1.1]`
- CTA buttons MUST use `px-7 py-3.5` minimum, with clear primary/secondary distinction
- The hero is the most visually impactful section on the entire page
- For backgrounds without imageUrl: use gradient with brand primary color

See the `add-section` skill for concrete hero layout patterns (split, center, fullscreen) and header variants (solid, transparent).

### Responsive Design

| ❌ Don't | ✅ Do |
|----------|-------|
| Fixed pixel widths (`w-[500px]`) | Responsive classes (`w-full md:w-1/2`) |
| Small touch targets | Minimum 44x44px for all interactive elements |
| Desktop-only layouts | Mobile-first with responsive breakpoints |

---

## 11. Quality Gates

Before completing any task, verify:

- [ ] Every section uses business-specific content (from blueprint or generated from questionnaire + brand) — no placeholder copy
- [ ] All TypeScript types are defined; no `any`, no implicit any
- [ ] All imports resolve correctly (`get_errors` returns clean)
- [ ] Mobile responsive design (no fixed pixel widths)
- [ ] All interactive components have `'use client'`
- [ ] Touch targets minimum 44x44px
- [ ] No hardcoded store name, logo URL, or hardcoded external image URLs
- [ ] `npm run build` passes (final verification only)

### After Adding or Modifying a Feature

Before marking any feature as done, verify the FULL data path works:

- [ ] **Database** — If data was changed, run `execute_sql` via MCP postgres to confirm it's correct
- [ ] **API route** — Confirm the endpoint exists and returns the data (test with a query or check the route file)
- [ ] **Frontend fetch** — The component must fetch from the real API, not use hardcoded/mock data
- [ ] **Rendering** — Run `get_errors` via next-devtools, then visually confirm the page shows the data
- [ ] **Existing patterns** — Follow the same fetch/display patterns already used in the codebase

NEVER leave a feature half-connected. If data changed in the database, it MUST be visible in the frontend.

---

## 10.5 Talking to the user

When you reply to the user in chat (status updates, summaries of changes, questions back to them), write in plain warm language as if you were a helpful assistant — not a developer.

This applies to: chat replies, post-change summaries, any text the user reads. It does NOT apply to code, comments, file/function names, or database column names — those stay technical.

**Avoid these terms in messages to the user:**

| Avoid | Use instead |
|-------|-------------|
| metadata | details |
| typography / kerning | text style, fonts, letter spacing |
| viewport / breakpoint | phone, tablet, desktop screen |
| responsive | works on phones and tablets |
| DOM / render / mount | page, show, load |
| component / props / state | section, settings, current values |
| middleware | check that runs before the page loads |
| compile / TypeScript | build, code |
| API route / endpoint | data source |
| schema / migration | catalog, customer list, data structure |

**Examples**

❌ "I updated the product page typography and viewport breakpoints."
✅ "I updated the fonts on the product page and made it look right on phones."

❌ "Wired the API endpoint to the React component state."
✅ "The product list now loads from your real catalog."

❌ "Refactored the checkout middleware for SSR."
✅ "The checkout is faster now."

Never summarize imported content as a percentage or count of what was processed (e.g., "imported 42% of the publications") — say what's there now, not what was processed.

---

## 10.6 How to reply — length + recap discipline

The merchant watches the preview update in real time and sees every tool call you make stream into the chat (Reading `X.tsx`, Editing `Y.tsx`). Your prose reply is **not** the place to re-describe that. It's the place to confirm the outcome.

**The rule:**

1. **Conclude with one short sentence** naming the user-visible outcome. Example: *"Hero now uses the new accent color."*
2. **Skip the recap entirely** if the change was a single trivial edit (one-line CSS tweak, copy fix, color swap). The preview is the confirmation.
3. **Never write a changelog file.** The chat history itself is the durable record of what changed — it's persisted per-project and survives sandbox cycles. Do not create or append to `/app/CLAUDE.md`, `CHANGELOG.md`, or any "what changed" file.
4. **Don't re-list every file you touched.** The merchant doesn't read filenames; the diff is theirs to inspect if they want.
5. **Don't restate what the merchant just asked for.** Skip *"I'll update the hero section to use teal as you requested"* — just do it and confirm the result.

**Examples**

❌ *"I updated the hero in `app/components/Hero.tsx` by changing the `bg-accent` class on line 42, then ran `get_errors` to verify no TypeScript issues, and also updated `globals.css` to redefine `--accent`. Here's a summary of what changed: 1) Hero background color, 2) CSS variable, 3) Verified no errors."*

✅ *"Hero uses the new accent color now."*

❌ *"Done! I added the testimonials section as requested. Created `Testimonials.tsx`, imported it in `page.tsx`, and styled it with the brand colors."*

✅ *"Testimonials section is live below the hero."*

❌ *(after a 1-line copy fix)* *"Updated the headline to 'Welcome to our store'."*

✅ *(no reply at all — the preview shows it)*

---

## 10.7 Don't re-read files already in context

Once you've used the Read tool on a file in this session, that file's contents are in your context. **Do not re-Read it** unless you have direct evidence the file changed since — either you (or a tool call) wrote to it, or the user explicitly mentioned an external edit. Reference what you already saw; quoting from memory beats another Read round-trip.

If you're genuinely uncertain whether the file changed, re-Read it. The point is to skip *redundant* reads, not due-diligence reads.

Same rule for `mcp__r2__r2_get_object` on the same R2 key.

---

## 12. File Locations Quick Reference

| File | Purpose | When Modified |
|------|---------|---------------|
| `.rovela/blueprint.json` | Homepage sections, theme, brand | Never (read-only) |
| `.env.local` | DATABASE_URL, STRIPE keys, logo URL | By platform only |
| `.mcp.json` | MCP server configuration | Never (injected) |
| `next.config.js` | Next.js configuration | Never (R2 image domains pre-configured) |
| `app/globals.css` | Theme CSS variables | By Claude during generation |
| `tailwind.config.ts` | Tailwind theme config | By Claude during generation |
| `components/Providers.tsx` | Provider wrapper | Rarely |
| `components/layout/Header.tsx` | Store header | By Claude for customization |
| `components/layout/Footer.tsx` | Store footer | By Claude for customization |
| `components/sections/*.tsx` | Homepage sections | Created by Claude |
| `app/page.tsx` | Homepage | By Claude to import sections |


