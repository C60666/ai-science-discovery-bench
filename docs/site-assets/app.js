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

function renderReviewChart() {
  const names = { Novelty: "Novelty", Feasibility: "Feasibility", Value: "Scientific value", Risk: "Research risk", Total: "Overall" };
  byId("review-criterion-count").textContent = benchmark.reviewCoverage.items.toLocaleString("en-US");
  byId("review-total-count").textContent = benchmark.reviewCoverage.totals;
  byId("review-chart").innerHTML = benchmark.review.map(([key, n, agreement]) =>
    `<div class="review-row"><div class="review-label">${names[key]} <small>n = ${n}</small></div>
      <div class="review-bar"><span class="track" aria-hidden="true"><span style="width:${agreement}%"></span></span>
        <span>${agreement.toFixed(1)}%</span></div></div>`
  ).join("");
}

const generators = Object.entries(benchmark.models).sort((a, b) => b[1].mean[0] - a[1].mean[0]);
const generatorBest = bestScores(generators.map(([, entry]) => entry.mean));
makeTable("generator-table", ["Generator", ...scoreNames],
  generators.map(([name, entry]) => [modelNames[name], ...highlighted(entry.mean.slice(0, 5), generatorBest)]), 0);
byId("matched-count").textContent = benchmark.matchedCells.toLocaleString("en-US");
makeTable("discipline-table", ["Generator", ...disciplineNames],
  generators.map(([name, entry]) => [modelNames[name], ...entry.byDomain.map(score)]), 0);
renderReviewChart();
