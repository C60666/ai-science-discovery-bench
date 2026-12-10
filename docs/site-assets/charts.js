"use strict";

const palette = {GPT: "#126159", Gemini: "#2767aa", Sonnet: "#ad472a", DeepSeek: "#7557a5", Qwen: "#75611d"};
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

const activeProfiles = new Set(["GPT", "Gemini", "Sonnet"]);

function renderRadar() {
  const {ctx, width, height} = plotArea("radar-plot");
  const frame = byId("radar-framework").value;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min((width - 144) / 2, (height - 58) / 2);
  if (radius <= 0) return;
  const point = (i, value) => {
    const angle = i * Math.PI / 2 - Math.PI / 2;
    return [cx + Math.cos(angle) * radius * value / 10, cy + Math.sin(angle) * radius * value / 10];
  };
  const ring = value => Array.from({length:4}, (_, i) => point(i, value));
  ctx.strokeStyle = chartGrid;
  for (const value of [2, 4, 6, 8, 10]) polygon(ctx, ring(value));
  ring(10).forEach(([x, y]) => line(ctx, cx, cy, x, y));
  const profiles = [];
  for (const model of activeProfiles) {
    const [, novelty, feasible, value, risk] = frame ? frameworkScores[model].get(frame) : benchmark.models[model].mean;
    const values = [novelty, feasible, value, 10 - risk];
    ctx.strokeStyle = palette[model];
    ctx.fillStyle = palette[model] + "12";
    ctx.lineWidth = 2;
    polygon(ctx, values.map((number, i) => point(i, number)), true);
    profiles.push(`${modelNames[model]}: novelty ${score(novelty)}, feasibility ${score(feasible)}, scientific value ${score(value)}, risk control ${score(10-risk)}.`);
  }
  ctx.fillStyle = chartInk;
  ctx.textAlign = "center";
  ctx.fillText("Novelty", cx, cy - radius - 10);
  ctx.fillText("Scientific value", cx, cy + radius + 19);
  ctx.textAlign = "left";
  ctx.fillText("Feasibility", cx + radius + 7, cy + 4);
  ctx.textAlign = "right";
  ctx.fillText("10 − risk", cx - radius - 7, cy + 4);
  ctx.font = "10px Segoe UI, sans-serif";
  ctx.fillStyle = chartMuted;
  ctx.textAlign = "left";
  for (const value of [2, 4, 6, 8, 10]) ctx.fillText(String(value), cx + 4, cy - radius * value / 10 + 10);
  byId("radar-plot").setAttribute("aria-label", `Score profiles for ${frame || "all frameworks"}. ${profiles.join(" ")}`);
}

function setupRadar() {
  const framework = byId("radar-framework");
  for (const label of frameworkNames) framework.add(new Option(label, label));
  framework.addEventListener("change", renderRadar);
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

const runs = Object.keys(benchmark.generationRuns);
const axisDescriptions = ["Active runtime · minutes (log scale)", "Generation cost · USD (log scale)"];
let scatterPoints = [];
let scatterFocus = "";

function generationPoints() {
  const fixed = byId("efficiency-fixed").value;
  const withinModel = byId("efficiency-view").value === "frameworks";
  return (withinModel ? frameworkNames.map(name => [fixed, name]) : runs.map(model => [model, fixed]))
    .map(([model, name]) => ({id: model + "/" + name, model, name, label: withinModel ? name : modelNames[model],
      inputs: benchmark.generationRuns[model][name], total: frameworkScores[model].get(name)[0]}));
}

function drawScatter(rows) {
  const {ctx, width, height} = plotArea("efficiency-plot");
  if (width < 200 || height < 100) return;
  const metric = Number(byId("efficiency-x").value);
  const left = 52, right = width - 26, top = 22, bottom = height - 56;
  const extent = rows.map(row => row.inputs[metric]);
  const low = Math.log10(Math.min(...extent)) - .12;
  const high = Math.log10(Math.max(...extent)) + .12;
  const x = value => left + (Math.log10(value) - low) / (high - low) * (right - left);
  const yMin = Math.floor((Math.min(...rows.map(row => row.total)) - .08) * 5) / 5;
  const yMax = Math.ceil((Math.max(...rows.map(row => row.total)) + .08) * 5) / 5;
  const y = value => bottom - (value - yMin) / (yMax - yMin) * (bottom - top);
  ctx.strokeStyle = chartGrid;
  ctx.fillStyle = chartMuted;
  const yStep = (yMax - yMin) > 1.2 ? .4 : .2;
  ctx.textAlign = "right";
  for (let value = yMin; value <= yMax + .001; value += yStep) {
    line(ctx, left, y(value), right, y(value));
    ctx.fillText(value.toFixed(1), left - 8, y(value) + 4);
  }
  const xTicks = Array.from({length: 7}, (_, i) => [1, 2, 5].map(v => v * 10 ** (i - 3))).flat()
    .filter(v => x(v) >= left && x(v) <= right);
  ctx.textAlign = "center";
  for (const value of xTicks) {
    line(ctx, x(value), top, x(value), bottom);
    ctx.fillText(metric === 1 ? "$" + Number(value.toPrecision(3)) : Number(value.toPrecision(3)), x(value), bottom + 20);
  }
  ctx.strokeStyle = "#91a9a0";
  line(ctx, left, top, left, bottom);
  line(ctx, left, bottom, right, bottom);
  ctx.fillStyle = chartInk;
  ctx.fillText(axisDescriptions[metric], (left + right) / 2, height - 8);
  ctx.textAlign = "left";
  ctx.fillText("Mean overall score / 10", left, 12);
  scatterPoints = rows.map(row => ({...row, x: x(row.inputs[metric]), y: y(row.total)}));
  for (const row of scatterPoints) {
    ctx.beginPath();
    ctx.arc(row.x, row.y, row.id === scatterFocus ? 8 : 5.5, 0, Math.PI * 2);
    ctx.fillStyle = palette[row.model];
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#fff";
    ctx.stroke();
  }
  const selected = scatterPoints.find(row => row.id === scatterFocus);
  if (selected) {
    const dx = selected.x < right - 135 ? 11 : -11;
    ctx.textAlign = dx > 0 ? "left" : "right";
    ctx.fillStyle = chartInk;
    ctx.fillText(selected.label, selected.x + dx, selected.y - 9);
  }
}

function selectScatter(row) {
  scatterFocus = row.id;
  byId("efficiency-selection").textContent =
    `${row.label} · ${row.inputs[0].toFixed(1)} min · $${row.inputs[1].toFixed(2)} · score ${score(row.total)}`;
  drawScatter(generationPoints());
}

function renderEfficiency() {
  const rows = generationPoints().sort((a, b) => b.total - a.total);
  makeTable("efficiency-table", ["Run", "Runtime (min)", "API cost (USD)", "Overall ↑"],
    rows.map(row => [row.label, row.inputs[0].toFixed(1), "$" + row.inputs[1].toFixed(2), score(row.total)]), 0);
  selectScatter(rows[0]);
}

function configureEfficiencyView() {
  const withinModel = byId("efficiency-view").value === "frameworks";
  const fixed = byId("efficiency-fixed");
  const choices = withinModel ? runs : frameworkNames;
  fixed.replaceChildren(...choices.map(key => new Option(withinModel ? modelNames[key] : key, key)));
  fixed.value = withinModel ? "Gemini" : "IRIS";
  byId("efficiency-fixed-label").textContent = withinModel ? "Generator" : "Framework";
  renderEfficiency();
}

function handleScatterPointer(event) {
  const {left, top} = event.currentTarget.getBoundingClientRect();
  const distance = row => Math.hypot(row.x - event.clientX + left, row.y - event.clientY + top);
  const nearby = scatterPoints.filter(row => distance(row) < 17).sort((a, b) => distance(a) - distance(b))[0];
  if (nearby && nearby.id !== scatterFocus) selectScatter(nearby);
}

const signed = value => (value > 0 ? "+" : "") + score(value);
makeTable("gemini-gap-table", ["Comparison model", "Mean difference", "95% interval"],
  Object.entries(benchmark.geminiGaps).map(([key, [mean, low, high]]) =>
    [modelNames[key], signed(mean), `[${signed(low)}, ${signed(high)}]`]), 0);
byId("comparison-metric").addEventListener("change", renderMatrix);
byId("efficiency-view").addEventListener("change", configureEfficiencyView);
byId("efficiency-fixed").addEventListener("change", renderEfficiency);
byId("efficiency-x").addEventListener("change", renderEfficiency);
byId("efficiency-plot").addEventListener("pointermove", handleScatterPointer);
byId("efficiency-plot").addEventListener("click", handleScatterPointer);
setupRadar();
renderMatrix();
configureEfficiencyView();
renderRadar();
new ResizeObserver(renderRadar).observe(byId("radar-plot"));
new ResizeObserver(() => drawScatter(generationPoints())).observe(byId("efficiency-plot"));
