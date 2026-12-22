import assert from "node:assert/strict";
import test from "node:test";
import { buildPublicData } from "./public-data.js";

const lists = { artists: ["Il volo"], countries: ["Италия"] };
const meta = { checkedAt: "2026-12-21T07:15:00Z", other: "лишнее" };
const cost = { transport: 80, local: 30, nights: 2, total: 110, other: "лишнее" };
const concert = {
  _id: "x", artist: "Il Volo", date: "2027-07-21", city: "Novara", country: "Italy", other: "лишнее",
  plan: {
    other: "лишнее",
    one: { out: "2027-07-20", back: "2027-07-22", vac: 2, other: "лишнее", cost },
    two: {
      out: "2027-07-20", back: "2027-07-22", vac: 2, cost: { ...cost, companionTravel: 90 },
      companion: { route: "автобус", leave: "2027-07-19", return: "2027-07-23", other: "лишнее" },
    },
  },
};

test("публикует только разрешённые поля", () => {
  const data = buildPublicData({ concerts: [concert], lists, meta });
  const [out] = data.concerts;
  assert.deepEqual(Object.keys(out).sort(), ["artist", "city", "country", "date", "plan"]);
  assert.equal(out.plan.one.cost.total, 110);
  assert.equal(out.plan.two.cost.companionTravel, 90);
  assert.equal(out.plan.two.companion.leave, "2027-07-19");
  assert.ok(!JSON.stringify(data).includes("лишнее"));
});

test("пропускает отменённые, исключённые и артистов не из списка", () => {
  const concerts = [
    { ...concert, cancelled: true },
    { ...concert, excluded: true },
    { ...concert, artist: "Другой" },
  ];
  assert.equal(buildPublicData({ concerts, lists, meta }).concerts.length, 0);
});
