const $ = id => document.getElementById(id);

const MONTHS = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
const MONTHS_FULL = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
const WEEKDAYS = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
const COUNTRIES = {
  Armenia: "Армения", Austria: "Австрия", Azerbaijan: "Азербайджан", Belarus: "Беларусь", Belgium: "Бельгия", Bulgaria: "Болгария",
  Croatia: "Хорватия", Cyprus: "Кипр", Czechia: "Чехия", Denmark: "Дания", Estonia: "Эстония", Finland: "Финляндия", France: "Франция",
  Georgia: "Грузия", Germany: "Германия", Greece: "Греция", Hungary: "Венгрия", Iceland: "Исландия", Ireland: "Ирландия", Italy: "Италия",
  Latvia: "Латвия", Liechtenstein: "Лихтенштейн", Lithuania: "Литва", Luxembourg: "Люксембург", Malta: "Мальта", Moldova: "Молдова",
  Monaco: "Монако", Montenegro: "Черногория", Netherlands: "Нидерланды", Norway: "Норвегия", Poland: "Польша", Portugal: "Португалия",
  Romania: "Румыния", Serbia: "Сербия", Slovakia: "Словакия", Slovenia: "Словения", Spain: "Испания", Sweden: "Швеция",
  Switzerland: "Швейцария", Turkey: "Турция", "United Kingdom": "Великобритания",
};
// Города с устоявшимся русским названием; остальные показываем как в афише
const CITIES = {
  Amsterdam: "Амстердам", Antwerp: "Антверпен", Barcelona: "Барселона", Belgrade: "Белград", Berlin: "Берлин", Bielefeld: "Билефельд",
  Bilbao: "Бильбао", Birmingham: "Бирмингем", Bologna: "Болонья", Bonn: "Бонн", Bratislava: "Братислава", Bremen: "Бремен", Brescia: "Брешиа",
  Brussels: "Брюссель", Budapest: "Будапешт", Cologne: "Кёльн", Copenhagen: "Копенгаген", Dortmund: "Дортмунд", Dresden: "Дрезден",
  Dublin: "Дублин", "Düsseldorf": "Дюссельдорф", Erfurt: "Эрфурт", Florence: "Флоренция", "Frankfurt am Main": "Франкфурт-на-Майне",
  "Gdańsk": "Гданьск", Gdynia: "Гдыня", Geneva: "Женева", Glasgow: "Глазго", Gothenburg: "Гётеборг", Groningen: "Гронинген",
  Hamburg: "Гамбург", Hannover: "Ганновер", Helsinki: "Хельсинки", Kaunas: "Каунас", "Kraków": "Краков", "Le Havre": "Гавр", Leeds: "Лидс",
  "Liège": "Льеж", Ljubljana: "Любляна", London: "Лондон", Lyon: "Лион", "Łódź": "Лодзь", Madrid: "Мадрид", Magdeburg: "Магдебург",
  "Malmö": "Мальмё", Manchester: "Манчестер", Milan: "Милан", Monaco: "Монако", Munich: "Мюнхен", Nuremberg: "Нюрнберг", Oslo: "Осло",
  Padua: "Падуя", Palermo: "Палермо", Pamplona: "Памплона", Paris: "Париж", Pisa: "Пиза", Plovdiv: "Пловдив", Porto: "Порту",
  "Poznań": "Познань", Prague: "Прага", Regensburg: "Регенсбург", Riga: "Рига", Rome: "Рим", Rostock: "Росток", Rotterdam: "Роттердам",
  Salzburg: "Зальцбург", Sofia: "София", Stockholm: "Стокгольм", Stuttgart: "Штутгарт", Szczecin: "Щецин", Tallinn: "Таллин",
  "The Hague": "Гаага", Toulon: "Тулон", Trieste: "Триест", Turin: "Турин", Valencia: "Валенсия", Vienna: "Вена", Vilnius: "Вильнюс",
  Warsaw: "Варшава", Wiesbaden: "Висбаден", "Wrocław": "Вроцлав", Yerevan: "Ереван", Zagreb: "Загреб", Zurich: "Цюрих",
};
// Города, куда из Вильнюса удобно добраться по земле (автобус/поезд)
const GROUND_CITIES = ["warsaw", "warszawa", "варшава", "białystok", "bialystok", "белосток", "suwałki", "suwalki", "olsztyn", "gdańsk", "gdansk", "гданьск", "gdynia", "sopot", "tallinn", "таллин", "tartu"];
const GROUND_COUNTRIES = ["Lithuania", "Latvia", "Belarus"];
const GROUND_URL = { "gdańsk": "Gdansk" };

// Цвет корешка билета у каждого артиста; новым артистам достаются запасные
const ARTIST_COLORS = {
  "машина времени": "#C6E84A", "слава комиссаренко": "#5ED3CB", "ateez": "#FF8A5C", "bryan adams": "#7CC8FF", "garou": "#C9A6FF",
  "il volo": "#8FE0A6", "maluma": "#F58080", "nickelback": "#FFB340", "notre dame de paris": "#9FB2FF", "prime orchestra": "#FFD91A",
  "scorpions": "#FF9EC4", "paris paloma": "#E3A0F0", "tarkan": "#E5C08A", "biagio antonacci": "#A9D6B8", "status quo": "#B9C6D3",
};
const SPARE_COLORS = ["#D8C4FF", "#FFC9A8", "#A8E6E0", "#D9DE8C", "#F2B8C6"];

let data = { artists: [], countries: [], concerts: [], checkedAt: null };

/* ---------- Помощники ---------- */

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children.filter(c => c != null && c !== ""));
  return node;
}
function link(href, className, text) {
  const a = el("a", className, text);
  a.href = href; a.target = "_blank"; a.rel = "noopener";
  return a;
}
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* хранилище недоступно */ } },
};
const parseDay = iso => new Date(iso + "T12:00:00");
function todayISO() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}
function dayLabel(iso) {
  const d = parseDay(iso);
  return WEEKDAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()];
}
function plural(n, one, few, many) {
  if (n % 10 === 1 && n % 100 !== 11) return one;
  return [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many;
}
const euro = n => Math.round(n) + " €";
const byName = (a, b) => a.localeCompare(b, "ru");
function artistColor(artist) {
  const key = artist.toLowerCase();
  const place = data.artists.findIndex(name => name.toLowerCase() === key);
  return ARTIST_COLORS[key] || SPARE_COLORS[Math.max(place, 0) % SPARE_COLORS.length];
}
const countryName = country => COUNTRIES[country] || country;

/* ---------- Состояние фильтров ---------- */

let chosen = new Set();
try { chosen = new Set(JSON.parse(store.get("radar-artists") || "[]")); } catch { /* испорченное значение */ }

const who = () => document.querySelector('[name="who"]:checked').value;
const planFor = concert => concert.plan?.[who()] || null;
const lastDay = concert => concert.endDate > concert.date ? concert.endDate : concert.date;

function upcoming() {
  const today = todayISO();
  return data.concerts.filter(c => lastDay(c) >= today);
}
const isGround = c => GROUND_COUNTRIES.includes(c.country) || GROUND_CITIES.includes(String(c.city || "").trim().toLowerCase());
function isEasy(concert) {
  const f = concert.flights || {};
  return ["vilnius", "kaunas", "minsk"].some(k => f[k] === "yes" || f[k] === "unknown") || isGround(concert);
}
function tripDays(concert) {
  const plan = planFor(concert);
  if (plan) return Math.round((parseDay(plan.back) - parseDay(plan.out)) / 864e5) + 1;
  return concert.trip?.days || null;
}

const byDate = (a, b) => a.date.localeCompare(b.date) || a.artist.localeCompare(b.artist);
function compare(a, b) {
  const mode = $("sort-by").value;
  if (mode === "date") return byDate(a, b);
  const pa = planFor(a), pb = planFor(b);
  if (!pa || !pb) return (pa ? -1 : pb ? 1 : 0) || byDate(a, b);
  const vac = pa.vac - pb.vac;
  const cost = pa.cost.total - pb.cost.total;
  const nights = pa.cost.nights - pb.cost.nights;
  const order = { cost: cost || vac || nights, vac: vac || cost, opt: vac || nights || cost };
  return order[mode] || byDate(a, b);
}
function visibleConcerts() {
  const maxDays = Number($("trip-filter").value);
  return upcoming()
    .filter(c => !chosen.size || chosen.has(c.artist))
    .filter(c => !$("easy-filter").checked || isEasy(c))
    .filter(c => { const days = tripDays(c); return !maxDays || (days && days <= maxDays); })
    .sort(compare);
}

/* ---------- Карточка концерта ---------- */

function wayLabel(concert, plan) {
  if (concert.city === "Vilnius") return ["В Вильнюсе", true];
  if (plan?.mode === "ground") return ["Поездом или автобусом", true];
  if (plan) return ["Прямой рейс из " + (plan.mode === "KUN" ? "Каунаса" : "Вильнюса"), true];
  const f = concert.flights || {};
  const direct = f.vilnius === "yes" ? "Вильнюса" : f.kaunas === "yes" ? "Каунаса" : null;
  if (direct) return [`Есть рейсы из ${direct}, но не на эти даты`, false];
  return ["Только с пересадкой", false];
}

function routeButton(concert, option) {
  if (option.mode === "ground") {
    const to = GROUND_URL[concert.city.toLowerCase()] || encodeURIComponent(concert.city);
    return link("https://www.rome2rio.com/map/Vilnius/" + to, "button", "Найти поезд или автобус");
  }
  if (!option.airport) return null;
  const ymd = iso => iso.slice(2).replaceAll("-", "");
  const from = option.mode === "KUN" ? "kun" : "vno", people = who() === "two" ? 2 : 1;
  return link(
    `https://www.skyscanner.net/transport/flights/${from}/${option.airport.toLowerCase()}/${ymd(option.out)}/${ymd(option.back)}/?adultsv2=${people}&preferdirects=true`,
    "button", people > 1 ? "Найти рейс на двоих" : "Найти рейс");
}

function optionBlock(concert, option, title) {
  const { cost, companion } = option;
  const ground = option.mode === "ground";
  const time = (iso, clock) => dayLabel(iso) + (clock ? ", " + clock : "");
  const rows = [];
  if (concert.city !== "Vilnius") {
    rows.push(["Туда", time(option.out, option.outTime)], ["Обратно", time(option.back, option.backTime)]);
    rows.push([ground ? "Транспорт" : "Перелёт", [option.airline, "от " + euro(cost.transport)].filter(Boolean).join(", ")]);
    if (cost.local) rows.push(["На месте", euro(cost.local) + ", дорога от аэропорта и обратно"]);
  }
  if (companion) rows.push(["Второй", `${companion.route}${cost.companionTravel ? ", " + euro(cost.companionTravel) : ""}, выезд ${dayLabel(companion.leave)}, дома ${dayLabel(companion.return)}`]);
  if (cost.nights) rows.push(["Ночей", `${cost.nights}, отель в цену не входит`]);
  const list = el("dl");
  for (const [name, value] of rows) list.append(el("dt", "", name), el("dd", "", value));
  list.append(el("dt", "", "Итого"), el("dd", "total", "≈ " + euro(cost.total) + (who() === "two" ? " на двоих" : "")));
  return el("div", "option",
    title ? el("h5", "", title) : null, list,
    option.est ? el("p", "note", "Расписание предварительное, по прошлому году.") : null,
    concert.city === "Vilnius" ? null : routeButton(concert, option));
}

function tripBlocks(concert) {
  const plan = planFor(concert), blocks = [];
  if (plan) {
    const names = { ground: "Поездом или автобусом" };
    blocks.push(optionBlock(concert, plan, plan.alt ? names[plan.mode] || "Самолётом" : ""));
    if (plan.alt) blocks.push(optionBlock(concert, plan.alt, names[plan.alt.mode] || "Самолётом"));
  }
  const note = (concert.flights?.note || (plan ? "" : concert.trip?.note) || "").replaceAll("KUN", "Каунас").replaceAll("VNO", "Вильнюс");
  if (note) blocks.push(el("p", "note", note[0].toUpperCase() + note.slice(1)));
  return blocks;
}

function concertItem(concert) {
  const plan = planFor(concert), day = parseDay(concert.date);
  const [way, good] = wayLabel(concert, plan);
  const isNew = data.checkedAt && concert.firstSeenAt?.slice(0, 10) === data.checkedAt.slice(0, 10);
  const showYear = $("sort-by").value !== "date";
  const city = CITIES[concert.city] || concert.city, country = countryName(concert.country);
  const vacation = plan && (plan.vac ? `${plan.vac} ${plural(plan.vac, "день", "дня", "дней")} отпуска` : "без отпуска");

  const summary = el("summary", "",
    el("div", "date",
      el("b", "", day.getDate()), MONTHS[day.getMonth()] + ", " + WEEKDAYS[day.getDay()], showYear ? el("span", "", day.getFullYear()) : null),
    el("div", "about",
      el("h4", "", concert.artist,
        concert.format ? el("span", "tag", concert.format) : null,
        isNew ? el("span", "tag new", "новое") : null),
      el("p", "place", city === country ? city : city + ", " + country)),
    el("div", "price", plan ? el("b", "", plan.cost.total ? "≈ " + euro(plan.cost.total) : "0 €") : null, plan ? "дорога" : null),
    el("p", "way" + (good ? " good" : ""), [way, vacation?.replaceAll(" ", "\u00a0")].filter(Boolean).join(", ")));

  const lastDate = concert.endDate > concert.date ? "По " + dayLabel(concert.endDate) + ". " : "";
  const details = el("div", "trip",
    concert.venue || lastDate ? el("p", "", lastDate + (concert.venue || "")) : null,
    /^https?:\/\//.test(concert.url || "") ? link(concert.url, "button main", "Билеты на концерт") : null,
    ...tripBlocks(concert));
  const card = el("details", "gig", summary, details);
  card.style.setProperty("--artist", artistColor(concert.artist));
  // Окно вылета уже прошло, показываем бледнее
  const reason = concert.plan ? concert.plan.none : !concert.trip?.days && concert.trip?.note;
  if (/прошл/i.test(reason || "")) card.classList.add("gone");
  return el("li", "", card);
}

/* ---------- Отрисовка ---------- */

function renderArtists() {
  const counts = {};
  for (const c of upcoming()) counts[c.artist] = (counts[c.artist] || 0) + 1;
  chosen = new Set([...chosen].filter(name => counts[name]));
  const pill = (label, count, pressed, onClick) => {
    const button = el("button", "pill", label, el("b", "", count));
    button.type = "button";
    button.setAttribute("aria-pressed", String(pressed));
    button.addEventListener("click", onClick);
    return button;
  };
  const pills = Object.keys(counts).sort(byName).map(name => {
    const button = pill(name, counts[name], chosen.has(name), e => {
      if (chosen.has(name)) chosen.delete(name); else chosen.add(name);
      e.currentTarget.setAttribute("aria-pressed", String(chosen.has(name)));
      refresh();
    });
    button.style.setProperty("--artist", artistColor(name));
    button.prepend(el("i"));
    return button;
  });
  $("artists").replaceChildren(pill("Все", upcoming().length, !chosen.size, () => { chosen.clear(); renderArtists(); refresh(); $("artists").firstChild.focus(); }), ...pills);
}

function renderSearchInfo() {
  const chips = names => names.map(name => el("li", "chip", name));
  $("l-artists").replaceChildren(...chips([...data.artists].sort(byName)));
  $("l-countries").replaceChildren(...chips(data.countries));
  const a = data.artists.length, p = data.countries.length;
  $("show-search").textContent = `Ищем ${a} ${plural(a, "артиста", "артистов", "артистов")} в ${p} ${plural(p, "направлении", "направлениях", "направлениях")}`;
  $("show-search").hidden = false;
}

// После смены условий показываем список с начала, а не с середины
function refresh() {
  save();
  update();
  const top = document.querySelector(".layout").getBoundingClientRect().top;
  if (top < 0) scrollBy({ top: top - $("toolbar").offsetHeight, behavior: "instant" });
}

function update() {
  const concerts = visibleConcerts();
  const byMonth = $("sort-by").value === "date";
  const activeFilters = [$("easy-filter").checked, $("trip-filter").value].filter(Boolean).length;
  const count = `${concerts.length} ${plural(concerts.length, "концерт", "концерта", "концертов")}`;

  $("artists").firstChild?.setAttribute("aria-pressed", String(!chosen.size));
  $("results").textContent = concerts.length ? count : "Ничего не нашлось";
  for (const button of document.querySelectorAll(".primary")) button.textContent = concerts.length ? "Показать " + count : "Ничего не нашлось";
  $("open-artists").textContent = !chosen.size ? "Артисты" : chosen.size === 1 ? [...chosen][0] : "Артисты: " + chosen.size;
  $("reset").hidden = !activeFilters && !chosen.size;
  $("filters-count").hidden = !activeFilters;
  $("filters-count").textContent = activeFilters;
  $("sort-hint").hidden = $("sort-by").value !== "opt";
  $("who-hint").hidden = who() !== "two";

  const box = $("gigs");
  box.replaceChildren();
  const months = [];
  let list = null;
  concerts.forEach(concert => {
    const key = byMonth ? concert.date.slice(0, 7) : "all";
    if (!list || (byMonth && months.at(-1).key !== key)) {
      list = el("ul", "gigs");
      if (byMonth) {
        const month = MONTHS_FULL[Number(key.slice(5)) - 1], heading = el("h3", "month", month + " " + key.slice(0, 4));
        heading.id = "m-" + key;
        months.push({ key, month, heading });
        box.append(heading);
      }
      box.append(list);
    }
    list.append(concertItem(concert));
  });
  if (!concerts.length) {
    box.append(el("p", "empty", upcoming().length
      ? "С такими фильтрами концертов нет. Уберите часть условий или сбросьте фильтры."
      : "Предстоящих концертов пока нет. Список пополнится после следующих проверок."));
  }
  renderMonths(months);
}

let monthTabs = [];
function renderMonths(months) {
  monthTabs = months.map(({ key, month, heading }, i) => {
    const newYear = i > 0 && months[i - 1].key.slice(0, 4) !== key.slice(0, 4);
    const button = el("button", "", month + (newYear ? " " + key.slice(0, 4) : ""));
    button.type = "button";
    button.addEventListener("click", () => heading.scrollIntoView());
    return { button, heading };
  });
  $("months").replaceChildren(...monthTabs.map(t => t.button));
  $("toolbar").hidden = !monthTabs.length;
  markMonth();
}
function markMonth() {
  const line = $("toolbar").getBoundingClientRect().bottom + 40;
  const current = monthTabs.findLast(t => t.heading.getBoundingClientRect().top <= line) || monthTabs[0];
  for (const tab of monthTabs) {
    if (tab !== current) tab.button.removeAttribute("aria-current");
    else if (!tab.button.hasAttribute("aria-current")) {
      tab.button.setAttribute("aria-current", "true");
      const strip = $("months");
      strip.scrollLeft = tab.button.offsetLeft - strip.clientWidth / 2 + tab.button.offsetWidth / 2;
    }
  }
}

/* ---------- Запуск ---------- */

for (const [id, key] of [["trip-filter", "radar-trip"], ["sort-by", "radar-sort"]]) {
  const saved = store.get(key);
  if ([...$(id).options].some(o => o.value === saved)) $(id).value = saved;
}
$("easy-filter").checked = store.get("radar-easy") === "1";
if (store.get("radar-who") === "two") document.querySelector('[name="who"][value="two"]').checked = true;

function save() {
  store.set("radar-artists", JSON.stringify([...chosen]));
  store.set("radar-trip", $("trip-filter").value);
  store.set("radar-sort", $("sort-by").value);
  store.set("radar-easy", $("easy-filter").checked ? "1" : "0");
  store.set("radar-who", who());
}
$("filters").addEventListener("submit", e => e.preventDefault());
$("filters").addEventListener("change", refresh);
$("reset").addEventListener("click", () => {
  chosen.clear();
  $("trip-filter").value = "";
  $("easy-filter").checked = false;
  renderArtists(); refresh();
});

// На телефоне артисты и фильтры открываются в окнах снизу, на компьютере видны сразу
const phone = matchMedia("(max-width: 819.98px)");
function placeControls() {
  if (!phone.matches) { $("artists-dialog").close(); $("filters-dialog").close(); }
  $(phone.matches ? "artists-slot" : "artists-home").append($("artists"));
  $(phone.matches ? "filters-slot" : "sidebar").append($("filters"));
}
phone.addEventListener("change", placeControls);
placeControls();
$("open-artists").addEventListener("click", () => $("artists-dialog").showModal());
$("open-filters").addEventListener("click", () => $("filters-dialog").showModal());
$("show-search").addEventListener("click", () => $("search-info").showModal());
// Нажатие на затемнение вокруг окна закрывает его
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.addEventListener("click", e => {
    const box = dialog.getBoundingClientRect();
    const inside = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
    if (e.target === dialog && !inside) dialog.close();
  });
}
let scheduled = false;
addEventListener("scroll", () => {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => { scheduled = false; markMonth(); });
}, { passive: true });

try {
  const response = await fetch("data.json", { cache: "no-cache" });
  if (!response.ok) throw new Error("HTTP " + response.status);
  data = await response.json();
  if (data.checkedAt) {
    $("checked").textContent = "проверено " + new Date(data.checkedAt).toLocaleDateString("ru-RU", { day: "numeric", month: "long", timeZone: "Europe/Vilnius" });
  }
  renderSearchInfo();
  renderArtists();
  update();
} catch (error) {
  console.error(error);
  $("results").textContent = "Не удалось загрузить концерты. Обновите страницу.";
}
