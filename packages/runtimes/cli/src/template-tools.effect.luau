--!strict
-- Lune installs definitions under the Windows profile, but luau-lsp resolves
-- the template's ~/.lune alias relative to HOME, even on Windows.
local process = require("@lune/process")

local home = if process.os == "windows" then process.env.USERPROFILE else process.env.HOME
if not home or home == "" then
	error("Cannot locate Lune type definitions without a home directory")
end

local result = process.exec("luau-lsp", {
	"analyze",
	"--platform=standard",
	"--flag:LuauSolverV2=true",
	"templates/addon/.lune/types.luau",
}, { env = { HOME = home }, stdin = "" })
if not result.ok then
	error("Template type check failed:\n" .. result.stdout .. result.stderr)
end
