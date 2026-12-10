import { schema } from "../index";
import { type SeedDB, DAY, ago, gid, uid } from "./util";

const CLIPS = [
  { title: "Top corner from outside the box", user: "mateo", game: "zilker-7v7", dur: 42, views: 1280 },
  { title: "Last minute winner at Parque Martin", user: "diego", game: "parque-martin", dur: 63, views: 940 },
  { title: "Keeper saves a penalty", user: "javier", game: "hermann-pickup", dur: 28, views: 612 },
  { title: "Nutmeg and tap in", user: "sofia", game: "pan-am-noche", dur: 19, views: 455 },
  { title: "Full match highlights, Reverchon", user: "camila", game: "reverchon-sunday", dur: 125, views: 2210 },
  { title: "Bicycle kick on the Great Lawn", user: "fulbofan87", game: "zilker-7v7", dur: 35, views: 3050 },
];

export function seedClips(db: SeedDB) {
  db.insert(schema.clips)
    .values(
      CLIPS.map((c, i) => ({
        id: `c_${i + 1}`,
        userId: uid(c.user),
        gameId: gid(c.game),
        title: c.title,
        videoUrl: null,
        durationSec: c.dur,
        views: c.views,
        posterVariant: i,
        createdAt: ago((i + 1) * 1.5 * DAY),
      })),
    )
    .run();
}
