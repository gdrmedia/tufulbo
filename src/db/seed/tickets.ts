import { schema } from "../index";
import { type SeedDB, DAY, ago, fromNow, uid } from "./util";
import { SEED_USERS } from "./users";

export function seedTickets(db: SeedDB) {
  db.insert(schema.giveaways)
    .values({
      id: "gw_current",
      title: "Win Match Tickets",
      prize: "2 tickets to a Texas soccer match",
      startsAt: ago(9 * DAY),
      endsAt: fromNow(21 * DAY),
      active: true,
    })
    .run();

  // Everyone has 1 free entry from joining.
  const entries: (typeof schema.giveawayEntries.$inferInsert)[] = SEED_USERS.map((u, i) => ({
    id: `e_signup_${u.handle}`,
    giveawayId: "gw_current",
    userId: uid(u.handle),
    source: "signup",
    createdAt: ago((9 - i * 0.5) * DAY),
  }));

  // Referrals: FulboFan87 invited 4 people, Mateo invited 2, Diego 1.
  const refs: [string, string][] = [
    ["fulbofan87", "sofia"],
    ["fulbofan87", "tomas"],
    ["fulbofan87", "diego"],
    ["fulbofan87", "javier"],
    ["mateo", "lucia"],
    ["mateo", "andres"],
    ["diego", "camila"],
  ];
  const referrals: (typeof schema.referrals.$inferInsert)[] = [];
  refs.forEach(([from, to], i) => {
    referrals.push({ id: `ref_${i + 1}`, referrerId: uid(from), referredId: uid(to), createdAt: ago((8 - i) * DAY) });
    entries.push({
      id: `e_ref_${i + 1}`,
      giveawayId: "gw_current",
      userId: uid(from),
      source: "referral",
      referredUserId: uid(to),
      createdAt: ago((8 - i) * DAY),
    });
  });
  db.insert(schema.referrals).values(referrals).run();
  db.insert(schema.giveawayEntries).values(entries).run();
}
