// Shared by the guides and the sample addons that verify agreement with luau-lsp.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { Checker } from "luau-web-checker";

import { readDefinitionsSource } from "../api/load.ts";

const SETTINGS_KEY = "luau-lsp.types.disabledGlobals";

function readDisabledGlobals(root: string): string[] {
  const settings: unknown = JSON.parse(readFileSync(join(root, "definitions", "luau-lsp.settings.json"), "utf8"));
  const names: unknown =
    typeof settings === "object" && settings !== null
      ? Object.entries(settings).find(([key]) => key === SETTINGS_KEY)?.[1]
      : undefined;
  if (!Array.isArray(names) || !names.every((name): name is string => typeof name === "string")) {
    throw new TypeError(`definitions/luau-lsp.settings.json: ${SETTINGS_KEY} is not a list of names`);
  }
  return names;
}

/** Load the same WoW definitions and editor policy for every addon. Guides opt into strict mode. */
export async function createAddonChecker(
  root: string,
  addonDefinitions: Readonly<Record<string, string>>,
  strict: boolean,
): Promise<Checker> {
  const checker = await Checker.create({
    definitions: { "@wow": readDefinitionsSource(root), ...addonDefinitions },
    disabledGlobals: readDisabledGlobals(root),
    strict,
  });
  if (checker.unknownGlobals.length > 0) {
    const names = checker.unknownGlobals.join(", ");
    checker.dispose();
    throw new Error(`luau-lsp.settings.json disables globals that do not exist: ${names}`);
  }
  return checker;
}
