# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org).

## [Unreleased]

## [0.7.3] - 2026-12-28

### Changed

- The addon template now checks compiled Lua against its declared host globals and reports unknown names.
- The generator and documentation use Sergeant 0.34.1 and Woof 0.3.7. The definition file is unchanged from 0.7.2.

## [0.7.2] - 2026-12-18

### Fixed

- Restore the definitions and API metadata at the root of the Woof archive. Version 0.7.1 put them in a subdirectory.

## [0.7.1] - 2026-12-18

### Changed

- Verify generated definitions and build the documentation with Woof 0.3.6 and Sergeant 0.27.1. Linux builds use the default memory limit.

## [0.7.0] - 2026-11-27

### Added

- `woof.toml` package manifest and a `woof`-native release archive (`wow-forever-luau-types-0.7.0.zip`, with `woof.toml` at archive root alongside `wow-forever.d.luau` and metadata) attached to every GitHub release alongside the raw definition assets and `SHA256SUMS`.

### Changed

- Migrated workspace orchestration, formatting, linting, strict typechecking, and unit tests from `moon` and `dprint` to [Sergeant](https://github.com/Braden1996/sergeant) (`v0.14.0`) with the `woof`, `luau`, `lune`, `actionlint`, `zizmor`, and `lychee` plugins.
- Moved the pure converter core and its colocated `*.spec.luau` suites into `packages/generator/src/` (`@wow-forever-luau-types/generator`) for symbol-cached `sgt check` and `sgt test`.
- Updated CI and release workflows to verify cold via `sgt doctor`, `sgt check`, `sgt test`, and `woof.toml` tag validation.
- The addon template pins the v0.6.0 definitions.

## [0.6.0] - 2026-11-16

### Changed

- **Breaking:** each non-flag enum is an opaque type of its own (`Enum_ItemQuality`, 799 of them) instead of
  `number`. A function that takes an enum accepts only that enum's values, not a bare number or another enum's value,
  and two values of one enum compare with `==`, `<` and `<=`. Flag enums, bag indices, expansion levels and Mythic+
  season IDs stay numbers. The 25 functions and 3 events whose documentation types an enum's values as a plain number
  carry the enum (`GetLootSlotInfo`, `GetCurrentBindingSet`, `LoadBindings`, `CONFIRM_SUMMON`), and the generator
  fails when a `number` slot named like an opaque enum has no rule (`generator/rules/enums.luau`).
- Structures are no longer declared as another, unrelated structure plus extra fields just because they happen to
  contain its fields: `SpecializationInfoResult` was `AlliedRaceRacialAbility & { ... }`. They are written out in
  full. The 32 UI widget visualization infos instead share a new `UIWidgetVisualizationInfoBase` with the 12 layout
  and animation fields they all carry.
- The addon template pins the v0.5.0 definitions (it was still on v0.2.0).

### Fixed

- `GameTooltip` and `ItemRefTooltip` have their template's data methods: `GameTooltip:SetBagItem(bag, slot)`,
  `SetSpellByID`, `SetUnit`, `SetHyperlink` and 66 more were "not found". They are declared on a new
  `GameTooltipDataMixin` widget type that extends `GameTooltip`, one `Set<X>` per `C_TooltipInfo.Get<X>` accessor
  with that accessor's documented parameters; the result is untyped, as no source documents it. A plain
  `CreateFrame("GameTooltip")` still has none of them.
- A structure the addon only passes in leaves out the fields the documentation gives a default:
  `C_SpecializationInfo.GetTalentInfo({ tier = 1, column = 2 })`, `PlaySoundWithOptions({ soundKitID = id })`,
  `CreateFrameOptions`, the JSON and CBOR serialization options and 8 more. Structures the client also hands back keep every field
  required.

## [0.5.0] - 2026-11-16

### Added

- A step-by-step tutorial on the documentation site, "Your first addon": saved data, typed events, a draggable window
  and a slash command, from the TOC file to playing it in game.

### Fixed

- Widget constants the client defines in full are closed unions: `BlendMode`, `WrapMode`, `FilterMode`,
  `Orientation`, `LoopType`, `SmoothingType`, `CurveType`, `InsertMode`, `FontAlphabet` and
  `SimpleButtonStateToken`, so a misspelt blend mode is an error.
- `AnimationGroup:CreateAnimation("Alpha")` returns an `Alpha` (one overload per animation type), and a misspelt
  type is an error.
- `TextureBase:SetTexture` takes a file ID (`SetTexture(134400)`) and closed wrap and filter modes;
  `SetFontObject` and the button font setters take a font object's name; `SetFormattedText` takes its format
  arguments; `SetAttribute` takes and `GetAttribute` returns any value.
- `Frame:RegisterEventCallback`, `RegisterUnitEventCallback` and the global (un)register callback functions take
  only real event names.
- 1,135 C API functions and 10 GameTooltip methods that the annotations declare without a single type (the wiki
  stubs) are untyped (`...unknown`) instead of typed as returning nothing: `local link = GetTalentLink(...)` no
  longer types as `nil`. The C API coverage figure drops from 99.8% to 83.4% accordingly.
- A parameter the annotations name but do not type no longer makes a documented required argument optional
  (`Minimap:PingLocation`, `Minimap:SetZoom`, the blob setters, `GameTooltip:AddFontStrings`).
- `HookScript` requires a handler, as documented; only `SetScript` takes `nil`.
- `LuaCurveObject` and `LuaColorCurveObject` extend `LuaCurveObjectBase`: `C_CurveUtil.CreateCurve():SetType(...)`
  and passing a curve to `LuaDurationObject:EvaluateRemainingPercent` type-check.
- The structures and callback types in Blizzard's shared documentation files are read (`DiscordInfo`,
  `TimedSignalMap`'s callback and 17 more), and `VoiceChatID`, `ClubMemberOpaqueId`, `UnitCastBarID`,
  `DurationTextBinding` and `LuaValueVariant` resolve to real types instead of `unknown` or an any-table:
  `C_AddOnProfiler.MeasureCall` takes a function and `SerializeJSON` a number.

## [0.4.1] - 2026-11-16

### Fixed

- Unit tokens are strings (`UnitToken`), not `Enum.UnitTokenType` numbers, where the documentation names that
  enumeration: `Frame:RegisterUnitEvent` and `RegisterUnitEventCallback` accept `"player"`, `Frame:IsEventRegistered`
  and `UnitPositionFrame:GetMouseOverUnits` return strings, `UnitPositionFrame:SetUnitColor` takes one, and the
  `NAME_PLATE_UNIT_ADDED`/`_REMOVED` payloads (and their `FORBIDDEN_` twins) carry a string `unitToken`.

### Changed

- The documentation site takes its theme and components from the `starlight-warcraft` package.

## [0.4.0] - 2026-11-16

### Changed

- **Breaking:** every result of a call that may return nothing at all is optional (`T?`). Blizzard's documentation
  marks such calls with `MayReturnNothing` (already optional) or with a precondition whose FailureMode is ReturnNothing,
  such as `RequiresValidActionSlot`, `HasRestrictions` or `RequiresClubsInitialized`: about 150 functions and widget
  methods (`C_ActionBar.GetActionCharges`, `C_ActionBar.HasAction`, `C_CVar.SetCVar`, ...) that returned `T` now return
  `T?`, so strict code must check for nil before using the result. It applies to every call shape, including the
  annotations' overloads and callback results. These are the APIs `api-shapes.json` already marked `absent`; its
  shapes are unchanged. `report.json` (`absentResults`) and `COVERAGE.md` count them by reason.

## [0.3.0] - 2026-11-15

### Added

- `definitions/api-shapes.json`: the result shape of every function and widget method (`maybe`, `record` with named
  results, `value`, `void`, `variadic`, `protected`, ...), with `absent` reasons, callback parameters and a
  boolean-first marker, for libraries that wrap the API. `generator:coverage` checks it lists exactly what
  `coverage.json` lists; it ships with each release.
- A documentation site at [braden1996.github.io/wow-forever-luau-types](https://braden1996.github.io/wow-forever-luau-types/):
  guides, plus an API reference generated from the definitions, with cross-linked types, hover cards and symbol
  search.
- Every Luau example on the site is type-checked at build time by Luau's own checker (luau-web-checker, the new
  solver), and its identifiers show their types on hover; API symbols open their reference cards. A test keeps that
  checker in agreement with luau-lsp on `tests/pass`, `templates/` and `tests/fail`.
- `templates/addon`: a ready-to-copy addon with VS Code and Zed settings, a pinned type checker and darklua build
  (Luau to Lua 5.1), a typed shared namespace, SavedVariables and typed event handlers. CI type-checks and builds it.
- Contributor setup: moon task orchestration (`moon run :check` is the gate), lefthook git hooks, dprint and lychee,
  VS Code tasks and extensions, Zed settings.
- A weekly `upstream` workflow that moves the upstream pins and opens a pull request; Dependabot for actions.

### Changed

- CI is one cold `moon run :check` job (zizmor now part of the gate, pinned by mise); the coverage base falls back to
  main on dispatches and new branches; the release verifies on a read-only job, publishes from a separate one, and
  only from tags on main (pre-release tags publish as pre-releases).
- `SECURITY.md`, and an issue form for wrong types of documented APIs.

### Removed

- Renovate.

## [0.2.0] - 2026-11-15

### Changed (breaking)

- The definitions now require Luau's **new type solver** (`luau-lsp.fflags.enableNewSolver`,
  `--flag:LuauSolverV2=true`, the default in `luau-analyze`). v0.1.0 failed to load under the new solver.
- Types come first from Blizzard's own API documentation for the Forever client (`Gethe/wow-ui-source`, `forever`),
  reconciled with the LuaCATS annotations by explicit rules; the C API is 99.8% typed.
- Widgets follow the client's real hierarchy (`Button → Frame → ScriptRegion → Object → FrameScriptObject`).
  `SetScript`, `HookScript`, `GetScript` and `HasScript` accept only that widget's own script names.
- `CreateFrame` is generic: `CreateFrame("Button")` returns a `Button`.
- No `any` in results: untyped APIs are `(...unknown) -> ...unknown`, and annotation `any` became `unknown`. The
  remaining `any` is limited to documented exceptions ("any table", "any function", script handler arguments).

### Added

- `EventPayloads` (every event's documented payload) and `EventHandler<E>`; `FrameEvent` is the client's event list.
- Structures that contain another's fields are derived (`Base & { ... }`).
- `coverage.json` and `COVERAGE.md`: every function, widget method, event, structure, enum and widget type is typed,
  untyped or excluded with a reason. CI fails if a typed API loses its types.
- Converter snapshot tests, negative fixtures with exact expected diagnostics, a generated banner, a PR-title check
  and CODEOWNERS.

## [0.1.0] - 2026-11-15

### Added

- `wow-forever.d.luau`: luau-lsp definitions for the WoW: Forever client (1.60.1, interface 16001), converted from
  Ketho/vscode-wow-api's LuaCATS annotations and filtered against Ketho/BlizzardInterfaceResources' `forever` dump.
  It covers global functions and `C_*` namespaces, widgets as extern types with inheritance, structures and mixins,
  `Enum` and `Constants` from the client, and the client's event names as a closed `FrameEvent` union.
- Client APIs without an upstream annotation are declared untyped, so real APIs are never unknown globals.
- `report.json`: counts, dropped APIs, untyped APIs and unresolved annotation types.
- The converter (`generator/`, strict Luau run by Lune), a sample addon that type-checks with zero diagnostics, and
  negative samples that must produce specific errors.
- CI (freshness, samples, strict generator, StyLua, selene, typos, actionlint, zizmor), a tag-triggered release, and
  Renovate for tools, actions and both upstream pins.

[Unreleased]: https://github.com/Braden1996/wow-forever-luau-types/compare/v0.7.3...HEAD
[0.7.3]: https://github.com/Braden1996/wow-forever-luau-types/compare/v0.7.2...v0.7.3
[0.7.2]: https://github.com/Braden1996/wow-forever-luau-types/compare/v0.7.1...v0.7.2
[0.7.1]: https://github.com/Braden1996/wow-forever-luau-types/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/Braden1996/wow-forever-luau-types/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/Braden1996/wow-forever-luau-types/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/Braden1996/wow-forever-luau-types/compare/v0.4.1...v0.5.0
[0.4.1]: https://github.com/Braden1996/wow-forever-luau-types/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/Braden1996/wow-forever-luau-types/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/Braden1996/wow-forever-luau-types/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/Braden1996/wow-forever-luau-types/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/Braden1996/wow-forever-luau-types/releases/tag/v0.1.0
