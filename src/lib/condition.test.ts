import { describe, expect, it } from "vitest";
import {
  findVariantIndexByCondition, getLegacyUsedRedirect, getVariantCondition, hasConditionOption, LEGACY_USED_REDIRECTS,
} from "./condition";

const v = (value: string, name = "Condition") => ({ selectedOptions: [{ name, value }] });

describe("condition helpers", () => {
  it("reads the variant condition case-insensitively", () => {
    expect(getVariantCondition(v("Used"))).toBe("used");
    expect(getVariantCondition(v("New", "condition"))).toBe("new");
    expect(getVariantCondition(v("Default Title", "Title"))).toBeNull();
    expect(getVariantCondition(undefined)).toBeNull();
  });
  it("requires a Condition option with both New and Used", () => {
    expect(hasConditionOption({ options: [{ name: "Condition", values: ["New", "Used"] }] })).toBe(true);
    expect(hasConditionOption({ options: [{ name: "Condition", values: ["New"] }] })).toBe(false);
    expect(hasConditionOption({ options: [{ name: "Title", values: ["Default Title"] }] })).toBe(false);
    expect(hasConditionOption({})).toBe(false);
  });
  it("finds the variant index for a condition, with or without edge wrappers", () => {
    expect(findVariantIndexByCondition([v("New"), v("Used")], "used")).toBe(1);
    expect(findVariantIndexByCondition([{ node: v("New") }, { node: v("Used") }], "new")).toBe(0);
    expect(findVariantIndexByCondition([v("New")], "used")).toBe(-1);
  });
  it("maps legacy used handles to the new product with ?condition=used", () => {
    expect(getLegacyUsedRedirect("used-unitree-go2-quadruped-robot-dog")).toBe("/product/unitree-go2-quadruped-robot-dog?condition=used");
    expect(getLegacyUsedRedirect("unitree-r1-u1-humanoid-robot-used-grade-b")).toBe("/product/unitree-r1-edu-u1-humanoid-robot?condition=used");
    expect(Object.keys(LEGACY_USED_REDIRECTS)).toHaveLength(7);
  });
  it("does not redirect standalone used listings, new products or collections", () => {
    expect(getLegacyUsedRedirect("unitree-go2-quadruped-robot-dog")).toBeNull();
    expect(getLegacyUsedRedirect("pre-owned")).toBeNull();
    expect(getLegacyUsedRedirect("toString")).toBeNull();
  });
});
