import { db } from "../index";
import { seedUsers } from "./users";
import { seedGames } from "./games";
import { seedPredictions } from "./predictions";
import { seedMarketplace } from "./marketplace";
import { seedClips } from "./clips";
import { seedChat } from "./chat";
import { seedTickets } from "./tickets";

// Order matters: later seeds reference users and games.
seedUsers(db);
seedGames(db);
seedPredictions(db);
seedMarketplace(db);
seedClips(db);
seedChat(db);
seedTickets(db);

console.log("Seed done.");
