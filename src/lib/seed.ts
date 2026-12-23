/**
 * Initial catalog. Every name, price, size, description, note and review below was read from
 * skkyco.com on 2026-12-12 (product pages, JSON-LD and SKKY's own notes cards). Nothing is invented.
 * Stock: SKKY does not publish quantities, so "in stock" variants start untracked (stock = NULL)
 * and sold-out variants start at 0. Set real numbers from the dashboard.
 */
import type Database from "better-sqlite3";

const CDN = "/products/";
// photos from skkyco.com, stored locally as webp (public/products)
const img = (file: string, alt: string) => ({ src: CDN + file.replace(/\.(png|jpe?g)$/i, ".webp"), alt });

const PERFORMANCE =
  "our fragrances are formulated in parfum concentration for a rich, long-lasting scent experience ✨ longevity: 8–15+ hours on skin ✨ projection: 1–4 hours of noticeable projection ✨ sillage: moderate to strong ✨ on clothes: often 24+ hours and sometimes several days. please note that performance may vary depending on skin chemistry, weather, application, and fragrance notes 🤍";
const HOW_TO_APPLY =
  "apply perfume on your pulse points like wrists, neck, and behind your ears ✨ spray from a little distance and just let it dry naturally, don’t rub or you’ll ruin the scent ✨ don’t overspray — it’s a parfum, not an eau de parfum. one spray per pulse point is enough ✨ layer it with a matching lotion or body oil for a longer lasting vibe";

type SeedProduct = {
  handle: string;
  title: string;
  kind: "fragrance" | "oil" | "bundle";
  world: string | null;
  tagline: string;
  description: string;
  notes: Record<string, unknown>;
  details: Record<string, string>;
  images: { src: string; alt: string }[];
  badge?: string;
  variants: { title: string; price: number; compareAt?: number; stock: number | null; legacyId: string }[];
  reviews?: { author: string; rating: number; body: string; date: string; verified: boolean }[];
};

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    handle: "noel",
    title: "noël",
    kind: "fragrance",
    world: "noel",
    badge: "christmas limited edition",
    tagline: "body parfum · warm vanilla · roasted chestnut · fireside smoke",
    description:
      "meet noël your new christmas obsession — a creamy vanilla blend with a warm, smoky twist ✨ basically the festive feeling everyone wants to bottle 🎄 warm, cozy & a little bougie 🎁",
    notes: {
      top: ["cloves", "pink pepper", "orange blossom"],
      heart: ["chestnut", "guaiac wood", "spices"],
      base: ["vanilla", "amber", "opoponax", "musk"],
    },
    details: {
      performance: PERFORMANCE,
      when_to_wear:
        "cold nights, christmas plans & cute little dates ✨ picture this: a fur coat, mini skirt, knee-high boots, and smelling so good it’s actually unfair 🤭",
      why: "because smelling this good should be on everyone’s christmas list 🎄 your holiday main character energy. consider this your sign to smell extra good. the gift you’ll secretly want to keep for yourself. mrs noël called — she wants her scent back.",
    },
    images: [
      img("website_perfumes_images.jpg", "noël bottle with its red santa-hat cap"),
      img("IMG_5036.png", "noël body parfum notes card"),
    ],
    variants: [{ title: "mini", price: 750, stock: null, legacyId: "68887740809439" }],
  },
  {
    handle: "by-the-sea",
    title: "by the sea",
    kind: "fragrance",
    world: "sea",
    tagline: "fresh + creamy + addictive",
    description: "perfect for vanilla lovers trying to transition to a summer scent",
    notes: {
      top: ["citrus", "sparkling freshness"],
      heart: ["clean musk", "sandalwood"],
      base: ["vanilla", "soft musk", "warm woods"],
    },
    details: {
      performance: PERFORMANCE,
      when_to_wear:
        "☀️ daytime — perfect for sunny days & summer · 🏖️ beach / pool days — fresh and airy · ☕ casual days — brunch, coffee, shopping · 🌅 sunset & evenings — the vanilla becomes softer and creamier · ✈️ vacations — an effortless everyday scent. vibe: your skin, but fresher, warmer & sweeter 🤍",
      why: "it’s the perfect balance of fresh + creamy + addictive 🤍🌊 it gives you that clean, fresh feeling while the soft vanilla and musk make it warm and irresistible. it’s an easy everyday scent you’ll want to keep reaching for",
    },
    images: [
      img("9A59B868-A309-4A98-9371-EB9B8441DAFE.jpg", "by the sea 30ml bottle with aqua cap"),
      img("FullSizeRender_6bc3b550-6272-4a0e-b6d1-214405486cb9.jpg", "by the sea parfum notes card"),
      img("IMG-1878.png", "by the sea in every format: mid bottle, mini bottle, pen spray, perfume oil"),
      img("6782686C-24EA-45A4-AEC9-1E724006D0A3.png", "by the sea 50ml bottle"),
      img("FullSizeRender_a1ff5681-de17-46d2-87f3-83fdd45fc1ff.jpg", "by the sea 10ml pen spray"),
    ],
    variants: [
      { title: "10ml", price: 370, stock: null, legacyId: "51196899721439" },
      { title: "30ml", price: 550, stock: null, legacyId: "51196899754207" },
      { title: "50ml", price: 970, stock: null, legacyId: "51255117906143" },
    ],
    reviews: [{ author: "Anonymous", rating: 5, body: "Amazing", date: "2026-09-07", verified: true }],
  },
  {
    handle: "midnight-creme",
    title: "midnight crème",
    kind: "fragrance",
    world: "creme",
    tagline: "deep, feminine and daring",
    description:
      "midnight crème embodies an enchanting, ethereal essence, evoking the sophistication of a self-assured, discerning arabian woman. the alluring blend of sumptuous vanilla and sandalwood weaves together a lavish, unforgettable aroma that lingers like a whispered promise. and setting with musk this fragrance not only captivates the senses but also boosts your confidence, making every moment feel special and memorable.",
    notes: { accords: ["rose cream", "amber", "soft woods", "brown sugar", "vanilla", "soft roses"] },
    details: {
      performance: PERFORMANCE,
      how_to_apply: HOW_TO_APPLY,
      when_to_wear:
        "best worn: evening & night — dates, dinners, special occasions · fall & winter (or cool evenings year-round) · vibe: cozy, sweet, romantic, soft-glam",
      why: "midnight crème is more than a scent — it’s your fashion statement and everyday vibe. from its pretty packaging to its unforgettable fragrance, it doesn’t just finish your outfit, it expresses you. every spray is a moment and every moment becomes a memory, made for every version of you anytime, anywhere 🪽",
    },
    images: [
      img("IMG-0603.png", "midnight crème bottle with pink cap"),
      img("EE94F51F-9A5B-4DC8-8903-65E5F39D7F8A.png", "midnight crème with rose cream, amber, soft woods, brown sugar, vanilla and soft roses"),
      img("IMG-0697.png", "midnight crème"),
      img("IMG-0694.png", "midnight crème 30ml"),
      img("IMG-0259.png", "midnight crème 120ml in its pink pouch"),
      img("77899E55-3A6A-484A-B1B0-F63F685A05B8.png", "midnight crème 10ml pen spray"),
    ],
    variants: [
      { title: "5ml", price: 290, stock: 0, legacyId: "49344089358559" },
      { title: "10ml", price: 390, stock: null, legacyId: "48390244925663" },
      { title: "30ml", price: 565, stock: null, legacyId: "48390244958431" },
      { title: "120ml", price: 1350, stock: null, legacyId: "48997582209247" },
    ],
    reviews: [
      { author: "Sagda Abdelfatah", rating: 5, body: "My absolutely favourite scent!!", date: "2026-12-04", verified: true },
      { author: "Shahd Sherief", rating: 1, body: "Received a bottle that leaks 2 times", date: "2026-07-24", verified: true },
      { author: "Gameelasultan", rating: 4, body: "amazing smell bgd tohfa customer service is indescribable 10/10 only bad thing is that 30ml is rlly expensive for 750 and there isn’t a middle size between 30ml and 120ml", date: "2026-06-03", verified: true },
      { author: "Anonymous", rating: 1, body: "Bad experience", date: "2026-06-03", verified: true },
      { author: "Hannahessam", rating: 5, body: "Tohfaaaaaaaaaaaaa 10/10♥️♥️♥️♥️🥰🥰🥰🥰", date: "2026-05-10", verified: false },
      { author: "Anonymous", rating: 5, body: "Tohfa amazing quality my favvv", date: "2026-05-02", verified: false },
      { author: "Anonymous", rating: 5, body: "Super good", date: "2026-04-10", verified: false },
      { author: "Perihan Ahmed", rating: 5, body: "Looks like a dupe for Kayali vanilla 28 but more creamy and elegant", date: "2026-03-23", verified: false },
      { author: "Marinashenouda", rating: 5, body: "Tuhfa bgd super unique and the flowers on it it doesn’t smell cheap", date: "2026-03-06", verified: false },
      { author: "MARINA SHENOUDA", rating: 5, body: "Tuhfa bgd supee unique and if smells expensive", date: "2026-03-06", verified: false },
      { author: "Anonymous", rating: 5, body: "Amazing 👏🏻", date: "2026-02-27", verified: false },
    ],
  },
  {
    handle: "by-the-stars",
    title: "by the stars",
    kind: "fragrance",
    world: "stars",
    tagline: "sugary, sassy, and utterly dazzling",
    description:
      "by the stars is cheeky, cozy, and simply unforgettable. sweet vanilla dances with gentle coconut and a whisper of amber. its sugary allure pulls in anyone who adores delightful, tempting fragrances, with just enough mystery to keep you guessing!",
    notes: { accords: ["citrus neroli", "peony", "juicy fruits", "sandalwood", "amber", "musk", "creamy vanilla"] },
    details: {
      performance: PERFORMANCE,
      how_to_apply: HOW_TO_APPLY,
      when_to_wear:
        "best worn: morning & night (any moment you want to feel unforgettable) · occasions: all seasons (perfect for any time you want to feel magnetic) · vibe: sexy, playful, confident, flirty with warmth & closeness",
      why: "by the stars isn’t just a perfume — it’s your signature mood and quiet statement. from its elegant bottle to its captivating scent, it doesn’t just complete your look, it reflects who you are. every spray tells a story, and every moment becomes unforgettable — made for every version of you, anytime, anywhere ✨",
    },
    images: [
      img("F1CA17FF-D09D-4E97-86CA-055C064903EC.png", "by the stars bottle with cream cap"),
      img("503B9E50-DF42-47C0-9B19-B238319E2FEF.png", "by the stars with citrus neroli, peony, juicy fruits, sandalwood, amber, musk and creamy vanilla"),
      img("IMG-0721.png", "by the stars"),
      img("C7961301-D7E0-4DFA-8A2E-D2BAC838F7A6.png", "by the stars 30ml with its tube box"),
      img("FF03764C-56DE-40E1-BE34-2AED997293DB.jpg", "by the stars 120ml with its tube box"),
      img("IMG-0560.png", "by the stars 10ml pen spray"),
    ],
    variants: [
      { title: "5ml", price: 250, stock: 0, legacyId: "49344056819935" },
      { title: "10ml", price: 350, stock: null, legacyId: "49344640057567" },
      { title: "30ml", price: 525, stock: null, legacyId: "49344640090335" },
      { title: "120ml", price: 1300, stock: null, legacyId: "49344640123103" },
    ],
    reviews: [
      { author: "Sama Gaber", rating: 4, body: "العطر ده جميل جدًا، درجة ثباته قوية بيبقى عاللبس يوم كامل أو أكتر وبيبقى عالجلد من ٨-٩ ساعات، انتشاره بين متوسط وقوي، دخلت كذا مكان مقفول الكل شموه وسألوني عنه، أجوائه مايلة للخريف والشتاء أكتر، العيب الوحيد اللي فيه انه فيه ريحة صناعية فيه بتظهر أول ما بيترش لكن بتتلاشى تماماً بعد وقت قصير كمجمل حبيته أوي وهفضل أشتريه ،❤️", date: "2026-06-17", verified: true },
      { author: "Jana Tamer", rating: 5, body: "Both scents are incredibly good,the longevity is great and performance just perfect.", date: "2026-06-12", verified: true },
      { author: "Salma Ahmed", rating: 5, body: "I loved the scent so much bgd very feminine and brings you alot of compliments 🫶🏻🫶🏻🫶🏻", date: "2026-06-02", verified: false },
      { author: "Anonymous", rating: 5, body: "Woww", date: "2026-04-08", verified: true },
    ],
  },
  {
    handle: "by-the-sea-perfume-oil",
    title: "by the sea perfume oil",
    kind: "oil",
    world: "sea",
    tagline: "perfume oil · 6ml",
    description: "perfect for vanilla lovers trying to transition to a summer scent",
    notes: {},
    details: { performance: PERFORMANCE },
    images: [
      img("IMG-1872.png", "by the sea perfume oil"),
      img("IMG-1878.png", "by the sea in every format"),
    ],
    variants: [{ title: "6ml", price: 475, stock: null, legacyId: "51255171711199" }],
  },
  {
    handle: "by-the-stars-perfume-oil",
    title: "by the stars perfume oil",
    kind: "oil",
    world: "stars",
    tagline: "perfume oil · 6ml",
    description: "",
    notes: {},
    details: { performance: PERFORMANCE },
    images: [
      img("AA9BE400-FE28-4E90-ABF5-4330ABFEA4A3.jpg", "by the stars perfume oil"),
      img("90C8A7A4-CF34-40AE-A4F7-967708389733.png", "by the stars perfume oil"),
      img("IMG-2304.png", "by the stars perfume oil"),
    ],
    variants: [{ title: "6ml", price: 455, stock: null, legacyId: "50533079744735" }],
  },
  {
    handle: "midnight-creme-perfume-oil",
    title: "midnight crème perfume oil",
    kind: "oil",
    world: "creme",
    tagline: "perfume oil · 6ml",
    description: "",
    notes: {},
    details: { performance: PERFORMANCE },
    images: [
      img("FullSizeRender_cc68af69-8cd4-47e6-a3cc-4e768aa5c076.jpg", "midnight crème perfume oil"),
      img("IMG-0296.png", "midnight crème perfume oil"),
      img("IMG-0308.png", "midnight crème perfume oil"),
    ],
    variants: [{ title: "6ml", price: 495, stock: null, legacyId: "50533029511391" }],
  },
  {
    handle: "mini-bundle",
    title: "mini bundle",
    kind: "bundle",
    world: null,
    tagline: "midnight crème + by the stars · 30ml",
    description:
      "can’t pick just one? now you don’t have to ✨ the 30ml mini bottle bundle brings together our fan-favorite midnight crème and by the stars perfumes in perfectly portable sizes. whether you’re switching moods, going out or just feeling fancy — these two scents have got you covered. everyday ready and totally giftable 🩷",
    notes: {},
    details: { performance: PERFORMANCE },
    images: [
      img("A0E36376-AA7D-4805-AD8C-CC23C5831ADB.jpg", "mini bundle"),
      img("5585A955-462F-4107-9D03-1B7B21C4416E.jpg", "mini bundle"),
      img("IMG-8123.jpg", "mini bundle"),
      img("IMG-8124.jpg", "mini bundle"),
    ],
    variants: [{ title: "30ml", price: 1350, compareAt: 1450, stock: null, legacyId: "50485989540063" }],
  },
  {
    handle: "big-bundle",
    title: "big bundle",
    kind: "bundle",
    world: null,
    tagline: "your favorite scents · 120ml",
    description:
      "your favorite 120ml scents in one bundle, ready to keep you smelling great all day. perfect for everyday use, special moments or whenever you want to switch up your vibe. big bottles, big impact.",
    notes: {},
    details: { performance: PERFORMANCE },
    images: [
      img("49E5CE9C-0D86-4F42-BA22-812550AFF4D1.png", "big bundle"),
      img("56699500-9DFA-407E-8ABB-436D7E423681.jpg", "big bundle"),
      img("E033380E-27AB-4DCC-B883-E7BD8AFE09C7.jpg", "big bundle"),
    ],
    variants: [{ title: "120ml", price: 2550, compareAt: 2650, stock: null, legacyId: "50485990031583" }],
  },
  {
    handle: "pen-spray-bundle",
    title: "pen spray bundle",
    kind: "bundle",
    world: null,
    tagline: "both favorites · 10ml pen sprays",
    description:
      "try both of our favorite scents in one handy bundle. perfect for on-the-go, quick touch-ups, or testing new scents ✨",
    notes: {},
    details: { performance: PERFORMANCE },
    images: [
      img("1708E9E0-4BA3-4D69-BE3C-F9765AB69E2D.png", "pen spray bundle"),
      img("IMG-0707.png", "pen spray bundle"),
    ],
    variants: [{ title: "10ml", price: 640, compareAt: 740, stock: null, legacyId: "50485990064351" }],
  },
  {
    handle: "perfume-oil-bundle",
    title: "perfume oil bundle",
    kind: "bundle",
    world: null,
    tagline: "perfume oils · 6ml",
    description: "",
    notes: {},
    details: { performance: PERFORMANCE },
    images: [
      img("IMG-0329.png", "perfume oil bundle: midnight crème and by the stars perfume oils with their boxes"),
      img("5D1E199A-1932-4B94-BA60-330B2BEAF454.jpg", "perfume oil bundle"),
      img("D6ED6129-0E8D-4B0B-9B9B-9A80BC91E1E7.jpg", "perfume oil bundle"),
    ],
    variants: [{ title: "6ml", price: 800, compareAt: 950, stock: null, legacyId: "50534097322207" }],
  },
];

export function seedDatabase(db: Database.Database) {
  const insertProduct = db.prepare(
    `INSERT INTO products (handle,title,kind,world,tagline,description,notes_json,details_json,images_json,badge,sort)
     VALUES (@handle,@title,@kind,@world,@tagline,@description,@notes,@details,@images,@badge,@sort)`
  );
  const insertVariant = db.prepare(
    `INSERT INTO variants (product_id,title,price,compare_at,stock,sort,legacy_id) VALUES (?,?,?,?,?,?,?)`
  );
  const insertReview = db.prepare(
    `INSERT INTO reviews (product_id,author,rating,body,verified,status,created_at) VALUES (?,?,?,?,?, 'approved', ?)`
  );
  const tx = db.transaction(() => {
    SEED_PRODUCTS.forEach((p, i) => {
      const info = insertProduct.run({
        handle: p.handle,
        title: p.title,
        kind: p.kind,
        world: p.world,
        tagline: p.tagline,
        description: p.description,
        notes: JSON.stringify(p.notes),
        details: JSON.stringify(p.details),
        images: JSON.stringify(p.images),
        badge: p.badge ?? "",
        sort: i,
      });
      const id = Number(info.lastInsertRowid);
      p.variants.forEach((v, j) =>
        insertVariant.run(id, v.title, v.price * 100, v.compareAt ? v.compareAt * 100 : null, v.stock, j, v.legacyId)
      );
      p.reviews?.forEach((r) =>
        insertReview.run(id, r.author, r.rating, r.body, r.verified ? 1 : 0, r.date + " 12:00:00")
      );
    });

  });
  tx();
}
