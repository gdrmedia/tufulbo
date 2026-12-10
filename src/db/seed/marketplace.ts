import { schema } from "../index";
import { type SeedDB, DAY, ago, uid } from "./util";

const LISTINGS = [
  { title: "Vintage Copa Mundial Cleats", cat: "cleats", price: 6500, cond: "good", city: "austin", seller: "fulbofan87", desc: "Black leather, size 10. Soft and broken in. Great for grass.", d: 1 },
  { title: "Retro '98 Jersey", cat: "jerseys", price: 8500, cond: "like_new", city: "austin", seller: "mateo", desc: "Green retro jersey, size L. Worn two times. No tears.", d: 2 },
  { title: "Nike Phantom GX Cleats", cat: "cleats", price: 9000, cond: "like_new", city: "dallas", seller: "diego", desc: "Size 9.5. Firm ground. Played five games.", d: 3 },
  { title: "Match Ball, Size 5", cat: "balls", price: 2500, cond: "good", city: "houston", seller: "javier", desc: "Thermal bonded match ball. Holds air well.", d: 1 },
  { title: "Goalkeeper Gloves, Size 9", cat: "gloves", price: 3500, cond: "good", city: "san-antonio", seller: "andres", desc: "Strong grip. Some wear on the fingertips.", d: 4 },
  { title: "Adidas Predator Cleats", cat: "cleats", price: 5500, cond: "fair", city: "el-paso", seller: "carlos", desc: "Size 11. Used for one season. Laces are new.", d: 5 },
  { title: "Argentina Home Jersey 2022", cat: "jerseys", price: 7000, cond: "good", city: "houston", seller: "lucia", desc: "Size M. Light blue and white stripes. Clean.", d: 2 },
  { title: "Portable Goal Set (2)", cat: "other", price: 4500, cond: "good", city: "dallas", seller: "camila", desc: "Two folding goals with bags. Set up in one minute.", d: 6 },
  { title: "Training Cones and Bibs", cat: "other", price: 1500, cond: "new", city: "austin", seller: "sofia", desc: "40 cones and 14 bibs in two colors.", d: 1 },
  { title: "Youth Size 4 Ball, 3 Pack", cat: "balls", price: 3000, cond: "new", city: "san-antonio", seller: "valentina", desc: "Three size 4 balls. Never used.", d: 3 },
  { title: "Shin Guards, Adult M", cat: "other", price: 1200, cond: "like_new", city: "el-paso", seller: "isabella", desc: "Slim guards with ankle straps.", d: 7 },
  { title: "Puma Future Cleats", cat: "cleats", price: 7500, cond: "new", city: "austin", seller: "tomas", desc: "Size 10.5. Still in the box. Wrong size for me.", d: 0 },
];

export function seedMarketplace(db: SeedDB) {
  db.insert(schema.listings)
    .values(
      LISTINGS.map((l, i) => ({
        id: `l_${i + 1}`,
        sellerId: uid(l.seller),
        title: l.title,
        description: l.desc,
        category: l.cat,
        priceCents: l.price,
        condition: l.cond,
        city: l.city,
        imageUrl: null,
        sold: i === 10,
        createdAt: ago(l.d * DAY + i * 3_600_000),
      })),
    )
    .run();
}
