import assert from "node:assert/strict";
import { applyCatalogueRevision, currentName } from "../lib/db";
import { product } from "../lib/schema";
import previous from "../data/previous-specs.json";
import products from "../data/products.json";

const rows = product.array().parse(products);
let cups = 0,
  bagasse = 0;
for (const [id, before] of Object.entries(previous)) {
  const expected = rows.find((p) => p.id === id)!;
  const legacy = structuredClone(expected);
  if ("name" in before) {
    cups++;
    legacy.name = before.name;
    legacy.description = before.description;
    assert.equal(currentName(id, legacy.name), expected.name);
    assert.ok(
      expected.name.includes(
        expected.specs["Board GSM"].replaceAll(" ", "") + " GSM",
      ),
    );
    assert.ok(
      expected.description.includes(
        expected.specs["Top / base / height"].split(" ")[0] +
          " mm top diameter",
      ),
    );
  } else {
    bagasse++;
    assert.deepEqual(Object.keys(before.specs).sort(), [
      "Pieces per carton",
      "Weight",
    ]);
  }
  for (const [field, value] of Object.entries(before.specs)) {
    if (value === null) delete legacy.specs[field];
    else legacy.specs[field] = value;
  }
  const custom = structuredClone(legacy);
  custom.name = "Staff name";
  custom.specs[Object.keys(before.specs)[0]] = "Staff value";
  assert.equal(applyCatalogueRevision(custom).name, "Staff name");
  assert.equal(custom.specs[Object.keys(before.specs)[0]], "Staff value");
  assert.deepEqual(applyCatalogueRevision(legacy), expected);
  assert.deepEqual(applyCatalogueRevision(legacy), expected);
}
assert.equal(cups, 14);
assert.equal(bagasse, 16);
console.log("30 catalogue upgrades, repeat reads and staff overrides passed");
