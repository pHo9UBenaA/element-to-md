# Canon TDD — definition

> This document fixes the project's working definition of "TDD" so that
> every contributor uses the same canon. The canon is Kent Beck's 2023-12
> clarification (translated by t-wada). It overrides any ambient "TDD"
> usage in conversation, commit messages, or CLAUDE.md.

## Definition (Beck, t-wada translation; restated in English)

TDD is a **programming workflow**. When a programmer changes system
behaviour, the goal state is:

- Everything that previously worked still works.
- The new behaviour works as expected.
- The system is ready for further change.
- The programmer and their colleagues are confident in the above.

## Two kinds of design (do not conflate)

- **Interface design** — how the behaviour should be invoked (logical
  design). The shape of the API the caller sees.
- **Implementation design** — how the behaviour should be implemented
  (physical design). The structure of the code that satisfies the
  interface.

TDD separates these by phase. Step 2 (write one test) is interface
design. Step 4 (refactor) is implementation design.

## The workflow — List → Red → Green → Refactor → Repeat

### Step 1 — Test list

Enumerate the expected behaviours of the change exhaustively: the
happy path, the timeout case, the missing-key case, and so on. This
is **behavioural analysis**, not implementation planning.

### Step 2 — Write one test

Write a single, truly automated test with arrange / act / assert.
Confirm it fails.

### Step 3 — Make the test pass

Change the system so the test passes. **No refactoring in this step.**

### Step 4 — Refactor if needed

Improve the internal structure without changing behaviour.

### Step 5 — Repeat until the list is empty

Continue until the list is empty.

## Concepts that are NOT TDD

- **Automated Testing** — using a framework to execute test code.
- **Developer Testing** — the developer writes the automated tests.
- **Test-First Programming** — writing the test before implementation,
  without the list/red/green/refactor discipline.

A `test:` commit that adds coverage to existing, already-working code
is developer testing, not TDD. Use `chore(test):` or `refactor(test):`
for such commits.
