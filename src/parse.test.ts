import { expect, test } from "bun:test"

import { createRouteNavigation } from "./parse"

test("createRouteNavigation", () => {
  expect(createRouteNavigation("/orders/123", "/orders/:id")).toEqual({
    prefix: "/orders/123",
    page: undefined,
  })
  expect(createRouteNavigation("/orders/123/", "/orders/:id")).toEqual({
    prefix: "/orders/123",
    page: undefined,
  })
  expect(createRouteNavigation("/orders/123/details", "/orders/:id")).toEqual({
    prefix: "/orders/123",
    page: "details",
  })
  expect(createRouteNavigation("/orders/123/details/", "/orders/:id")).toEqual({
    prefix: "/orders/123",
    page: "details",
  })
  expect(createRouteNavigation("/orders/123/details/billing", "/orders/:id")).toEqual({
    prefix: "/orders/123",
    page: "details",
  })
  expect(createRouteNavigation("/orders/123/details/billing/refund", "/orders/:id")).toEqual({
    prefix: "/orders/123",
    page: "details",
  })
  expect(createRouteNavigation("/", "/")).toEqual({ prefix: "", page: undefined })
})
