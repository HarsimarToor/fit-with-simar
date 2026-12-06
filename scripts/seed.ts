/**
 * Fills a fresh database with the starting data:
 *  - default booking settings
 *  - your services (Assessment Call, diet plan, workout plan)
 *  - sample weekly hours (every day 2–8 pm) if you haven't set any
 * It also locks every table against Supabase's public Data API.
 *
 * Safe to run more than once: it never duplicates or overwrites your data.
 * Run with: pnpm db:seed
 */
import { sql } from "drizzle-orm";
import { closeDb, getDb } from "@/db";
import { availabilityRules, services, settings } from "@/db/schema";

async function main() {
  const db = getDb();

  await db.insert(settings).values({ id: 1 }).onConflictDoNothing();
  console.log("✓ settings");

  await db
    .insert(services)
    .values([
      {
        slug: "assessment-call",
        name: "1-on-1 Assessment Call",
        description:
          "60 minutes on Google Meet: assessment of your physique and weak points, your direction (cut or build), and your questions answered.",
        pricePhp: 500,
        durationMinutes: 60,
        kind: "call",
        bookable: true,
        sortOrder: 0,
      },
      {
        slug: "diet-plan",
        name: "Personalized diet plan",
        description:
          "Meals built around your goal, the food you actually eat and your daily schedule.",
        kind: "plan",
        sortOrder: 1,
      },
      {
        slug: "workout-plan",
        name: "Personalized workout plan",
        description:
          "A program built around your goal, your equipment and how much time you have.",
        kind: "plan",
        sortOrder: 2,
      },
    ])
    .onConflictDoNothing({ target: services.slug });
  console.log("✓ services");

  const existingHours = await db.select().from(availabilityRules).limit(1);
  if (existingHours.length === 0) {
    // Sample hours so the calendar isn't empty while you build.
    // Change them in Supabase → Table Editor → availability_rules (admin page in Part 4).
    await db.insert(availabilityRules).values(
      [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
        weekday,
        startTime: "14:00",
        endTime: "20:00",
      })),
    );
    console.log("✓ sample hours: every day 14:00–20:00 (Philippine time)");
  } else {
    console.log("✓ hours already set, left unchanged");
  }

  // Row Level Security with no policies = Supabase's public API can't read or
  // write these tables. Our server connects as the table owner, so it still can.
  const tables = [
    "settings",
    "services",
    "testimonials",
    "availability_rules",
    "blocked_times",
    "clients",
    "bookings",
    "payments",
    "webhook_events",
    "user",
    "session",
    "account",
    "verification",
  ];
  for (const table of tables) {
    await db.execute(sql.raw(`alter table "${table}" enable row level security`));
  }
  console.log("✓ row level security on");
}

main()
  .then(() => console.log("Seed finished."))
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
