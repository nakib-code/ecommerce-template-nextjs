import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  convertBanglaDigits,
  cosineSimilarity,
  parseSearchQueryLocally,
  scoreProductForQuery,
} from "../lib/ai-search";

describe("Bangla / Banglish / English Smart Search", () => {
  it("converts Bangla digits to ASCII digits", () => {
    assert.equal(convertBanglaDigits("২০০০ টাকার মধ্যে"), "2000 টাকার মধ্যে");
  });

  it("extracts maxPrice and expands Bangla office panjabi query into English synonyms", () => {
    const intent = parseSearchQueryLocally("অফিসে পরার পাঞ্জাবি ২০০০ টাকার মধ্যে");
    assert.equal(intent.maxPrice, 2000);
    assert.ok(intent.expandedTerms.includes("panjabi"));
    assert.ok(intent.expandedTerms.includes("office"));
    assert.ok(intent.expandedTerms.includes("formal"));
  });

  it("extracts price range from Banglish query", () => {
    const intent = parseSearchQueryLocally("biyer panjabi 1500-3000");
    assert.equal(intent.minPrice, 1500);
    assert.equal(intent.maxPrice, 3000);
    assert.ok(intent.expandedTerms.includes("wedding"));
    assert.ok(intent.expandedTerms.includes("panjabi"));
  });

  it("ranks matching English products higher for Bangla queries and filters by budget", () => {
    const intent = parseSearchQueryLocally("অফিসে পরার পাঞ্জাবি ২০০০ টাকার মধ্যে");

    const affordablePanjabi = scoreProductForQuery(
      {
        title: "Premium Cotton Formal Panjabi",
        category: "Panjabi",
        description: "Breathable cotton panjabi ideal for office wear",
        price: 1850,
        stock: 10,
      },
      intent
    );

    const expensivePanjabi = scoreProductForQuery(
      {
        title: "Luxury Wedding Panjabi",
        category: "Panjabi",
        price: 4500,
        stock: 5,
      },
      intent
    );

    const unrelatedShoes = scoreProductForQuery(
      {
        title: "Running Sneakers",
        category: "Shoes",
        price: 1500,
        stock: 10,
      },
      intent
    );

    assert.ok(affordablePanjabi > unrelatedShoes);
    assert.equal(expensivePanjabi, -1); // Filtered out by maxPrice: 2000
  });

  it("computes cosine similarity accurately", () => {
    assert.equal(cosineSimilarity([1, 0, 0], [1, 0, 0]), 1);
    assert.equal(cosineSimilarity([1, 0, 0], [0, 1, 0]), 0);
  });
});
