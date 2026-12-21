--!strict
-- Generator stages work with the LuaCATS AST and its Luau printer.
local Ast = require("./luacats/ast")
local Printer = require("./luacats/print")

export type Type = Ast.Type
export type Param = Ast.Param
export type Resolver = Printer.Resolver

return Printer
