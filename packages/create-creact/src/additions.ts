import type { JsonObject } from "./layer.ts";

// The major a layer file is written for. pnpm add leaves a listed range alone,
// so without this a rerun would write the file and keep a package it breaks on.
const MAJORS: Readonly<
  Partial<Record<string, { readonly major: number; readonly file: string }>>
> = {
  outtrue: { major: 1, file: "oxlint.styling.ts" },
};

// The names to pass to pnpm add: those not listed yet, and those listed below
// the major their layer file needs. A project that changed the file keeps both,
// as its version still fits the package it has.
export function toAdd(
  names: readonly string[],
  ranges: JsonObject,
  outcomes: Readonly<Partial<Record<string, string>>>
): readonly string[] {
  return names.flatMap((name) => {
    const range = ranges[name];

    if (range === undefined) return [name];

    const needs = MAJORS[name];

    if (needs === undefined || outcomes[needs.file] === "kept") return [];

    const major = /^[\^~]?(\d+)(?:\.|$)/.exec(
      typeof range === "string" ? range : ""
    )?.[1];

    return major !== undefined && Number(major) < needs.major
      ? [`${name}@^${needs.major}`]
      : [];
  });
}
