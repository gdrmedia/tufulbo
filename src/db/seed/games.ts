import { schema } from "../index";
import { type SeedDB, DAY, ago, at, gid, uid } from "./util";
import { SEED_USERS } from "./users";

type G = {
  slug: string;
  title: string;
  venue: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  startsAt: Date;
  format: string;
  capacity: number;
  skill: string;
  priceCents: number;
  notes: string;
  highlighted?: boolean;
  host: string;
  joined: number; // how many players (host included)
};

export const SEED_GAMES: G[] = [
  {
    slug: "parque-martin",
    title: "Juego en Parque Martin",
    venue: "Martin Weiss Park",
    address: "1100 W Illinois Ave, Dallas, TX",
    city: "dallas",
    lat: 32.7273,
    lng: -96.866,
    startsAt: at(0, 19),
    format: "5v5",
    capacity: 10,
    skill: "all",
    priceCents: 0,
    notes: "Bring a light and a dark shirt. We play on grass.",
    highlighted: true,
    host: "diego",
    joined: 8,
  },
  {
    slug: "zilker-7v7",
    title: "Austin Zilker 7v7",
    venue: "Zilker Park, Great Lawn",
    address: "2100 Barton Springs Rd, Austin, TX",
    city: "austin",
    lat: 30.2669,
    lng: -97.7729,
    startsAt: at(1, 20),
    format: "7v7",
    capacity: 14,
    skill: "intermediate",
    priceCents: 500,
    notes: "Five dollars helps pay for the cones and water.",
    host: "fulbofan87",
    joined: 11,
  },
  {
    slug: "pan-am-noche",
    title: "Noche de Fulbo en Pan Am",
    venue: "Pan Am Recreation Center",
    address: "2100 E 3rd St, Austin, TX",
    city: "austin",
    lat: 30.2582,
    lng: -97.7255,
    startsAt: at(2, 20, 30),
    format: "5v5",
    capacity: 10,
    skill: "beginner",
    priceCents: 0,
    notes: "New players are welcome. We keep it friendly.",
    host: "sofia",
    joined: 6,
  },
  {
    slug: "reverchon-sunday",
    title: "Reverchon Sunday League",
    venue: "Reverchon Park",
    address: "3505 Maple Ave, Dallas, TX",
    city: "dallas",
    lat: 32.8051,
    lng: -96.8138,
    startsAt: at(3, 10),
    format: "7v7",
    capacity: 14,
    skill: "advanced",
    priceCents: 800,
    notes: "Fast game. Please arrive 15 minutes early.",
    host: "camila",
    joined: 9,
  },
  {
    slug: "kiest-tarde",
    title: "Tarde en Kiest Park",
    venue: "Kiest Park",
    address: "3080 S Hampton Rd, Dallas, TX",
    city: "dallas",
    lat: 32.6952,
    lng: -96.8696,
    startsAt: at(1, 18, 30),
    format: "8v8",
    capacity: 16,
    skill: "all",
    priceCents: 0,
    notes: "Family friendly. Kids can watch from the shade.",
    host: "diego",
    joined: 7,
  },
  {
    slug: "hermann-pickup",
    title: "Hermann Park Pickup",
    venue: "Hermann Park, Field 3",
    address: "6001 Fannin St, Houston, TX",
    city: "houston",
    lat: 29.7194,
    lng: -95.3893,
    startsAt: at(0, 20, 30),
    format: "7v7",
    capacity: 14,
    skill: "intermediate",
    priceCents: 600,
    notes: "Lights are on until 10 PM.",
    host: "javier",
    joined: 10,
  },
  {
    slug: "memorial-houston",
    title: "Memorial Park 5v5",
    venue: "Memorial Park",
    address: "6501 Memorial Dr, Houston, TX",
    city: "houston",
    lat: 29.765,
    lng: -95.44,
    startsAt: at(2, 7, 30),
    format: "5v5",
    capacity: 10,
    skill: "all",
    priceCents: 0,
    notes: "Early game. Bring water.",
    host: "lucia",
    joined: 5,
  },
  {
    slug: "tom-bass",
    title: "Juego en Tom Bass",
    venue: "Tom Bass Regional Park",
    address: "3452 Fellows Rd, Houston, TX",
    city: "houston",
    lat: 29.5995,
    lng: -95.477,
    startsAt: at(4, 19),
    format: "11v11",
    capacity: 22,
    skill: "advanced",
    priceCents: 1000,
    notes: "Full field. We need a keeper for each side.",
    host: "javier",
    joined: 12,
  },
  {
    slug: "brackenridge",
    title: "Brackenridge Friday Night",
    venue: "Brackenridge Park",
    address: "3700 N St Mary's St, San Antonio, TX",
    city: "san-antonio",
    lat: 29.4603,
    lng: -98.4739,
    startsAt: at(2, 19, 30),
    format: "7v7",
    capacity: 14,
    skill: "intermediate",
    priceCents: 500,
    notes: "Park near the Japanese Tea Garden side.",
    host: "andres",
    joined: 8,
  },
  {
    slug: "hardberger",
    title: "Hardberger Park Mix",
    venue: "Phil Hardberger Park",
    address: "8400 NW Military Hwy, San Antonio, TX",
    city: "san-antonio",
    lat: 29.564,
    lng: -98.522,
    startsAt: at(1, 7),
    format: "5v5",
    capacity: 10,
    skill: "beginner",
    priceCents: 0,
    notes: "Slow pace. Good for new players.",
    host: "valentina",
    joined: 4,
  },
  {
    slug: "memorial-el-paso",
    title: "Fulbo en Memorial Park",
    venue: "Memorial Park",
    address: "3200 Copia St, El Paso, TX",
    city: "el-paso",
    lat: 31.787,
    lng: -106.465,
    startsAt: at(0, 21),
    format: "5v5",
    capacity: 10,
    skill: "all",
    priceCents: 0,
    notes: "Night game under the lights.",
    host: "carlos",
    joined: 7,
  },
  {
    slug: "ascarate",
    title: "Ascarate Saturday",
    venue: "Ascarate Park",
    address: "6900 Delta Dr, El Paso, TX",
    city: "el-paso",
    lat: 31.747,
    lng: -106.402,
    startsAt: at(5, 9),
    format: "7v7",
    capacity: 14,
    skill: "intermediate",
    priceCents: 400,
    notes: "Morning game. Cool air, good grass.",
    host: "isabella",
    joined: 6,
  },
];

export function seedGames(db: SeedDB) {
  db.insert(schema.games)
    .values(
      SEED_GAMES.map((g, i) => ({
        id: gid(g.slug),
        title: g.title,
        venue: g.venue,
        address: g.address,
        city: g.city,
        lat: g.lat,
        lng: g.lng,
        startsAt: g.startsAt,
        format: g.format,
        capacity: g.capacity,
        skill: g.skill,
        priceCents: g.priceCents,
        notes: g.notes,
        highlighted: g.highlighted ?? false,
        hostId: uid(g.host),
        createdAt: ago((10 - i) * DAY),
      })),
    )
    .run();

  const rows: (typeof schema.gameParticipants.$inferInsert)[] = [];
  SEED_GAMES.forEach((g, gi) => {
    const hostIdx = SEED_USERS.findIndex((u) => u.handle === g.host);
    const order = [hostIdx];
    for (let k = 1; order.length < Math.min(g.joined, SEED_USERS.length); k++) {
      const idx = (hostIdx + k * 5 + gi) % SEED_USERS.length;
      if (!order.includes(idx)) order.push(idx);
      else if (k > 40) {
        for (let j = 0; j < SEED_USERS.length && order.length < g.joined; j++) if (!order.includes(j)) order.push(j);
      }
    }
    order.forEach((ui, n) => {
      rows.push({
        gameId: gid(g.slug),
        userId: uid(SEED_USERS[ui].handle),
        joinedAt: ago((9 - gi * 0.3 - n * 0.1) * DAY),
      });
    });
  });
  db.insert(schema.gameParticipants).values(rows).run();
}
