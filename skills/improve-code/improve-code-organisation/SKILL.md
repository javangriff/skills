---
name: improve-code-organisation
description: Reorganises code so a human can read it top to bottom and follow what it does, in any language or framework. Groups code by logical concern instead of by declaration kind, separates pure logic from side effects, renames vague names, and pulls out a named step only when it earns its place. Use when a file feels hard to follow, has state, derived values, side effects, and handlers for unrelated features interleaved, mixes concerns in one file, has vague names, or when the user asks to "improve code organisation", "tidy up this file", "tidy up this component", "clean up the script", "group related logic", "separate concerns", "improve naming", "extract a composable", "extract a hook", or "split this module". Reach for this whenever a file, class, or Vue component's script setup block is long, scattered, or hard to scan, even if the user only vaguely says it "needs a cleanup".
---

# Improve Code Organisation

Reorganise code so someone who has never seen it can read it top to bottom and understand what it does, without jumping around and without already knowing how it works. Every rule below serves that test.

This skill is **behaviour-preserving**. You move, group, rename, and occasionally extract code. You never change what it does. Runtime behaviour and the file's public interface stay identical, unless the user approves a change to the interface (see Naming).

## Framework references

Some frameworks have their own rules for order, extraction, and the traps a move can spring. Before you start, check the target against this table and read every matching reference in full. Its rules sit on top of this file and win where they are more specific.

| Target | Reference |
| --- | --- |
| Vue 3 single-file component (`.vue`) | `references/vue.md` |

No match: apply the principles below in the idiom of the language and framework you find.

## Principles

### Group by concern

A concern is a thing the code *does*: "date-range filtering", "row selection", "retry and backoff", "parsing the config". It usually owns a mix of state, derived values, side effects, and handlers. Keep all of one concern together, and keep different concerns apart. Do not sort code by declaration kind (all the state, then all the derived values, then all the handlers), because that scatters every feature across the file.

### One reason to change

Read single responsibility as *one reason to change*, not *does one thing*. Code that changes together lives together. Code that changes for different reasons is kept apart. This is the test for where a concern's boundary falls, and for whether two concerns are really one.

### Pure core, effects at the edges

Separate calculation from side effects (I/O, mutation, timers, logging, framework reactivity). A calculation goes in a plain function that takes inputs and returns an output, with no hidden reads of shared state. Effects stay at the edges, small and obvious, and call into the pure code. Pure functions are easier to name, test, and move. Where pure logic sits tangled inside an effect, pull it out into a function in the same file.

### One level of abstraction per function

A function reads either as a summary of named steps or as the detail of one step, not both. When a high-level function drops into low-level detail halfway through, give that detail a name.

### Locality and explicit dependencies

Declare things close to where they are used. Pass inputs explicitly rather than reading shared state from a distance. Keep dependencies between concerns flowing one way. A concern that reaches into another's internals is a seam in the wrong place.

### Don't split too finely

This is the failure to fear most. Pushed too far, the principles above produce a dozen tiny functions, and the reader jumps between all of them to rebuild what one readable block said. That is worse than the tangle it replaced.

A function earns its place only when at least one of these holds:

- Its name is simpler than its body, so the caller reads better without opening it.
- It isolates a pure calculation from an effect.
- It is called from more than one place.

Inline it back, or don't extract it, when:

- Its body is one line and its name restates that line.
- The reader has to open it to understand the caller anyway.
- It only forwards to another function, or threads parameters through to one.
- It belongs to a chain where each function calls the next exactly once.

Prefer a few deep functions with small, clear interfaces over many shallow ones.

## Naming

A good name is the cheapest documentation there is. Rename before you comment.

- **Name what it does, not how or when.** `selectRow` over `handleClick`; `activeSubscriptions` over `filteredList`.
- **Match the shape people expect.** Functions are verbs. Booleans read as questions (`is`, `has`, `can`, `should`). Collections are plural.
- **Scale length to scope.** A one-letter name is fine in a three-line loop. A module-level name must explain itself to a stranger.
- **Ban empty words:** `data`, `info`, `item`, `value`, `handle`, `process`, `manager`, `helper`, `util`, `temp`, `obj`. Name the thing the word stands in for.
- **One word per idea.** Don't call the same operation `fetch` in one place, `load` in another, and `get` in a third. Use the vocabulary the domain and the rest of the repo already use.

Rename internal names that are vague or misleading; a name that already says what it holds stays as it is, so the diff carries only renames that earn their review. When the user asked only to reorganise, keep renames to the names that would confuse a reader. A rename of anything another file depends on (an export, a public method, a prop, an emitted event, a route or API field, a name a template uses) changes the interface: propose it and ask first.

## When NOT to extract to a new file

Default to organising **in place**. A function in the same file is cheap. A new file (a module, class, hook, or composable) is indirection, and is only worth it when the logic is genuinely reused, or when a concern is large and self-contained enough that lifting it out makes the original meaningfully easier to read. **Always ask the user before creating a new file**: propose it, explain why, and let them decide.

## Process

### 1. Read and identify the concerns

Read the whole file, and whatever consumes it closely (a template, the callers of a class). Name the distinct concerns. Note the vague names, the pure logic tangled in effects, and any over-split helpers.

Match how much you confirm to how much could go wrong. When the file is small and the grouping obvious, go ahead and show the grouping in your reply; the user can see it and push back. When the file is large, the concerns are ambiguous, or you plan many renames, list the concerns and renames first and wait for agreement, because regrouping a big file the wrong way is expensive to undo. If no one can answer, take the cautious reading: do the in-place grouping and internal renames, and leave anything that needs approval as a proposal.

### 2. Decide the order

A predictable top-to-bottom shape:

1. Imports
2. The file's declared interface: its inputs, configuration, and public types
3. External wiring: injected dependencies, clients, stores, context
4. **One block per concern**, holding *all* of that concern's state, derived values, side effects, and handlers, in that order
5. Anything genuinely cross-cutting that doesn't belong to a single concern

A constant or configuration value used by one concern lives with that concern, at the top of its block, so the reader meets it where it matters. Keep it at the top of the file when several concerns share it, or when the language or repo convention puts constants there. Check the neighbouring files; with nothing to check, follow the language's style guide (Python's PEP 8, for one, puts module constants at the top). Pure helpers that don't depend on the file's state sit with the concern that uses them. Where the language forces an order (declarations before use, a member order a linter enforces), keep within it and group as far as it allows.

### 3. Group, rename, and separate

Move code so each concern is contiguous. Apply the agreed renames. Pull tangled pure logic out of effects into named functions. Inline helpers that fail the over-splitting test.

Move code; don't rewrite it. Turning a loop into `filter`/`map`, merging two branches into one, or adding types along the way may each be fine, but they are a different change with a different review, and they hide the move in the diff. Leave statement bodies as they are apart from the renames you made, and keep the file's own spacing inside a block.

When one concern calls into another (sorting resets the page), declare the shared piece early, above the caller, and keep every handler inside its own concern's block. Declaring one piece of state a little early costs less than splitting a block, and nothing ends up used above where it is defined.

Let the grouping carry the structure. Don't add section-header comments to mark the boundaries: well-grouped code shows its own seams, and structural headers drift the moment code moves. If a concern is hard to follow without a label, that is a sign it should become its own unit (step 4), not get a comment. Keep the comments already in the file, moved with their code.

### 4. Extract to a new file only when it earns it (ask first)

If a concern is reused or large and self-contained, propose lifting it out, in the unit the framework uses for shared logic. Follow where the repo already keeps such units. Absent a convention:

- Co-locate the new file with the one it came from, or put it in the repo's shared directory if it is reused elsewhere.
- Expose only what the original file actually uses.
- Preserve types and names, so the move reads as a move.

The original then reads as a summary of its concerns, one call per concern.

### 5. Verify nothing changed

Behaviour preservation is the whole contract, so prove it. Find the repo's own typecheck, unit-test, and lint commands (`package.json` scripts, an Nx or Turbo target, a Makefile, the CI config) and run them on the affected project:

- Typecheck or compile: names still resolve, which catches a missed import or a rename that didn't reach every use.
- Unit tests for the file: existing tests still pass.
- Lint: no new issues. Never suppress a rule to get there.

### 6. Reply briefly

Lead with what changed: the concerns as you grouped them and any functions you pulled out or folded in, in a few lines. Then the renames you made, the proposals that need the user's approval, and what you ran to verify. Leave out any heading with nothing under it, and don't restate the rules you followed or use this skill's own vocabulary; say what you did in the terms of the user's code. A reorganisation of a small file deserves a reply of a few lines. Keeping it short does not mean dropping what matters: if you noticed a bug or hazard while reading, name it in a short bullet and leave it unfixed: what goes wrong and when it happens, not how to fix it. Keep those notes to the few that matter most; they support the reorganisation, not replace it.

## Guard rails

- **Keep evaluation order where it matters.** Moving a statement that runs at load time, registers something, or reads a value another statement sets can change behaviour. Check before you move it.
- **Leave framework-managed state in its framework.** State owned by a query library, a store, or a framework primitive stays there; do not reshuffle it into ad-hoc variables.
- **Rename every use.** Search for each renamed symbol, including strings, templates, and tests, not only what the compiler sees.
- **Match the file's formatting.** Semicolons, quotes, and line width follow the surrounding code and the repo's formatter.
