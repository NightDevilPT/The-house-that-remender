// The five drawings of the child, as strokes on a sheet of 400 x 300. The page draws them as SVG, the villa as thin coloured lines on
// paper, so both always show the same picture. In the right order the tall figure comes nearer to the boy each time.
const BLUE = '#2f5f9e', BLACK = '#15110f', RED = '#a8392c', BROWN = '#6b4428', GREY = '#77706a', YELLOW = '#d9a92f', GREEN = '#4c7a45';
const line = (color, width, ...points) => ({ color, width, points }), ring = (color, width, x, y, rx, ry = rx, n = 14) => line(color, width, ...Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * 6.2832 + 0.4) * rx, y + Math.sin(i / n * 6.2832 + 0.4) * ry]));
const box = (color, width, x, y, w, h) => line(color, width, [x, y], [x + w, y + 1], [x + w - 1, y + h], [x + 1, y + h - 1], [x, y]);
const fill = (color, width, x, y, w, h, step) => line(color, width, ...Array.from({ length: Math.ceil(h / step) + 1 }, (_, i) => [x + (i % 2 ? w : 0), Math.min(y + h, y + i * step)]));
// the boy (or the player): feet at x, y
const boy = (x, y, h, c = BLUE) => [ring(BLACK, 3, x, y - h * 0.84, h * 0.15), line(BLACK, 3, [x - h * 0.06, y - h * 0.86], [x - h * 0.05, y - h * 0.85]), line(BLACK, 3, [x + h * 0.05, y - h * 0.86], [x + h * 0.06, y - h * 0.85]), line(BLACK, 2.5, [x - h * 0.05, y - h * 0.76], [x, y - h * 0.79], [x + h * 0.05, y - h * 0.76]), fill(c, 5, x - h * 0.12, y - h * 0.67, h * 0.24, h * 0.36, 5), line(c, 4, [x - h * 0.10, y - h * 0.62], [x - h * 0.27, y - h * 0.42]), line(c, 4, [x + h * 0.10, y - h * 0.62], [x + h * 0.27, y - h * 0.42]), line(BROWN, 4, [x - h * 0.07, y - h * 0.31], [x - h * 0.09, y]), line(BROWN, 4, [x + h * 0.07, y - h * 0.31], [x + h * 0.09, y])];
// the tall figure: black, no face, arms that are much too long
const tall = (x, y, h, reach = 0) => [fill(BLACK, h * 0.045 + 2, x - h * 0.055, y - h * 0.80, h * 0.11, h * 0.5, h * 0.035 + 1), fill(BLACK, h * 0.04 + 1, x - h * 0.05, y - h * 0.985, h * 0.10, h * 0.14, h * 0.03 + 1), ring(BLACK, 3, x, y - h * 0.915, h * 0.062, h * 0.085), line(BLACK, h * 0.022 + 2, [x - h * 0.04, y - h * 0.32], [x - h * 0.07, y]), line(BLACK, h * 0.022 + 2, [x + h * 0.04, y - h * 0.32], [x + h * 0.07, y]), line(BLACK, h * 0.02 + 1.5, [x - h * 0.06, y - h * 0.78], [x - h * 0.15 - reach * 0.4, y - h * 0.55], [x - h * 0.13 - reach, y - h * 0.24]), line(BLACK, h * 0.02 + 1.5, [x + h * 0.06, y - h * 0.78], [x + h * 0.15, y - h * 0.55], [x + h * 0.13, y - h * 0.22])];
const floor = y => line(GREY, 3, [8, y], [130, y + 2], [260, y - 1], [392, y + 2]);

// In the right order, from far away to very near
export const DRAWINGS = [
  // 1: the dining room. A long table is between them
  { id: 'far', strokes: [floor(262), ...boy(48, 262, 96), box(BROWN, 5, 110, 178, 196, 14), fill(BROWN, 4, 112, 181, 192, 9, 4), line(BROWN, 5, [122, 193], [120, 258]), line(BROWN, 5, [294, 193], [296, 258]), ...[142, 186, 230, 272].map(x => ring(GREY, 2.5, x, 172, 13, 5)), line(YELLOW, 3, [208, 8], [208, 44]), line(YELLOW, 4, [186, 62], [198, 44], [218, 44], [230, 62], [186, 62]), ...tall(358, 256, 92)] },
  // 2: his own room. It stands in the door
  { id: 'door', strokes: [floor(262), box(BROWN, 5, 14, 196, 128, 40), fill(BLUE, 5, 44, 201, 94, 30, 7), line(BROWN, 6, [16, 150], [15, 262]), line(BROWN, 6, [141, 190], [142, 262]), ...boy(108, 206, 86, GREEN), ...[0, 1, 2, 3, 4].map(i => box([RED, YELLOW, GREEN, BLUE, GREY][i], 2.5, 30 + i * 43, 34, 32, 24)), box(BROWN, 5, 276, 78, 92, 184), ...tall(320, 262, 142), ring(YELLOW, 4, 358, 176, 4)] },
  // 3: the stairs
  { id: 'steps', strokes: [floor(270), line(BROWN, 6, [10, 90], [42, 90], [42, 120], [76, 120], [76, 150], [110, 150], [110, 180], [144, 180], [144, 210], [178, 210], [178, 240], [212, 240], [212, 270]), line(BROWN, 4, [14, 28], [204, 194]), ...[[28, 40, 90], [92, 96, 150], [160, 155, 210]].map(([x, a, b]) => line(BROWN, 3, [x, a], [x, b])), box(GREY, 3, 330, 40, 48, 92), line(GREY, 3, [354, 40], [354, 132]), line(GREY, 3, [330, 86], [378, 86]), ...boy(184, 211, 96), ...tall(290, 270, 184, 12)] },
  // 4: at the big bed of the parents
  { id: 'bed', strokes: [floor(266), box(BROWN, 5, 24, 184, 176, 50), fill(RED, 6, 74, 190, 122, 38, 8), fill(GREY, 5, 32, 178, 36, 14, 5), fill(GREY, 5, 32, 200, 36, 14, 5), line(BLACK, 5, [24, 120], [24, 264]), line(BLACK, 5, [200, 150], [200, 264]), line(BLACK, 4, [24, 122], [60, 112], [24, 134]), box(YELLOW, 4, 52, 34, 64, 60), line(YELLOW, 3, [84, 34], [84, 94]), line(YELLOW, 3, [52, 64], [116, 64]), ...boy(246, 266, 104), ...tall(312, 268, 236, 26)] },
  // 5: somebody with a torch, and it is right behind
  { id: 'you', strokes: [floor(284), line(YELLOW, 4, [150, 190], [12, 126]), line(YELLOW, 4, [150, 194], [8, 250]), fill(YELLOW, 4, 16, 152, 70, 76, 11), ...tall(226, 286, 278), ...boy(204, 284, 150, RED), line(BLACK, 7, [170, 208], [148, 192]), line(BLACK, 7, [246, 70], [262, 120], [238, 178]), line(BLACK, 7, [206, 70], [178, 118], [190, 176]), ...[[238, 178, 1], [190, 176, -1]].flatMap(([x, y, e]) => [-1, 0, 1].map(k => line(BLACK, 3.5, [x, y], [x - e * 10 + k * 7, y + 20])))] },
];
export const drawing = id => DRAWINGS.find(d => d.id === id);

// The same picture for the villa: middle of the sheet = 0, 0. It looks along +z
export function sheetOf(q, id, w = 0.36, V) {
  const h = w * 0.75, k = w / 400, d = drawing(id); q.block(0, -h / 2, -0.002, w, h, 0.003, 'plaster', '#d8ccab', 0); let lift = 0.0006; const n = new V(0, 0, 1);
  for (const { color, width, points } of d.strokes) { lift += 0.000012; const P = points.map(([x, y]) => [(x - 200) * k, (150 - y) * k]), r = Math.max(width, 3) * k * 0.55; for (let i = 0; i < P.length - 1; i++) { const [x0, y0] = P[i], [x1, y1] = P[i + 1], l = Math.hypot(x1 - x0, y1 - y0) || 1, a = -(y1 - y0) / l * r, b = (x1 - x0) / l * r, u = (x1 - x0) / l * r * 0.6, v = (y1 - y0) / l * r * 0.6; q.quad([new V(x0 - u - a, y0 - v - b, lift), new V(x1 + u - a, y1 + v - b, lift), new V(x1 + u + a, y1 + v + b, lift), new V(x0 - u + a, y0 - v + b, lift)], n, [[x0, y0], [x1, y1], [x1, y1 + 0.01], [x0, y0 + 0.01]], 'cloth', color); } }
  return q;
}
