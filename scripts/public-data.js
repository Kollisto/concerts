// Превращает выгрузку из базы в data.json для сайта. Публикуются только поля,
// перечисленные здесь: новое поле не попадёт на сайт, пока его не добавят явно.

const pick = (obj, keys) =>
  Object.fromEntries(keys.filter(k => obj?.[k] !== undefined).map(k => [k, obj[k]]));

export const normName = s => String(s || "").toLowerCase().replace(/[^a-z0-9а-яёà-ÿ]/g, "");

const CONCERT = ["artist", "date", "endDate", "city", "country", "venue", "format", "url", "firstSeenAt"];
const FLIGHTS = ["airport", "vilnius", "kaunas", "minsk", "minskAirport", "note"];
const TRIP = ["days", "out", "back", "from", "airline", "estimated", "note"];
const OPTION = ["out", "back", "outTime", "backTime", "mode", "airline", "airport", "vac", "est"];
const COST = ["transport", "local", "nights", "total", "companionTravel"];
const COMPANION = ["route", "leave", "return"];

function publicOption(option) {
  if (!option?.cost) return undefined;
  const out = { ...pick(option, OPTION), cost: pick(option.cost, COST) };
  if (option.companion) out.companion = pick(option.companion, COMPANION);
  const alt = publicOption(option.alt);
  if (alt) out.alt = alt;
  return out;
}

function publicPlan(plan) {
  if (!plan || typeof plan !== "object") return undefined;
  const out = pick(plan, ["none"]);
  const one = publicOption(plan.one), two = publicOption(plan.two);
  if (one) out.one = one;
  if (two) out.two = two;
  return out;
}

function publicConcert(concert) {
  const out = pick(concert, CONCERT);
  if (concert.flights) out.flights = pick(concert.flights, FLIGHTS);
  if (concert.trip) out.trip = pick(concert.trip, TRIP);
  const plan = publicPlan(concert.plan);
  if (plan) out.plan = plan;
  return out;
}

export function buildPublicData({ concerts, lists, meta }) {
  const artists = new Set(lists.artists.map(normName));
  return {
    checkedAt: meta.checkedAt,
    artists: lists.artists,
    countries: lists.countries,
    concerts: concerts
      .filter(c => !c.cancelled && !c.excluded && artists.has(normName(c.artist)))
      .map(publicConcert),
  };
}
