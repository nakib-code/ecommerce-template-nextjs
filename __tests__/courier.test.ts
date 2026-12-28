import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildSteadfastRequestBody,
  mapCourierStatusToOrderStatus,
} from "../lib/courier";

describe("Courier Adapter Helpers", () => {
  it("maps Steadfast and Pathao delivery statuses to Nakibo order statuses", () => {
    assert.equal(mapCourierStatusToOrderStatus("delivered"), "Delivered");
    assert.equal(mapCourierStatusToOrderStatus("partial_delivered"), "Delivered");
    assert.equal(mapCourierStatusToOrderStatus("in_review"), "Processing");
    assert.equal(mapCourierStatusToOrderStatus("in_transit"), "Processing");
    assert.equal(mapCourierStatusToOrderStatus("cancelled"), "Cancelled");
    assert.equal(mapCourierStatusToOrderStatus("returned"), "Cancelled");
    assert.equal(mapCourierStatusToOrderStatus("unknown_state"), null);
  });

  it("builds normalized Steadfast dispatch payload", () => {
    const body = buildSteadfastRequestBody({
      invoice: "ORD-1001",
      recipientName: "  Rahim Uddin ",
      recipientPhone: "01711000000",
      recipientAddress: "Dhanmondi 27, Dhaka",
      codAmount: 1499.6,
      note: "Call before delivery",
    });

    assert.equal(body.invoice, "ORD-1001");
    assert.equal(body.recipient_name, "Rahim Uddin");
    assert.equal(body.cod_amount, 1500);
    assert.equal(body.note, "Call before delivery");
  });
});
