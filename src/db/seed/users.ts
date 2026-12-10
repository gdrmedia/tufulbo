import { schema } from "../index";
import { type SeedDB, DAY, ago, uid } from "./util";

export const SEED_USERS = [
  { handle: "fulbofan87", displayName: "FulboFan87", city: "austin", color: "#16a34a" },
  { handle: "mateo", displayName: "Mateo Ruiz", city: "austin", color: "#0ea5e9" },
  { handle: "sofia", displayName: "Sofia Herrera", city: "austin", color: "#ec4899" },
  { handle: "diego", displayName: "Diego Morales", city: "dallas", color: "#f59e0b" },
  { handle: "camila", displayName: "Camila Torres", city: "dallas", color: "#8b5cf6" },
  { handle: "javier", displayName: "Javier Castillo", city: "houston", color: "#ef4444" },
  { handle: "lucia", displayName: "Lucia Mendez", city: "houston", color: "#14b8a6" },
  { handle: "andres", displayName: "Andres Vega", city: "san-antonio", color: "#f97316" },
  { handle: "valentina", displayName: "Valentina Cruz", city: "san-antonio", color: "#0ea5e9" },
  { handle: "carlos", displayName: "Carlos Ortega", city: "el-paso", color: "#16a34a" },
  { handle: "isabella", displayName: "Isabella Rios", city: "el-paso", color: "#8b5cf6" },
  { handle: "tomas", displayName: "Tomas Benitez", city: "austin", color: "#ef4444" },
] as const;

export function seedUsers(db: SeedDB) {
  db.insert(schema.users)
    .values(
      SEED_USERS.map((u, i) => ({
        id: uid(u.handle),
        handle: u.handle,
        displayName: u.displayName,
        city: u.city,
        avatarColor: u.color,
        referralCode: u.handle,
        createdAt: ago((60 - i * 4) * DAY),
      })),
    )
    .run();
}
