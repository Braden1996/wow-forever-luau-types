import { describe, expect, test } from "bun:test";

import type { SearchEntry, SearchKind } from "../../lib/api/indexes.ts";
import { searchSymbols } from "./search-core.ts";

const entries: SearchEntry[] = [
  ["C_QuestLog", "namespace", "/api/namespaces/C_QuestLog/", 0],
  ["C_QuestLog.GetInfo", "function", "/api/namespaces/C_QuestLog/#GetInfo", 0],
  ["C_QuestLog.GetInfoForQuest", "function", "/api/namespaces/C_QuestLog/#GetInfoForQuest", 0],
  ["Button:SetText", "method", "/api/widgets/Button/#SetText", 0],
  ["QuestInfo", "structure", "/api/structures/QuestInfo/", 0],
  ["QuestFrame_OnLoad", "function", "/api/globals/q/#QuestFrame_OnLoad", 1],
  ["PLAYER_LEVEL_UP", "event", "/api/events/PLAYER_LEVEL_UP/", 0],
];

describe("searchSymbols", () => {
  test("ranks exact leaves above prefixes, substrings and subsequences and omits misses", () => {
    const names = ["GetName", "GetQuestInfo", "TryGetInfo", "GetInfoForQuest", "GetInfo"];
    const methods: SearchEntry[] = names.map((name) => [
      `C_QuestLog.${name}`,
      "function",
      `/api/namespaces/C_QuestLog/#${name}`,
      0,
    ]);
    const hits = searchSymbols(methods, " GetInfo ", undefined);
    expect(hits.map((hit) => hit.entry[0])).toEqual([
      "C_QuestLog.GetInfo",
      "C_QuestLog.GetInfoForQuest",
      "C_QuestLog.TryGetInfo",
      "C_QuestLog.GetQuestInfo",
    ]);
    const scores = hits.map((hit) => hit.score);
    expect(new Set(scores).size).toBe(4);
    expect(Math.min(...scores)).toBeGreaterThan(0);
    expect(searchSymbols(entries, "zzz", undefined)).toEqual([]);
  });

  test("finds events by initials", () => {
    expect(searchSymbols(entries, "plu", undefined).map((hit) => hit.entry[0])).toEqual(["PLAYER_LEVEL_UP"]);
  });

  test("finds a namespace member by its leaf name", () => {
    expect(searchSymbols(entries, "GetInfo", undefined)[0]?.entry[0]).toBe("C_QuestLog.GetInfo");
  });

  test("ranks untyped functions below typed ones", () => {
    const names = searchSymbols(entries, "quest", undefined).map((hit) => hit.entry[0]);
    expect(names.indexOf("QuestFrame_OnLoad")).toBeGreaterThan(names.indexOf("QuestInfo"));
  });

  test("filters by kind", () => {
    const kinds = new Set<SearchKind>(["event"]);
    expect(searchSymbols(entries, "l", kinds).map((hit) => hit.entry[0])).toEqual(["PLAYER_LEVEL_UP"]);
  });

  test("an empty query returns nothing", () => {
    expect(searchSymbols(entries, "   ", undefined)).toEqual([]);
  });
});
