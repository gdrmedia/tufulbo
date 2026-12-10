import { schema } from "../index";
import { type SeedDB, DAY, MIN, ago, gid, uid } from "./util";
import { SEED_USERS } from "./users";
import { SEED_GAMES } from "./games";
import { CITIES } from "../../lib/cities";

type Room = typeof schema.chatRooms.$inferInsert;
type Msg = typeof schema.messages.$inferInsert;

export function seedChat(db: SeedDB) {
  const rooms: Room[] = [];
  const msgs: Msg[] = [];
  let n = 0;
  const say = (roomId: string, handle: string, body: string, minsAgo: number) =>
    msgs.push({ id: `msg_${++n}`, seq: n, roomId, userId: uid(handle), body, createdAt: ago(minsAgo * MIN) });

  rooms.push({ id: "r_general", type: "general", key: "general", name: "General", createdAt: ago(60 * DAY) });
  for (const c of CITIES) {
    rooms.push({ id: `r_city_${c.slug}`, type: "city", key: `city:${c.slug}`, name: c.name, createdAt: ago(60 * DAY) });
  }
  for (const g of SEED_GAMES) {
    rooms.push({ id: `r_game_${g.slug}`, type: "game", key: `game:${gid(g.slug)}`, name: g.title, createdAt: ago(9 * DAY) });
  }
  const a = uid("fulbofan87");
  const b = uid("mateo");
  const [x, y] = [a, b].sort();
  rooms.push({ id: "r_dm_1", type: "dm", key: `dm:${x}:${y}`, name: "Direct message", createdAt: ago(1 * DAY) });
  db.insert(schema.chatRooms).values(rooms).run();

  say("r_general", "mateo", "Who watched Boca and River last night?", 190);
  say("r_general", "fulbofan87", "Great game. I picked River and lost.", 175);
  say("r_general", "sofia", "Anyone know a good field near downtown Austin?", 120);
  say("r_general", "tomas", "Try Pan Am. Lights are on until 10.", 105);
  say("r_general", "diego", "Welcome to all the new players!", 40);

  say("r_city_austin", "fulbofan87", "Zilker game is tomorrow. We need 3 more.", 300);
  say("r_city_austin", "sofia", "I will bring two friends.", 280);
  say("r_city_austin", "mateo", "I can bring the bibs.", 250);
  say("r_city_dallas", "diego", "Parque Martin tonight. 8 of 10 spots filled.", 200);
  say("r_city_dallas", "camila", "I am in. See you at 7.", 190);
  say("r_city_houston", "javier", "Hermann Park lights work this week.", 400);
  say("r_city_houston", "lucia", "Good. I will join the 7v7.", 380);
  say("r_city_san-antonio", "andres", "Friday game at Brackenridge. Who is in?", 500);
  say("r_city_san-antonio", "valentina", "Count me in.", 470);
  say("r_city_el-paso", "carlos", "Night game at Memorial Park today.", 220);
  say("r_city_el-paso", "isabella", "I will be there.", 200);

  say("r_game_parque-martin", "diego", "Bring a light shirt and a dark shirt.", 360);
  say("r_game_parque-martin", "camila", "I will bring a ball too.", 340);
  say("r_game_parque-martin", "mateo", "Can I still join? Is there parking?", 150);
  say("r_game_parque-martin", "diego", "Yes. Free parking on the north side.", 140);
  say("r_game_zilker-7v7", "fulbofan87", "Five dollars each. I take cash or Venmo.", 600);
  say("r_game_zilker-7v7", "sofia", "Is it OK for intermediate players?", 580);
  say("r_game_zilker-7v7", "fulbofan87", "Yes. All welcome.", 570);
  say("r_game_hermann-pickup", "javier", "We need one more keeper.", 260);
  say("r_game_hermann-pickup", "lucia", "I can play in goal.", 240);

  say("r_dm_1", "mateo", "Hi! Is the Copa Mundial cleat still for sale?", 90);
  say("r_dm_1", "fulbofan87", "Yes. Size 10. Want to meet at Zilker?", 80);
  say("r_dm_1", "mateo", "Great. Tomorrow before the game?", 70);

  db.insert(schema.messages).values(msgs).run();

  const members: (typeof schema.chatMembers.$inferInsert)[] = [
    { roomId: "r_dm_1", userId: a },
    { roomId: "r_dm_1", userId: b },
  ];
  for (const u of SEED_USERS) members.push({ roomId: "r_general", userId: uid(u.handle) });
  db.insert(schema.chatMembers).values(members).run();
}
