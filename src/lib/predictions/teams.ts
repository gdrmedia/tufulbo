export type Club = { name: string; code: string; c1: string; c2: string };
export type LeagueDef = { league: string; weight: number; clubs: Club[] };

// Generated badge colors only. No real crests or logos.
export const LEAGUES: LeagueDef[] = [
  {
    league: "Liga Profesional",
    weight: 30,
    clubs: [
      { name: "Boca Juniors", code: "BJ", c1: "#103f91", c2: "#f7c600" },
      { name: "River Plate", code: "RP", c1: "#e30613", c2: "#ffffff" },
      { name: "Racing Club", code: "RC", c1: "#6cb4ee", c2: "#ffffff" },
      { name: "Independiente", code: "CAI", c1: "#d7141a", c2: "#ffffff" },
      { name: "San Lorenzo", code: "SL", c1: "#1a2b6d", c2: "#c8102e" },
      { name: "Velez", code: "VS", c1: "#ffffff", c2: "#0b3a8c" },
      { name: "Estudiantes", code: "EST", c1: "#d7141a", c2: "#ffffff" },
      { name: "Lanus", code: "LAN", c1: "#7a1f2b", c2: "#ffffff" },
      { name: "Talleres", code: "TAL", c1: "#14246b", c2: "#ffffff" },
      { name: "Rosario Central", code: "ROS", c1: "#f2c800", c2: "#1d3f8f" },
    ],
  },
  {
    league: "Liga MX",
    weight: 30,
    clubs: [
      { name: "Club America", code: "AME", c1: "#ffd200", c2: "#0a2a66" },
      { name: "Chivas", code: "CHI", c1: "#c8102e", c2: "#ffffff" },
      { name: "Tigres", code: "TIG", c1: "#f7a600", c2: "#0a2a66" },
      { name: "Cruz Azul", code: "CAZ", c1: "#1d4fa3", c2: "#ffffff" },
      { name: "Monterrey", code: "MTY", c1: "#0a2a66", c2: "#ffffff" },
      { name: "Pumas", code: "PUM", c1: "#c9a227", c2: "#0a2a66" },
      { name: "Toluca", code: "TOL", c1: "#c8102e", c2: "#ffffff" },
      { name: "Santos Laguna", code: "SAN", c1: "#1a8a4a", c2: "#ffffff" },
    ],
  },
  {
    league: "MLS",
    weight: 24,
    clubs: [
      { name: "Austin FC", code: "ATX", c1: "#00b140", c2: "#111111" },
      { name: "FC Dallas", code: "FCD", c1: "#c8102e", c2: "#1f3a8a" },
      { name: "Houston Dynamo", code: "HOU", c1: "#ff6b00", c2: "#101820" },
      { name: "San Jose Quakes", code: "SJ", c1: "#0067b1", c2: "#111111" },
      { name: "Inter Miami", code: "MIA", c1: "#f7b5cd", c2: "#111111" },
      { name: "LA Galaxy", code: "LAG", c1: "#0a2a66", c2: "#f2c800" },
      { name: "Seattle Sounders", code: "SEA", c1: "#5d9741", c2: "#1d3f8f" },
      { name: "Atlanta United", code: "ATL", c1: "#a4122a", c2: "#111111" },
    ],
  },
  {
    league: "Premier League",
    weight: 9,
    clubs: [
      { name: "Arsenal", code: "ARS", c1: "#d7141a", c2: "#ffffff" },
      { name: "Liverpool", code: "LIV", c1: "#c8102e", c2: "#f2c800" },
      { name: "Manchester City", code: "MCI", c1: "#6cb4ee", c2: "#ffffff" },
      { name: "Chelsea", code: "CHE", c1: "#1d3f8f", c2: "#ffffff" },
      { name: "Tottenham", code: "TOT", c1: "#ffffff", c2: "#14246b" },
      { name: "Manchester United", code: "MUN", c1: "#c8102e", c2: "#111111" },
    ],
  },
  {
    league: "La Liga",
    weight: 7,
    clubs: [
      { name: "Real Madrid", code: "RMA", c1: "#ffffff", c2: "#c9a227" },
      { name: "Barcelona", code: "BAR", c1: "#a50044", c2: "#004d98" },
      { name: "Atletico Madrid", code: "ATM", c1: "#c8102e", c2: "#1d3f8f" },
      { name: "Sevilla", code: "SEV", c1: "#ffffff", c2: "#d7141a" },
    ],
  },
];
