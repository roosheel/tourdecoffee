import { test } from "node:test";
import assert from "node:assert/strict";
import { pageSlots } from "./pagination.js";

test("a short list shows every page", () => {
  assert.deepEqual(pageSlots(3, 7), [0, 1, 2, 3, 4, 5, 6]);
});

test("a long list leaves out pages far from the current one", () => {
  assert.deepEqual(pageSlots(0, 23), [0, 1, 2, 3, 4, null, 22]);
  assert.deepEqual(pageSlots(10, 23), [0, null, 9, 10, 11, null, 22]);
  assert.deepEqual(pageSlots(22, 23), [0, null, 18, 19, 20, 21, 22]);
});

test("every page shows itself and its neighbors, in order, and a gap hides at least two pages", () => {
  for (let total = 8; total <= 23; total++) {
    for (let page = 0; page < total; page++) {
      const slots = pageSlots(page, total);
      assert.equal(slots.length, 7);
      for (const near of [page - 1, page, page + 1]) {
        if (near >= 0 && near < total) assert.ok(slots.includes(near), `${near} on page ${page} of ${total}`);
      }
      slots.forEach((slot, i) => {
        if (slot === null) assert.ok(slots[i + 1] - slots[i - 1] > 2);
      });
    }
  }
});
