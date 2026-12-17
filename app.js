/*
  ЛОГИКА НА ПРИЛОЖЕНИЕТО
  ----------------------
  Идеята е проста:
  1. Пазим „състоянието“ (state): какво е написано в търсачката, кой филтър е избран
     и коя локация е отворена.
  2. Всеки път, когато нещо се промени, извикваме render(), която преначертава
     списъка, картата и детайлите според състоянието.
*/

// ---------- 1. СЪСТОЯНИЕ ----------
const state = {
  query: "",          // текст в търсачката
  filter: "all",      // "all" | "wine" | "food" | "new"
  selectedId: null,   // id на отворената локация (или null)
  view: "list",       // "list" | "detail" | "ranking"
};

// ---------- 2. ГЛАСУВАНЕ (пази се в браузъра – localStorage) ----------
const VOTES_KEY = "dmv-votes";

function loadVotes() {
  try {
    return JSON.parse(localStorage.getItem(VOTES_KEY)) || { myVote: null, counts: {} };
  } catch {
    return { myVote: null, counts: {} };
  }
}

function saveVotes(votes) {
  localStorage.setItem(VOTES_KEY, JSON.stringify(votes));
}

let votes = loadVotes();

// Всеки посетител има 1 глас. Ново гласуване мести гласа, повторен клик го отменя.
function vote(participantId) {
  const old = votes.myVote;
  if (old !== null) {
    votes.counts[old] = Math.max(0, (votes.counts[old] || 1) - 1);
  }
  if (old === participantId) {
    votes.myVote = null;               // отмяна
  } else {
    votes.myVote = participantId;
    votes.counts[participantId] = (votes.counts[participantId] || 0) + 1;
  }
  saveVotes(votes);
  render();
}

// ---------- 3. ПОМОЩНИ ФУНКЦИИ ----------

// Защита: превръща специални символи в безопасен текст, преди да го сложим в HTML
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// Сравнение без значение от главни/малки букви и кавички
function normalize(text) {
  return text.toLowerCase().replace(/[„“"']/g, "").trim();
}

// Минава ли участникът през избрания филтър?
function passesFilter(participant) {
  if (state.filter === "wine") return participant.type === "wine";
  if (state.filter === "food") return participant.type === "food";
  if (state.filter === "new") return participant.isNew;
  return true;
}

// Връща списък с видимите локации и участниците, които отговарят на търсенето
function getVisibleLocations() {
  const q = normalize(state.query);
  const result = [];

  for (const loc of LOCATIONS) {
    const locationMatches = q === "" ||
      normalize(loc.name).includes(q) || normalize(loc.nameEn).includes(q);

    const items = loc.participants.filter((part) => {
      if (!passesFilter(part)) return false;
      if (locationMatches) return true;
      return normalize(part.name).includes(q) || normalize(part.nameEn).includes(q);
    });

    if (items.length > 0) result.push({ loc, items });
  }
  return result;
}

function findParticipant(id) {
  for (const loc of LOCATIONS) {
    const found = loc.participants.find((p) => p.id === id);
    if (found) return { participant: found, loc };
  }
  return null;
}

function plural(n, one, many) {
  return n === 1 ? `${n} ${one}` : `${n} ${many}`;
}

// ---------- 4. КАРТА ----------
let map = null;
const markers = {}; // id на локация -> маркер

function initMap() {
  // Ако библиотеката не се е заредила (напр. няма интернет), показваме съобщение
  if (typeof L === "undefined") {
    document.getElementById("map").innerHTML =
      '<p class="map-error">Картата не можа да се зареди (проверете интернет връзката). Списъкът вдясно работи нормално.</p>';
    return;
  }

  map = L.map("map", { scrollWheelZoom: true }).setView([42.1495, 24.7525], 17);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);

  for (const loc of LOCATIONS) {
    const marker = L.marker([loc.lat, loc.lng], {
      icon: makeIcon(loc.id, false),
      title: loc.name,          // подсказка при посочване с мишката
      alt: loc.name,
      keyboard: true,           // маркерът може да се избере и с Tab + Enter
    });
    marker.on("click", () => openLocation(loc.id));
    markers[loc.id] = marker;
  }

  // Клавиатура: Enter или интервал върху избран (с Tab) пин отваря локацията
  document.getElementById("map").addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const icon = event.target.closest(".leaflet-marker-icon");
    if (!icon) return;
    const loc = LOCATIONS.find((l) => l.name === icon.title);
    if (!loc) return;
    event.preventDefault();
    openLocation(loc.id);
  });
}

function makeIcon(number, selected) {
  return L.divIcon({
    className: "",
    html: `<div class="marker${selected ? " is-selected" : ""}"><span>${number}</span></div>`,
    iconSize: selected ? [38, 38] : [30, 30],
    iconAnchor: selected ? [19, 38] : [15, 30],
  });
}

function updateMap(visible) {
  if (!map) return;
  const visibleIds = new Set(visible.map((v) => v.loc.id));

  for (const loc of LOCATIONS) {
    const marker = markers[loc.id];
    const shouldShow = visibleIds.has(loc.id);
    if (shouldShow && !map.hasLayer(marker)) marker.addTo(map);
    if (!shouldShow && map.hasLayer(marker)) map.removeLayer(marker);
    marker.setIcon(makeIcon(loc.id, loc.id === state.selectedId));
  }
}

function fitMapTo(visible) {
  if (!map || visible.length === 0) return;
  const bounds = L.latLngBounds(visible.map((v) => [v.loc.lat, v.loc.lng]));
  map.fitBounds(bounds, { padding: [40, 40], maxZoom: 18 });
}

// ---------- 5. РИСУВАНЕ НА ЕКРАНА ----------
const el = {
  info: document.getElementById("festival-info"),
  search: document.getElementById("search"),
  chips: document.querySelectorAll(".chip"),
  count: document.getElementById("result-count"),
  clear: document.getElementById("clear"),
  list: document.getElementById("location-list"),
  empty: document.getElementById("empty"),
  emptyClear: document.getElementById("empty-clear"),
  listView: document.getElementById("list-view"),
  detailView: document.getElementById("detail-view"),
  detailTitle: document.getElementById("detail-title"),
  detailEn: document.getElementById("detail-en"),
  detailMeta: document.getElementById("detail-meta"),
  detailAddress: document.getElementById("detail-address"),
  directions: document.getElementById("directions"),
  detailList: document.getElementById("detail-list"),
  back: document.getElementById("back"),
  rankingBtn: document.getElementById("open-ranking"),
  rankingView: document.getElementById("ranking-view"),
  rankingBack: document.getElementById("ranking-back"),
  rankingList: document.getElementById("ranking-list"),
  rankingEmpty: document.getElementById("ranking-empty"),
};

function render() {
  const visible = getVisibleLocations();
  const totalParticipants = visible.reduce((sum, v) => sum + v.items.length, 0);
  const hasFilters = state.query !== "" || state.filter !== "all";

  // Брояч и бутон „Изчисти“
  el.count.textContent = visible.length === 0
    ? "Няма резултати"
    : `${plural(visible.length, "локация", "локации")} · ${plural(totalParticipants, "участник", "участници")}`;
  el.clear.hidden = !hasFilters;

  // Активен филтър
  el.chips.forEach((chip) => {
    chip.setAttribute("aria-pressed", String(chip.dataset.filter === state.filter));
  });

  // Кой изглед се вижда
  el.listView.hidden = state.view !== "list";
  el.detailView.hidden = state.view !== "detail";
  el.rankingView.hidden = state.view !== "ranking";

  renderList(visible);
  if (state.view === "detail") renderDetail(visible);
  if (state.view === "ranking") renderRanking();
  updateMap(visible);
}

function renderList(visible) {
  el.empty.hidden = visible.length !== 0;
  el.list.innerHTML = visible.map(({ loc, items }) => {
    const wines = items.filter((i) => i.type === "wine").length;
    const foods = items.length - wines;
    const meta = [
      wines ? `🍷 ${wines}` : "",
      foods ? `🧀 ${foods}` : "",
    ].filter(Boolean).join(" · ");

    return `
      <li>
        <button class="location-btn" type="button" data-id="${loc.id}">
          <span class="loc-num" aria-hidden="true">${loc.id}</span>
          <span>
            <span class="loc-name">${escapeHtml(loc.name)}</span>
            <span class="loc-meta">${meta}</span>
          </span>
        </button>
      </li>`;
  }).join("");
}

function renderDetail(visible) {
  const loc = LOCATIONS.find((l) => l.id === state.selectedId);
  if (!loc) return;

  // Показваме участниците, които минават през текущите филтри (или всички, ако няма съвпадения)
  const match = visible.find((v) => v.loc.id === loc.id);
  const items = match ? match.items : loc.participants;
  const filteredNote = match && match.items.length < loc.participants.length
    ? ` (показани ${match.items.length} от ${loc.participants.length} заради филтрите)`
    : "";

  el.detailTitle.textContent = `${loc.id}. ${loc.name}`;
  el.detailEn.textContent = loc.nameEn;
  el.detailMeta.textContent = `${FESTIVAL.place} · ${plural(loc.participants.length, "участник", "участници")}${filteredNote}`;

  // Адрес и бутон „Упътване“ – отваря Google Maps с маршрут до сградата
  el.detailAddress.textContent = `📍 ${loc.address}, Пловдив`;
  el.directions.href = `https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}&travelmode=walking`;

  el.detailList.innerHTML = items.map((part) => {
    const isWine = part.type === "wine";
    const voted = votes.myVote === part.id;
    const voteButton = isWine
      ? `<button class="btn vote-btn" type="button" data-vote="${part.id}" aria-pressed="${voted}">
           ${voted ? "★ Вашият глас" : "☆ Гласувай"}
         </button>`
      : "";

    return `
      <li class="participant">
        <div>
          <span class="participant-name">${escapeHtml(part.name)}</span>
          <span class="participant-en">${escapeHtml(part.nameEn)}</span>
          <div class="badges">
            <span class="badge ${isWine ? "badge-wine" : "badge-food"}">${isWine ? "Винарна" : "Храна"}</span>
            ${part.isNew ? '<span class="badge badge-new">Нов участник</span>' : ""}
          </div>
        </div>
        ${voteButton}
      </li>`;
  }).join("");
}

function renderRanking() {
  const entries = Object.entries(votes.counts)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  el.rankingEmpty.hidden = entries.length !== 0;
  el.rankingList.innerHTML = entries.map(([id, count]) => {
    const found = findParticipant(Number(id));
    if (!found) return "";
    return `<li>
      <span class="ranking-votes">${plural(count, "глас", "гласа")}</span>
      <strong>${escapeHtml(found.participant.name)}</strong><br>
      <small>${escapeHtml(found.loc.name)}</small>
    </li>`;
  }).join("");
}

// ---------- 6. ДЕЙСТВИЯ НА ПОТРЕБИТЕЛЯ ----------
function openLocation(id) {
  state.selectedId = id;
  state.view = "detail";
  render();
  const loc = LOCATIONS.find((l) => l.id === id);
  if (map && loc) map.setView([loc.lat, loc.lng], 18);
  el.detailTitle.focus();               // фокус за клавиатура и екранни четци
  el.detailView.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function backToList() {
  const lastId = state.selectedId;
  state.view = "list";
  state.selectedId = null;
  render();
  // Връщаме фокуса върху бутона на локацията, от която дойдохме
  const btn = el.list.querySelector(`[data-id="${lastId}"]`);
  if (btn) btn.focus();
}

function clearAll() {
  state.query = "";
  state.filter = "all";
  el.search.value = "";
  state.view = "list";
  state.selectedId = null;
  render();
  fitMapTo(getVisibleLocations());
  el.search.focus();
}

// Търсене – обновява при всяко натискане на клавиш
el.search.addEventListener("input", (event) => {
  state.query = event.target.value;
  if (state.view !== "list") { state.view = "list"; state.selectedId = null; }
  render();
  fitMapTo(getVisibleLocations());
});

// Филтри
el.chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    state.filter = chip.dataset.filter;
    // Смяната на филтър винаги показва списъка с резултатите
    state.view = "list";
    state.selectedId = null;
    render();
    fitMapTo(getVisibleLocations());
  });
});

// Клик върху локация в списъка (едно „слушане“ за целия списък)
el.list.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-id]");
  if (btn) openLocation(Number(btn.dataset.id));
});

// Клик върху „Гласувай“
el.detailList.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-vote]");
  if (!btn) return;
  const id = Number(btn.dataset.vote);
  vote(id);
  el.detailList.querySelector(`[data-vote="${id}"]`)?.focus();
});

el.back.addEventListener("click", backToList);
el.clear.addEventListener("click", clearAll);
el.emptyClear.addEventListener("click", clearAll);

el.rankingBtn.addEventListener("click", () => {
  state.view = "ranking";
  state.selectedId = null;
  render();
  el.rankingTitle = document.getElementById("ranking-title");
  el.rankingTitle.focus();
});
el.rankingBack.addEventListener("click", backToList);

// Клавиш Escape връща към списъка
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.view !== "list") backToList();
});

// ---------- 7. СТАРТ ----------
el.info.textContent = `${FESTIVAL.edition} · ${FESTIVAL.dates} · ${FESTIVAL.place}`;
initMap();
render();
fitMapTo(getVisibleLocations());
