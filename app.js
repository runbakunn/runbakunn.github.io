"use strict";

const journal = window.gameLog;
const games = journal?.games ?? [];
const statusLabels = { playing: "プレイ中", completed: "クリア済み" };
const integer = new Intl.NumberFormat("ja-JP");
const percentage = new Intl.NumberFormat("ja-JP", { style: "percent", maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat("ja-JP", { dateStyle: "medium", timeZone: "UTC" });
const collator = new Intl.Collator("ja-JP", { numeric: true });
const sortOrder = document.querySelector("#sort-order");
const filters = Array.from(document.querySelectorAll("[data-filter]"));
const library = document.querySelector("#games");
const chart = document.querySelector("#chart");
const gameTemplate = document.querySelector("#game-row");
const chartTemplate = document.querySelector("#chart-row");
const libraryEmpty = document.querySelector("#library-empty");
const chartEmpty = document.querySelector("#chart-empty");
const chartCaption = document.querySelector("#chart-caption");
let filter = "all";

const compareNames = (first, second) => collator.compare(first.title, second.title);
const byPlaytime = (first, second) => second.minutes - first.minutes || compareNames(first, second);
const comparators = {
  time: byPlaytime,
  recent: (first, second) => (second.lastPlayed ?? "").localeCompare(first.lastPlayed ?? "") || compareNames(first, second),
  name: compareNames,
};

function duration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  const parts = [];
  if (hours || !remainder) parts.push({ value: hours, unit: "時間" });
  if (remainder) parts.push({ value: remainder, unit: "分" });
  return parts;
}

function setQuantity(element, parts) {
  const fragment = document.createDocumentFragment();
  for (const { value, unit } of parts) {
    const group = document.createElement("span");
    group.className = "quantity";
    group.append(integer.format(value));
    const suffix = document.createElement("span");
    suffix.className = "unit";
    suffix.textContent = unit;
    group.append(suffix);
    fragment.append(group);
  }
  element.replaceChildren(fragment);
}

function createGameRow(game) {
  const row = gameTemplate.content.firstElementChild.cloneNode(true);
  row.dataset.color = game.color ?? "violet";
  row.querySelector(".game-mark").textContent = Array.from(game.title.trim())[0] ?? "·";
  row.querySelector("h3").textContent = game.title;
  const details = row.querySelector(".game-details p");
  const metadata = [game.platform].filter(Boolean);
  if (game.lastPlayed) {
    const date = new Date(`${game.lastPlayed}T00:00:00Z`);
    if (!Number.isNaN(date.getTime())) metadata.push(dateFormat.format(date));
  }
  details.textContent = metadata.join(" · ");
  details.hidden = metadata.length === 0;
  const status = row.querySelector(".game-status");
  status.dataset.status = game.status;
  status.textContent = statusLabels[game.status] ?? "";
  status.hidden = !status.textContent;
  setQuantity(row.querySelector(".game-time"), duration(game.minutes));
  return row;
}

function renderLibrary() {
  const visible = games.filter((game) => filter === "all" || game.status === filter);
  visible.sort(comparators[sortOrder.value]);
  library.replaceChildren(...visible.map(createGameRow));
  document.querySelector("#result-count").textContent = `${integer.format(visible.length)}件を表示`;
  libraryEmpty.hidden = visible.length > 0;
  libraryEmpty.textContent = games.length ? "この条件に当てはまるゲームはありません。" : "ゲームの記録はまだありません。";
}

function renderChart(total) {
  const topGames = games.filter((game) => game.minutes > 0).sort(byPlaytime).slice(0, 3);
  const rows = topGames.map((game) => {
    const row = chartTemplate.content.firstElementChild.cloneNode(true);
    const share = game.minutes / total;
    row.dataset.color = game.color ?? "violet";
    row.querySelector(".chart-name").textContent = game.title;
    setQuantity(row.querySelector(".chart-time"), duration(game.minutes));
    row.querySelector(".bar-fill").style.width = `${share * 100}%`;
    row.querySelector(".chart-share").textContent = percentage.format(share);
    return row;
  });
  chart.replaceChildren(...rows);
  chartEmpty.hidden = topGames.length > 0;
  chartCaption.hidden = topGames.length === 0;
}

for (const button of filters) {
  button.addEventListener("click", () => {
    filter = button.dataset.filter;
    for (const option of filters) option.setAttribute("aria-pressed", String(option === button));
    renderLibrary();
  });
}
sortOrder.addEventListener("change", renderLibrary);

const totalMinutes = games.reduce((total, game) => total + game.minutes, 0);
const playingCount = games.filter((game) => game.status === "playing").length;
document.querySelector("#sample-label").hidden = !journal?.isSample;
setQuantity(document.querySelector("#total-time"), duration(totalMinutes));
setQuantity(document.querySelector("#total-games"), [{ value: games.length, unit: "本" }]);
setQuantity(document.querySelector("#total-playing"), [{ value: playingCount, unit: "本" }]);
renderLibrary();
renderChart(totalMinutes);
