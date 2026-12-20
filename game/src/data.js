// THERMAL THIEF v3 — world data for Vardane Vale.
// Altitude is currency you cannot mint: there is no engine, so every metre
// comes from a named thermal or from stealing lift out of a rival's wake.
// 12 sorties, 24 named rivals, 36 named thermals, 18 refits, 20 feats.

export const HERO = { name: "YOU — MAGENTA KESTREL", wing: "#ff00a8", spine: "#ffffff", tip: "#7a004f" };

const R = (name, wing, skill, home, taunt) => ({ name, wing, skill, home, taunt });
// 24 rivals. None of them flies magenta: the hero is unmistakable at a glance.
export const RIVALS = [
  R("MARA VOSS", "#e63b2e", 0.94, "Kestrel Ridge", "Catch my wake if you can."),
  R("TOMAS REY", "#f59e0b", 0.81, "Lowmarket", "I climb so you don't have to."),
  R("INES HALVORSEN", "#0ea5e9", 0.88, "North Scar", "Cold air, colder manners."),
  R("PIOTR ZIEL", "#22c55e", 0.76, "Fenwick Flats", "Slow, steady, still above you."),
  R("AKIKO TANAKA", "#8b5cf6", 0.91, "Sable Pass", "Precision is a kind of lift."),
  R("BRUNO FERRER", "#f97316", 0.73, "Copperfields", "Big wings, bigger wake."),
  R("SASKIA LIND", "#14b8a6", 0.85, "Gullmere", "I read clouds like letters."),
  R("OMAR HADDAD", "#eab308", 0.79, "Drymouth", "The desert taught me patience."),
  R("LUCIA PRADO", "#06b6d4", 0.87, "Vineyard Steps", "Every thermal knows my name."),
  R("HENRIK AHO", "#64748b", 0.7, "Pinewatch", "Quiet wings, honest sink."),
  R("ZOFIA KRAJ", "#a3e635", 0.83, "Barley Sea", "Green means go, thief."),
  R("DIEGO SALAS", "#fb7185", 0.78, "Emberford", "Rose wings, thorn landing."),
  R("FREYA NILSEN", "#38bdf8", 0.9, "Frostgate", "I surf the edge of weather."),
  R("KASPER VANE", "#facc15", 0.74, "Sunspill", "Golden hour is my engine."),
  R("MILO PETROV", "#4ade80", 0.8, "Old Quarry", "Stone below, sky above."),
  R("ANA RUIZ", "#f472b6", 0.86, "Poppy Rows", "Pink, but never magenta."),
  R("JONAS BECK", "#60a5fa", 0.77, "Millpond", "I circle tighter than gossip."),
  R("RHEA KOSTAS", "#34d399", 0.89, "Salt Terraces", "The sea breeze owes me money."),
  R("ELIAS MOOR", "#a78bfa", 0.72, "Heather Moor", "Purple haze, honest climb."),
  R("NINA SORIN", "#fbbf24", 0.84, "Wheat Exchange", "I trade altitude like grain."),
  R("HUGO LARSEN", "#2dd4bf", 0.75, "Fjord Mouth", "Salt air lifts honest gliders."),
  R("CARMEN VEGA", "#fb923c", 0.92, "Amber Cliffs", "Second only to Mara. Barely."),
  R("OTTO WEISS", "#94a3b8", 0.68, "Glacier Tongue", "Grey wings, white knuckles."),
  R("YUKI MORI", "#818cf8", 0.88, "Cedar Hollow", "Indigo patience, sudden climb."),
];

const T = (name, x, y, strength, radius) => ({ name, x, y, strength, radius });
// 36 named thermals scattered over the vale (world metres, origin at Lowmarket strip).
export const THERMALS = [
  T("BAKERY CHIMNEY", 400, -600, 2.6, 260), T("COPPERFIELD STACK", 1500, -900, 3.4, 300),
  T("POPPY ROWS LIFT", -800, -1400, 2.2, 240), T("MILLPOND BREATH", -1600, -300, 1.9, 220),
  T("KESTREL RIDGE WAVE", 900, 700, 3.8, 340), T("GULLMERE SHORE", -2200, 900, 2.8, 300),
  T("BARLEY SEA BOIL", 2400, 300, 3.1, 320), T("OLD QUARRY KETTLE", 1900, 1600, 4.2, 280),
  T("SABLE PASS FUNNEL", -600, 1900, 3.6, 300), T("FROSTGATE EDGE", -1900, 2100, 2.4, 260),
  T("SUNSPILL PLAZA", 300, 1300, 2.9, 270), T("EMBERFORD FORGE", 2800, -1500, 4.5, 260),
  T("VINEYARD STEPS", -1300, -2100, 2.5, 280), T("DRYMOUTH MIRAGE", 3200, 900, 3.9, 310),
  T("SALT TERRACE RISE", -3000, -900, 3.0, 330), T("HEATHER MOOR HUM", -2600, 300, 2.1, 250),
  T("WHEAT EXCHANGE", 1100, -2100, 2.7, 290), T("AMBER CLIFF BOUNCE", 3600, -300, 4.0, 300),
  T("CEDAR HOLLOW PUFF", -900, 2900, 2.3, 240), T("FJORD MOUTH GUST", -3400, 1600, 3.3, 320),
  T("GLACIER TONGUE SIGH", 600, 3200, 1.8, 280), T("PINEWATCH COLUMN", 2100, 2600, 3.2, 270),
  T("FENWICK FLATS SEEP", -200, -3200, 1.7, 300), T("NORTH SCAR TEAR", -1500, 3400, 3.7, 290),
  T("LOWMARKET ROOFS", 0, 0, 2.0, 230), T("RIVERBEND STEAM", 1300, -300, 2.4, 250),
  T("HARVEST DUST DEVIL", 2600, 2100, 3.5, 240), T("CHALK PIT CHIMNEY", -2800, -1900, 3.1, 260),
  T("ORCHARD BLOSSOM LIFT", -500, -900, 2.0, 210), T("TILEWORKS KILN", 800, -1600, 3.0, 230),
  T("SHEEPFOLD WARMTH", -2100, -2600, 1.6, 240), T("LIGHTHOUSE HILL", -3700, 400, 2.9, 280),
  T("CANAL LOCK MIST", 1700, 900, 2.2, 220), T("THRESHING FLOOR", 3000, -2400, 2.8, 270),
  T("BEEHIVE MEADOW", -1200, 600, 2.1, 200), T("ANVIL CLOUD ROOT", 4200, 1500, 4.8, 360),
];

const F = (name, cost, effect, stat, delta) => ({ name, cost, effect, stat, delta });
// 18 refits, each with a real numeric effect on the flight model.
export const REFITS = [
  F("Polished Wing Skin", 120, "sink −0.08 m/s", "sink", -0.08),
  F("Longer Wingtips", 260, "sink −0.14 m/s, turn −4%", "sink", -0.14),
  F("Wake Scoop Vanes", 300, "wake steal +35%", "steal", 0.35),
  F("Thermal Whiskers", 180, "thermal radius sensed +25%", "sense", 0.25),
  F("Featherweight Seat", 150, "stall speed −2 km/h", "stall", -2),
  F("Bank Servo Trim", 220, "bank penalty −30%", "bank", -0.3),
  F("Glass Canopy", 90, "rival labels +120 m range", "labels", 120),
  F("Vario Earpiece", 110, "vario lag −60%", "vario", -0.6),
  F("Brake Petals XL", 160, "brake drag +50%", "brake", 0.5),
  F("Ridge Runner Fins", 240, "ridge lift +20%", "ridge", 0.2),
  F("Ballast Jettison", 200, "dump 40 kg: sink −0.1 for 60 s", "ballast", 40),
  F("Copper Pitot Tube", 80, "speed readout exact", "pitot", 1),
  F("Wake Ribbon Sight", 340, "shows steal zone cone", "ribbon", 1),
  F("Carbon Spar", 420, "max bank 60° → 75°", "maxbank", 15),
  F("Thermal Map Overlay", 280, "36 thermals named on map", "map", 1),
  F("Landing Skid Rails", 130, "landing grade +1 band", "skid", 1),
  F("Slipstream Paint", 380, "top speed +6 km/h", "top", 6),
  F("Kestrel Tail Fan", 460, "steal +20%, sink −0.05", "steal2", 0.2),
];

const A = (name, how, points) => ({ name, how, points });
// 20 feats.
export const FEATS = [
  A("First Theft", "Steal 50 m from any rival", 50), A("Pickpocket", "Steal 500 m in one sortie", 150),
  A("Grand Larceny", "Steal 1,500 m in one sortie", 400), A("Mara's Shadow", "Steal 300 m from Mara Voss", 300),
  A("Thermal Tourist", "Climb in 8 different thermals", 120), A("Kettle Diver", "Gain 400 m in one thermal", 200),
  A("Ring Runner", "Clear 6 rings in order", 180), A("Perfect Circuit", "Clear a sortie with no missed ring", 350),
  A("Feather Landing", "Land at under 1 m/s sink", 250), A("Greased It", "Earn an S landing grade", 300),
  A("Long Glide", "Fly 8 km without climbing", 220), A("Cloud Kisser", "Reach 2,400 m altitude", 280),
  A("Low Save", "Climb from below 120 m to above 600 m", 320), A("Wake Surfer", "Stay in a wake zone 20 s straight", 260),
  A("Banker's Hours", "Hold 45° bank for 10 s", 140), A("Speed Merchant", "Exceed 160 km/h in a dive", 160),
  A("Slow Dancer", "Thermal at under 55 km/h for 30 s", 170), A("Vale Cartographer", "Visit all 36 thermals", 500),
  A("Rival Collector", "Steal from 12 different rivals", 380), A("Champion Thief", "Finish all 12 sorties", 600),
];

const S = (name, rings, rivals, par, brief) => ({ name, rings, rivals, par, brief });
// 12 sorties: ring count, rival indices on course, par seconds.
export const SORTIES = [
  S("1 · Lowmarket Circuit", 5, [0, 1, 3], 240, "Learn the theft: tailgate Mara over the roofs."),
  S("2 · Poppy Rows Run", 6, [11, 15, 5], 260, "Low thermals, pink wings, no magenta but yours."),
  S("3 · Kestrel Ridge Wave", 6, [0, 4, 12], 250, "Ride the ridge, rob the wave-riders."),
  S("4 · Copperfield Climb", 7, [5, 21, 8], 280, "Forge lift is free; rival lift is faster."),
  S("5 · Gullmere Shore", 7, [6, 20, 17], 290, "Sea breeze and salt-terrace spirals."),
  S("6 · Barley Sea Boil", 8, [10, 19, 2], 300, "Eight rings over a boiling wheat ocean."),
  S("7 · Sable Pass Funnel", 8, [4, 23, 18], 310, "Indigo patience in a stone funnel."),
  S("8 · Emberford Forge", 9, [11, 21, 0], 320, "The strongest thermal, the proudest rivals."),
  S("9 · Frostgate Edge", 9, [12, 2, 22], 330, "Cold edge lift, grey wings, thin air."),
  S("10 · Amber Cliff Bounce", 10, [21, 7, 13], 340, "Cliff bounce and golden-hour thieves."),
  S("11 · Anvil Cloud Root", 10, [0, 21, 4], 360, "Under the anvil: 4.8 m/s or nothing."),
  S("12 · Champion's Vale", 12, [0, 21, 12, 17], 420, "Every trick you stole, against the best."),
];

export const LANDING_GRADES = [
  { grade: "S", maxSink: 0.8, label: "Feather — the strip applauds" },
  { grade: "A", maxSink: 1.4, label: "Greased — barely a bump" },
  { grade: "B", maxSink: 2.2, label: "Firm — honest arrival" },
  { grade: "C", maxSink: 3.2, label: "Heavy — skid rails earn their keep" },
  { grade: "D", maxSink: 99, label: "Arrived, technically — check the spar" },
];
