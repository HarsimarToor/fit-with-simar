/**
 * All the words, numbers and links on the public site live here.
 * Change them in this one file instead of hunting through components.
 *
 * Anything marked TODO still needs your real value.
 *
 * Prices, the call's name, your plans and client results are NOT here: you
 * edit those in the admin (Services & prices, Client results), and the
 * site reads them from the database.
 */

export type Milestone = { label: string; weightKg?: number; text: string };
export type Faq = { question: string; answer: string };
export type StoryPhoto = { src: string; caption: string };

export type SiteConfig = {
  name: string;
  coach: string;
  url: string;
  description: string;
  /** Where every "Book a call" button goes. Part 1: Facebook Messenger. Part 2: "/book". */
  booking: { href: string; external: boolean; label: string };
  transformation: {
    startKg: number;
    nowKg: number;
    duration: string;
    photos: { before: StoryPhoto[]; after: StoryPhoto[] };
  };
  milestones: Milestone[];
  call: {
    platform: string;
    covers: string[];
    notIncluded: string[];
  };
  trackIt: { pricePhp: number; href: string | null; features: string[] };
  faq: Faq[];
  contact: { facebook: string; tiktok: string; email: string };
  policies: { rescheduleHours: number; refundHours: number };
};

function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  // Vercel sets this automatically on production deployments.
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

export const site: SiteConfig = {
  name: "Fit with Simar",
  coach: "Simar",
  url: siteUrl(),
  description:
    "Online 1-on-1 fitness coaching with Simar. Book a 60-minute Assessment Call on Google Meet and find out exactly what your body needs next.",

  booking: {
    href: "/book",
    external: false,
    label: "Book a call",
  },

  transformation: {
    startKg: 55,
    nowKg: 75,
    duration: "about 2 years",
    photos: {
      before: [
        { src: "/images/before-4.jpg", caption: "skinny fat" },
        { src: "/images/before-1.jpg", caption: "low confidence" },
        { src: "/images/before-2.jpg", caption: "no muscle mass" },
      ],
      after: [
        { src: "/images/after-3.jpg", caption: "lean and muscular" },
        { src: "/images/after-1.jpg", caption: "confident in my skin" },
        { src: "/images/after-2.jpg", caption: "decent muscle mass" },
      ],
    },
  },

  // TODO: rewrite these in your own words.
  milestones: [
    {
      label: "The start",
      weightKg: 55,
      text: "Skinny fat, training without a plan and eating far less than I thought.",
    },
    {
      label: "What changed",
      text: "I started tracking my food, eating enough to grow and adding weight to the bar every week.",
    },
    {
      label: "Today",
      weightKg: 75,
      text: "20 kg heavier and much stronger. Now I coach others to do the same, faster.",
    },
  ],

  call: {
    platform: "Google Meet",
    covers: [
      "A look at where you are now: your build, posture and weak points",
      "Your goal made clear: build muscle, lose fat, or both",
      "What's been holding your progress back",
      "Your questions answered, for as long as the hour allows",
    ],
    notIncluded: [
      "A full diet plan or workout plan (those are separate services)",
    ],
  },

  trackIt: {
    pricePhp: 500,
    href: null, // TODO: TRACK IT's sign-up link, once it's live
    features: [
      "Log food in seconds, or scan a nutrition label",
      "Water, bodyweight and workouts in one place",
      "Daily streaks that keep you consistent",
      "Your coach can see your progress between calls",
    ],
  },

  faq: [
    {
      question: "What happens in the Assessment Call?",
      answer:
        "We spend 60 minutes on Google Meet. I look at where you are now, find your weak points, help you decide whether to build muscle or lose fat first, and answer your questions.",
    },
    {
      question: "Will I get a diet or workout plan in the call?",
      answer:
        "No. The call is an assessment and Q&A. If you want a personalized diet or workout plan afterwards, I'll explain the options and prices at the end of the call.",
    },
    {
      question: "How do I pay?",
      answer:
        "The call is ₱500, paid by GCash, Maya or card when you book. Your slot is confirmed once payment is received.",
    },
    {
      question: "Can I reschedule or get a refund?",
      answer:
        "Yes, up to 12 hours before your call you can reschedule for free or cancel for a full refund. Later than that, the booking can't be refunded.",
    },
    {
      question: "Do I need to be in Davao?",
      answer:
        "No. Every call is online on Google Meet, so you can join from anywhere with a phone or laptop.",
    },
    {
      question: "What should I prepare?",
      answer:
        "Your current weight, what you eat on a normal day, how often you train, and any questions. Photos are optional but help me assess you better.",
    },
  ],

  contact: {
    facebook: "https://www.facebook.com/harsimar.singh.395454/", // TODO
    tiktok: "https://www.tiktok.com/@cmrtoor", // TODO
    email: "itsharsimartoor@gmail.com",
  },

  policies: { rescheduleHours: 12, refundHours: 12 },
};
