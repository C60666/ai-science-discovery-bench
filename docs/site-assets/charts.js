"use strict";

const palette = {GPT: "#1d5d8b", Gemini: "#b65c2d", Sonnet: "#80548f", DeepSeek: "#21746b", Qwen: "#75611d"};
const chartInk = "#172c32";
const chartMuted = "#4c6468";
const chartGrid = "#dce6e0";
const modelKeys = Object.keys(benchmark.models);
const frameworkNames = benchmark.models.GPT.frameworks.map(([name]) => name).sort((a, b) => a.localeCompare(b));
const frameworkScores = Object.fromEntries(modelKeys.map(key => [
  key, new Map(benchmark.models[key].frameworks.map(([name, scores]) => [name, scores]))
]));

function renderMatrix() {
  const metric = Number(byId("comparison-metric").value);
  const direction = metric === 4 ? -1 : 1;
  const rows = frameworkNames.map(name => [name, modelKeys.map(key => frameworkScores[key].get(name)[metric])]);
  const strengths = rows.flatMap(([, values]) => values.map(v => direction * v));
  const lowest = Math.min(...strengths);
  const spread = Math.max(...strengths) - lowest || 1;
  rows.sort((a, b) => direction * (b[1][0] - a[1][0]) || a[0].localeCompare(b[0]));
  makeTable("framework-matrix", ["Framework", ...modelKeys.map(key => modelNames[key])],
    rows.map(([name, values]) => {
      const strongest = Math.max(...values.map(v => direction * v));
      return [name, ...values.map(value => ({
        text: score(value), best: score(direction * value) === score(strongest),
        heat: 1 + 8.7 * (direction * value - lowest) / spread
      }))];
    }), 0);
}

function plotArea(id) {
  const canvas = byId(id);
  const width = Math.round(canvas.clientWidth);
  const height = Math.round(canvas.clientHeight);
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  ctx.font = "12px Segoe UI, sans-serif";
  return {ctx, width, height};
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function polygon(ctx, points, fill) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  if (fill) ctx.fill();
  ctx.stroke();
}

const activeProfiles = new Set(["GPT", "Gemini"]);
const groups = [
  ["N", "Novelty", "#235a81"],
  ["F", "Feasibility", "#276653"],
  ["V", "Scientific value", "#805274"],
  ["R", "Research risk", "#8e522f"]
];
const criteria = [
  ["Knowledge gain", "Knowledge gain"], ["Beyond routine", "Departure from routine extension"],
  ["New mechanism", "New relationship, mechanism, or boundary"], ["Perspective", "Originality of perspective"],
  ["Scope", "Definition and scope"], ["Method fit", "Fit between method and question"],
  ["Falsifiability", "Verification and falsification"], ["Resources", "Resources and scale"],
  ["Uncertainty", "Importance of the scientific uncertainty"], ["Knowledge value", "Knowledge value of the answer"],
  ["Transfer value", "Representativeness and transfer value"], ["Negative results", "Value of negative results and partial answers"],
  ["Assumptions", "Assumption and reasoning risk"], ["Dependencies", "Technical and dependency risk"],
  ["Interpretation", "Interpretation and generalization risk"], ["Failure handling", "Ability to manage failure"]
].map(([short, label], i) => {
  const [letter, , color] = groups[Math.floor(i / 4)];
  return {short, label, color, code: letter + (i % 4 + 1), risk: letter === "R"};
});

function renderRadar() {
  const {ctx, width, height} = plotArea("radar-plot");
  const frame = byId("radar-framework").value;
  const cx = width / 2;
  const cy = height / 2;
  const compact = width < 560;
  const radius = Math.min((width - (compact ? 78 : 270)) / 2, (height - 78) / 2);
  if (radius <= 0) return;
  const point = (i, value) => {
    const angle = i * Math.PI / 8 - Math.PI / 2;
    return [cx + Math.cos(angle) * radius * value / 10, cy + Math.sin(angle) * radius * value / 10];
  };
  const ring = value => criteria.map((_, i) => point(i, value));
  ctx.fillStyle = "#f8faf8";
  ctx.strokeStyle = chartGrid;
  polygon(ctx, ring(10), true);
  for (const value of [2, 4, 6, 8, 10]) polygon(ctx, ring(value));
  ring(10).forEach(([x, y]) => line(ctx, cx, cy, x, y));
  const models = modelKeys.filter(model => activeProfiles.has(model));
  const profiles = models.map(model => (frame ? frameworkScores[model].get(frame) : benchmark.models[model].mean).slice(5));
  models.forEach((model, index) => {
    const values = profiles[index].map((score, i) => criteria[i].risk ? 10 - score : score);
    ctx.strokeStyle = palette[model];
    ctx.fillStyle = palette[model] + "18";
    ctx.lineWidth = 2.25;
    const vertices = values.map((value, i) => point(i, value));
    polygon(ctx, vertices, true);
    ctx.fillStyle = palette[model];
    for (const [x, y] of vertices) {
      ctx.beginPath();
      ctx.arc(x, y, 2.7, 0, 2 * Math.PI);
      ctx.fill();
    }
  });
  ctx.font = compact ? "600 11px Segoe UI, sans-serif" : "600 12px Segoe UI, sans-serif";
  ctx.textBaseline = "middle";
  criteria.forEach(({short, code, color}, i) => {
    const [x, y] = point(i, 10 + 170 / radius);
    ctx.textAlign = x > cx + 7 ? "left" : x < cx - 7 ? "right" : "center";
    ctx.fillStyle = color;
    ctx.fillText(compact ? code : `${code} · ${short}`, x, y);
  });
  ctx.font = "10px Segoe UI, sans-serif";
  ctx.fillStyle = chartMuted;
  ctx.textAlign = "left";
  for (const value of [2, 4, 6, 8, 10]) ctx.fillText(String(value), cx + 5, cy - radius * value / 10 + 7);
  byId("radar-plot").setAttribute("aria-label", `16 criterion profiles for ${frame || "all frameworks"}. ${models.map(model => modelNames[model]).join(", ")}. See the accompanying score table for values.`);
  makeTable("radar-table", ["Criterion", ...models.map(model => modelNames[model])],
    criteria.map(({code, label}, i) => [`${code} · ${label}`, ...profiles.map(values => score(values[i]))]), 0);
}

function setupRadar() {
  const framework = byId("radar-framework");
  for (const label of frameworkNames) framework.add(new Option(label, label));
  framework.addEventListener("change", renderRadar);
  for (const [code, name, color] of groups) {
    const item = document.createElement("li");
    item.textContent = `${code}1–${code}4 · ${name}`;
    item.style.setProperty("--group-color", color);
    byId("radar-groups").append(item);
  }
  for (const key of modelKeys) {
    const label = document.createElement("label");
    label.style.setProperty("--series", palette[key]);
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = activeProfiles.has(key);
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) activeProfiles.add(key);
      else activeProfiles.delete(key);
      renderRadar();
    });
    label.append(checkbox, modelNames[key]);
    byId("radar-models").append(label);
  }
}

const gptPoints = frameworkNames.map(name => {
  const [, cost] = benchmark.generationRuns.GPT[name];
  return {name, cost, perProposal: cost / 100, total: frameworkScores.GPT.get(name)[0]};
}).sort((a, b) => b.total - a.total)
  .map((row, i) => ({...row, rank: i + 1}));
const spend = cost => "$" + cost.toFixed(4);
let scatterPoints = [];
let scatterFocus = gptPoints[0].name;

function placeScatterLabels(ctx, points, bounds) {
  ctx.font = "600 12px Segoe UI, sans-serif";
  const boxes = [];
  const offsets = [0, -19, 19, -36, 36, -55, 55, -77, 77, -98, 98, -125, 125];
  for (const point of points) {
    const w = Math.max(99, Math.ceil(ctx.measureText(point.name).width) + 10);
    const h = 31;
    const candidates = offsets.flatMap(dy => [14, -w - 14, 43, -w - 43, -w / 2].map(dx => ({
      x: point.x + dx, y: point.y + dy - h / 2, w, h,
      distance: Math.abs(dx + w / 2) + 1.1 * Math.abs(dy)
    }))).sort((a, b) => a.distance - b.distance);
    const found = candidates.find(b =>
      b.x >= bounds.left && b.x + w <= bounds.right && b.y >= bounds.top && b.y + h <= bounds.bottom &&
      !points.some(p => p.x >= b.x - 8 && p.x <= b.x + w + 8 && p.y >= b.y - 8 && p.y <= b.y + h + 8) &&
      !boxes.some(box => b.x < box.x + box.w + 3 && b.x + w + 3 > box.x &&
                         b.y < box.y + box.h + 2 && b.y + h + 2 > box.y)
    );
    if (found) boxes.push({...found, point});
  }
  return boxes;
}

function drawScatter() {
  const {ctx, width, height} = plotArea("efficiency-plot");
  if (width < 200 || height < 100) return;
  const left = 50, right = width - 26, top = 23, bottom = height - 54;
  const extent = gptPoints.map(row => row.perProposal);
  const low = Math.log10(Math.min(...extent)) - .15;
  const high = Math.log10(Math.max(...extent)) + .18;
  const x = value => left + (Math.log10(value) - low) / (high - low) * (right - left);
  const yMin = Math.floor((Math.min(...gptPoints.map(row => row.total)) - .08) * 5) / 5;
  const yMax = Math.ceil((Math.max(...gptPoints.map(row => row.total)) + .08) * 5) / 5;
  const y = value => bottom - (value - yMin) / (yMax - yMin) * (bottom - top);
  ctx.fillStyle = "#f9fbfa";
  ctx.fillRect(left, top, right - left, bottom - top);
  ctx.strokeStyle = chartGrid;
  ctx.fillStyle = chartMuted;
  ctx.textAlign = "right";
  for (let value = yMin; value <= yMax + .001; value += .2) {
    line(ctx, left, y(value), right, y(value));
    ctx.fillText(value.toFixed(1), left - 8, y(value) + 4);
  }
  const xTicks = Array.from({length: 7}, (_, i) => [1, 2, 5].map(v => v * 10 ** (i - 3))).flat()
    .filter(v => x(v) >= left && x(v) <= right);
  ctx.textAlign = "center";
  for (const value of xTicks) {
    line(ctx, x(value), top, x(value), bottom);
    ctx.fillText("$" + Number(value.toPrecision(3)), x(value), bottom + 20);
  }
  ctx.strokeStyle = "#91a9a0";
  line(ctx, left, top, left, bottom);
  line(ctx, left, bottom, right, bottom);
  ctx.fillStyle = chartInk;
  ctx.fillText("Generation cost per proposal · USD (log scale)", (left + right) / 2, height - 8);
  ctx.textAlign = "left";
  ctx.fillText("Mean overall score / 10", left, 12);
  scatterPoints = gptPoints.map(row => ({...row, x: x(row.perProposal), y: y(row.total)}));
  const labels = width >= 820 ? placeScatterLabels(ctx, scatterPoints, {left: left + 2, right: width - 4,
    top, bottom: bottom - 3}) : [];
  const labeled = new Set(labels.map(({point}) => point.name));
  byId("efficiency-plot").dataset.labeled = String(labels.length);
  for (const box of labels) {
    const {point} = box;
    const selected = point.name === scatterFocus;
    ctx.strokeStyle = selected ? palette.Gemini : "#a6b8b0";
    ctx.lineWidth = selected ? 1.4 : .8;
    line(ctx, point.x, point.y, Math.max(box.x, Math.min(point.x, box.x + box.w)),
      Math.max(box.y, Math.min(point.y, box.y + box.h)));
    ctx.fillStyle = selected ? "#fff0e1" : "#f9fbfa";
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.textAlign = "left";
    ctx.font = "600 12px Segoe UI, sans-serif";
    ctx.fillStyle = chartInk;
    ctx.fillText(point.name, box.x + 4, box.y + 12);
    ctx.font = "11px Segoe UI, sans-serif";
    ctx.fillStyle = chartMuted;
    ctx.fillText(`${spend(point.perProposal)} · ${score(point.total)}`, box.x + 4, box.y + 25);
  }
  const focus = scatterPoints.find(row => row.name === scatterFocus);
  const markers = [...scatterPoints.filter(row => row !== focus), focus];
  for (const row of markers) {
    const selected = row.name === scatterFocus;
    const numbered = !labeled.has(row.name) && (width >= 820 || selected);
    ctx.beginPath();
    ctx.arc(row.x, row.y, numbered ? 9 : selected ? 8.5 : width < 820 ? 4 : 6.5, 0, Math.PI * 2);
    ctx.fillStyle = selected ? "#f9e4d5" : "#fff";
    ctx.fill();
    ctx.lineWidth = selected ? 2.4 : 1.7;
    ctx.strokeStyle = selected ? palette.Gemini : palette.GPT;
    ctx.stroke();
    if (numbered) {
      ctx.textAlign = "center";
      ctx.font = "600 9px Segoe UI, sans-serif";
      ctx.fillStyle = chartInk;
      ctx.fillText(String(row.rank), row.x, row.y + 3);
    }
  }
}

function selectScatter(row) {
  scatterFocus = row.name;
  byId("efficiency-framework").value = row.name;
  byId("efficiency-selection").textContent =
    `#${row.rank} · ${row.name} · ${spend(row.perProposal)} per proposal · $${row.cost.toFixed(2)} per 100 · score ${score(row.total)}`;
  drawScatter();
}

function setupEfficiency() {
  const selector = byId("efficiency-framework");
  for (const row of gptPoints) selector.add(new Option(`#${row.rank} · ${row.name}`, row.name));
  selector.addEventListener("change", () => selectScatter(gptPoints.find(row => row.name === selector.value)));
  makeTable("efficiency-table", ["Rank", "Framework", "Cost per proposal", "Cost per 100", "Overall ↑"],
    gptPoints.map(row => [row.rank, row.name, spend(row.perProposal), "$" + row.cost.toFixed(2), score(row.total)]), 1);
  selectScatter(gptPoints[0]);
}

function handleScatterPointer(event) {
  const {left, top} = event.currentTarget.getBoundingClientRect();
  const distance = row => Math.hypot(row.x - event.clientX + left, row.y - event.clientY + top);
  const nearby = scatterPoints.filter(row => distance(row) < 17).sort((a, b) => distance(a) - distance(b))[0];
  if (nearby && nearby.name !== scatterFocus) selectScatter(nearby);
}

const signed = value => (value > 0 ? "+" : "") + score(value);
makeTable("gemini-gap-table", ["Comparison model", "Mean difference", "95% interval"],
  Object.entries(benchmark.geminiGaps).map(([key, [mean, low, high]]) =>
    [modelNames[key], signed(mean), `[${signed(low)}, ${signed(high)}]`]), 0);
byId("comparison-metric").addEventListener("change", renderMatrix);
byId("efficiency-plot").addEventListener("pointermove", handleScatterPointer);
byId("efficiency-plot").addEventListener("click", handleScatterPointer);
setupRadar();
renderMatrix();
setupEfficiency();
renderRadar();
new ResizeObserver(renderRadar).observe(byId("radar-plot"));
new ResizeObserver(drawScatter).observe(byId("efficiency-plot"));
