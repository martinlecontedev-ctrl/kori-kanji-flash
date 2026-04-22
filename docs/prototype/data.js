// Kanji data + SRS state (authentic characters with accurate meanings/readings)
window.KANJI = [
  { c: "日", level: "N5", meaning: "sun, day", on: "ニチ, ジツ", kun: "ひ, -び, -か", strokes: 4, radical: "日", freq: 1 },
  { c: "月", level: "N5", meaning: "moon, month", on: "ゲツ, ガツ", kun: "つき", strokes: 4, radical: "月", freq: 23 },
  { c: "火", level: "N5", meaning: "fire", on: "カ", kun: "ひ, -び, ほ-", strokes: 4, radical: "火", freq: 334 },
  { c: "水", level: "N5", meaning: "water", on: "スイ", kun: "みず, みず-", strokes: 4, radical: "水", freq: 130 },
  { c: "木", level: "N5", meaning: "tree, wood", on: "ボク, モク", kun: "き, こ-", strokes: 4, radical: "木", freq: 317 },
  { c: "金", level: "N5", meaning: "gold, metal, money", on: "キン, コン", kun: "かね, かな-", strokes: 8, radical: "金", freq: 48 },
  { c: "土", level: "N5", meaning: "earth, soil", on: "ド, ト", kun: "つち", strokes: 3, radical: "土", freq: 194 },
  { c: "山", level: "N5", meaning: "mountain", on: "サン, セン", kun: "やま", strokes: 3, radical: "山", freq: 99 },
  { c: "川", level: "N5", meaning: "river", on: "セン", kun: "かわ, -がわ", strokes: 3, radical: "川", freq: 235 },
  { c: "田", level: "N5", meaning: "rice field", on: "デン", kun: "た, -だ", strokes: 5, radical: "田", freq: 124 },
  { c: "人", level: "N5", meaning: "person", on: "ジン, ニン", kun: "ひと, -り, -と", strokes: 2, radical: "人", freq: 5 },
  { c: "口", level: "N5", meaning: "mouth, opening", on: "コウ, ク", kun: "くち", strokes: 3, radical: "口", freq: 103 },
  { c: "心", level: "N4", meaning: "heart, mind, spirit", on: "シン", kun: "こころ, -ごころ", strokes: 4, radical: "心", freq: 139 },
  { c: "力", level: "N4", meaning: "power, strength", on: "リキ, リョク", kun: "ちから", strokes: 2, radical: "力", freq: 75 },
  { c: "道", level: "N4", meaning: "road, way, path", on: "ドウ, トウ", kun: "みち", strokes: 12, radical: "辵", freq: 90 },
  { c: "静", level: "N3", meaning: "quiet, calm", on: "セイ, ジョウ", kun: "しず-, しず.か", strokes: 14, radical: "青", freq: 721 },
  { c: "森", level: "N5", meaning: "forest", on: "シン", kun: "もり", strokes: 12, radical: "木", freq: 530 },
  { c: "海", level: "N4", meaning: "sea, ocean", on: "カイ", kun: "うみ", strokes: 9, radical: "水", freq: 232 },
  { c: "空", level: "N5", meaning: "sky, empty", on: "クウ", kun: "そら, あ.く, から", strokes: 8, radical: "穴", freq: 233 },
  { c: "雨", level: "N5", meaning: "rain", on: "ウ", kun: "あめ, あま-", strokes: 8, radical: "雨", freq: 938 },
];

// User state (normally persisted; seeded here)
window.USER = {
  name: "Akira",
  streak: 47,
  dailyGoal: 20,
  learnedToday: 12,
  dueReviews: 18,
  totalLearned: 184,
  level: "N4",
  levelProgress: { N5: 103, N4: 67, N3: 14, N2: 0, N1: 0 },
  levelTotals: { N5: 103, N4: 181, N3: 361, N2: 415, N1: 1232 },
  recent: [0, 12, 15, 14, 13, 16],
  weeklyActivity: [14, 22, 8, 31, 20, 12, 18],
};
