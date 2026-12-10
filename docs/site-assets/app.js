"use strict";

const benchmark = window.BENCHMARK;
const modelNames = {
  GPT: "GPT-6.2 Sol",
  Gemini: "Gemini 4 Neon",
  Sonnet: "Claude Sonnet 5.5",
  DeepSeek: "DeepSeek V4.1 Flash",
  Qwen: "Qwen3.6-27B"
};
const scoreNames = ["Overall ↑", "Novelty ↑", "Feasibility ↑", "Value ↑", "Risk ↓"];
const disciplineNames = ["CS", "Math", "Physics", "Chemistry"];
const byId = id => document.getElementById(id);
const score = value => value.toFixed(3);

function makeTable(target, headings, rows, rowHeader) {
  const table = document.createElement("table");
  const head = table.createTHead().insertRow();
  headings.forEach((label, index) => {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = label;
    if (index === rowHeader) cell.className = "text";
    head.append(cell);
  });
  const body = table.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    values.forEach((value, index) => {
      const cell = document.createElement(index === rowHeader ? "th" : "td");
      if (index === rowHeader) cell.scope = "row";
      cell.textContent = value.text ?? value;
      if (value.best) cell.classList.add("best");
      if (value.heat !== undefined) {
        cell.classList.add("heat");
        cell.style.background = `hsl(157 35% ${100 - value.heat * 4.5}%)`;
      }
      row.append(cell);
    });
  }
  byId(target).replaceChildren(table);
}

function highlighted(values, best) {
  return values.map((value, index) => ({ text: score(value), best: score(value) === score(best[index]) }));
}

function bestScores(vectors) {
  return scoreNames.map((_, index) => {
    const values = vectors.map(values => values[index]);
    return index === 4 ? Math.min(...values) : Math.max(...values);
  });
}

function renderModelOverview() {
  byId("model-overview").innerHTML = Object.entries(benchmark.models).map(([key, {mean}]) =>
    `<div class="model-row"><span>${modelNames[key]}</span><strong>${score(mean[0])}</strong>
      <span class="track" aria-hidden="true"><span style="width:${mean[0] * 10}%"></span></span></div>`
  ).join("");
}

function renderReviewChart() {
  const names = { Novelty: "Novelty", Feasibility: "Feasibility", Value: "Scientific value", Risk: "Research risk", Total: "Overall" };
  byId("review-chart").innerHTML = benchmark.review.map(([key, n, deepseek, gpt]) => {
    const bars = [[deepseek, "deepseek", modelNames.DeepSeek], [gpt, "gpt", modelNames.GPT]].map(([value, cls, name]) =>
      `<div class="review-bar ${cls}" aria-label="${name}: ${value.toFixed(1)} percent"><span class="track" aria-hidden="true">
        <span style="width:${value}%"></span></span><span aria-hidden="true">${value.toFixed(1)}%</span></div>`
    ).join("");
    return `<div class="review-row"><div class="review-label">${names[key]} <small>n = ${n}</small></div><div>${bars}</div></div>`;
  }).join("");
}

function renderIntervals(frameworks) {
  const rows = frameworks.slice(0, 8);
  const min = Math.floor(Math.min(...rows.map(([, , interval]) => interval[0])) * 2) / 2;
  const max = Math.ceil(Math.max(...rows.map(([, , interval]) => interval[1])) * 2) / 2;
  const position = value => (value - min) * 100 / (max - min);
  const root = byId("interval-chart");
  root.replaceChildren();
  for (const [name, means, [low, high]] of rows) {
    const row = document.createElement("div");
    row.className = "interval-row";
    const label = document.createElement("span");
    const value = document.createElement("span");
    const track = document.createElement("span");
    const range = document.createElement("span");
    const point = document.createElement("span");
    label.textContent = name;
    value.textContent = score(means[0]);
    value.title = `95% confidence interval: ${score(low)} to ${score(high)}`;
    value.setAttribute("aria-label", `Mean ${score(means[0])}. ${value.title}`);
    track.className = "interval-track";
    track.setAttribute("aria-hidden", "true");
    range.className = "interval-range";
    point.className = "interval-point";
    range.style.left = `${position(low)}%`;
    range.style.width = `${position(high) - position(low)}%`;
    point.style.left = `${position(means[0])}%`;
    track.append(range, point);
    row.append(label, track, value);
    root.append(row);
  }
  const axis = document.createElement("p");
  axis.className = "interval-axis";
  axis.textContent = `Displayed scale · ${min.toFixed(1)}–${max.toFixed(1)}`;
  root.append(axis);
}

function renderResults() {
  const selectedModel = byId("model-select").value;
  const metric = Number(byId("metric-select").value);
  const direction = metric === 4 ? 1 : -1;
  const rows = [...benchmark.models[selectedModel].frameworks].sort((a, b) =>
    direction * (a[1][metric] - b[1][metric]) || b[1][0] - a[1][0] || a[0].localeCompare(b[0])
  );
  const best = bestScores(rows.map(([, values]) => values));
  makeTable("ranking-table", ["Rank", "Framework", ...scoreNames],
    rows.map(([name, values], i) => [i + 1, name, ...highlighted(values.slice(0, 5), best)]), 1);
  makeTable("domain-heatmap", ["Framework", ...disciplineNames],
    rows.map(([name, , , domains]) => [name, ...domains.map(value => ({text: score(value), heat: value}))]), 0);
  renderIntervals(rows);
}

const iris = Object.entries(benchmark.models).map(([key, entry]) =>
  [modelNames[key], entry.frameworks.find(([name]) => name === "IRIS")[1]]
);
const irisBest = bestScores(iris.map(([, values]) => values));
makeTable("iris-table", ["Generator", ...scoreNames],
  iris.map(([name, values]) => [name, ...highlighted(values.slice(0, 5), irisBest)]), 0);
const generators = Object.entries(benchmark.models).sort((a, b) => b[1].mean[0] - a[1].mean[0]);
const generatorBest = bestScores(generators.map(([, entry]) => entry.mean));
makeTable("generator-table", ["Generator", ...scoreNames],
  generators.map(([name, entry]) => [modelNames[name], ...highlighted(entry.mean.slice(0, 5), generatorBest)]), 0);
byId("matched-count").textContent = benchmark.matchedCells.toLocaleString("en-US");
renderModelOverview();
renderReviewChart();
renderResults();
byId("model-select").addEventListener("change", renderResults);
byId("metric-select").addEventListener("change", renderResults);
