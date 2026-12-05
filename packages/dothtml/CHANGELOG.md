# dothtml

## 6.9.2

### Patch Changes

- 8f57080: Add ISC LICENSE file to all packages.
- Updated dependencies [8f57080]
  - dothtml-interfaces@6.9.2

## 6.9.1

### Patch Changes

- 977167a: Fix consumer `tsc` failure (TS2344) in `LengthProp`. The default type argument `GKV` now includes `ReadableReactive<string>`, which did not satisfy the old `string | IReactive` constraint. The constraint is widened so style setter types typecheck again for packages that import `dothtml`.
- Updated dependencies [977167a]
  - dothtml-interfaces@6.9.1

## 6.9.0

### Minor Changes

- afd6761: Fix several 6.8.0 issues found while porting a real UI (class maps, events, types, and docs):

  - Class-map values now accept zero-arg getters and `dot.computed`. A computed or getter is evaluated instead of being treated as a truthy object, so a class can turn off. `bindAs` still works. Docs that disagreed on this now match the behavior.
  - Event handlers still receive a `SyntheticEvent`, but native fields such as `key`, `code`, and `button` are forwarded from the original event. `event.nativeEvent` remains available.
  - Event delegation is attached per root. Inside a component, listeners live on the shadow root, so non-composed events like `change` and `submit` fire. Events that do not bubble (`scroll`, `load`, `toggle`, and similar) are bound on the element itself. Checkboxes inside components no longer fail silently.
  - `autoComplete` accepts the full HTML autocomplete token set, not just `"on"` and `"off"`.
  - Style setters accept a computed whose value is a narrowed string union (for example `"black" | "white"`).
  - Multi-word HTML tags stay camelCase (`tHead`, `tBody`, `textArea`). Lowercase aliases (`thead`, `tbody`, `textarea`, and the other camelCase HTML tags) are documented and supported.
  - Docs no longer say updates flush on the next microtask. Updates flush asynchronously after the current task and microtasks; use `dot.flushSync()` when you need the DOM immediately.

### Patch Changes

- Updated dependencies [afd6761]
  - dothtml-interfaces@6.9.0

## 6.8.0

### Minor Changes

- a64658c: Improved type safety and fail-early error handling for agents (Phase 2.5c):

  ### Type Safety Improvements

  - **`this.el` in components**: Now throws a helpful error if accessed before the component is mounted (e.g., in constructor or build()). The error message directs developers to use lifecycle hooks like `mounted()` or `onEnter()` where `this.el` is guaranteed to be available.

  - **Bind validation**: The `{ bind: ... }` property now validates that you pass a signal or binding, not a plain value. If you accidentally write `{ bind: "text" }` instead of `{ bind: dot.state("text") }`, you'll get a clear error message explaining how to create a writable signal.

  ### Improved Error Messages

  - **`when` with function content**: Previously cryptic error 13 now includes helpful guidance: "Pass eager markup or a component instance: `dot.when(signal, dot.p('text'))` not `dot.when(signal, () => dot.p('text'))`. Use a zero-arg getter or computed for the condition, not the content."

  - **`each` with parameterized function**: Error 12 now clarifies: "Pass an array, a plain object, a signal, a binding, or a zero-arg getter: `() => items`"

  - **Keyed `each` validation**: When you use `dot.state(items, "id")` to create a keyed list, DOThtml now validates that items actually have the specified key property. If items don't have an "id" property, you'll get an error: "Items do not have the key property 'id'. The array was created with dot.state(items, 'id'), but the items don't have a 'id' property. Check your data or use a different key."

  ### Link Component

  - **Link mount props**: `Link` component now validates props and warns if neither `to` nor `name` is provided, helping catch common configuration mistakes.

  ### Documentation

  - Enhanced interface documentation to clarify when `this.el` is available
  - Updated error messages to align with documented preferred patterns
  - All changes maintain backward compatibility (minor release)

  These improvements make the preferred patterns easier to follow and catch common mistakes earlier with clearer error messages, especially helpful for AI coding agents.

### Patch Changes

- Updated dependencies [a64658c]
  - dothtml-interfaces@6.8.0

## 6.7.4

### Patch Changes

- ac8023f: Improve TypeScript types for store actions and getters. Actions and getters now have proper `ThisType` that includes signal-mapped state, eliminating the need for `as any` casts. Store hook return type is also properly typed instead of `any`.
- Updated dependencies [ac8023f]
  - dothtml-interfaces@6.7.4

## 6.7.3

### Patch Changes

- db4ae65: **DX Fix: Add `this.el` to component instances**

  Components can now access their host custom element via `this.el` in lifecycle hooks like `onEnter()` and `mounted()`. This aligns the runtime with the documentation and enables animations as shown in docs:

  ```typescript
  class MyModal extends DotComponent {
    onEnter() {
      this.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    }
  }
  ```

  **Documentation improvements:**

  - Added parent listener examples for custom events (via mount options or `.on()`)
  - Added multi-child named slot example using fluent chaining
  - Clarified difference between component lifecycle `onEnter` and element `.onEnter(el => ...)`

- Updated dependencies [db4ae65]
  - dothtml-interfaces@6.7.3

## 6.7.2

### Patch Changes

- 21e4942: Fix TypeScript types for `dot.each` to accept keyed list signals without casting. Split array and dictionary overloads so `ISignal<T[]>` from `dot.state(items, "id")` type-checks correctly without `as any`.
- Updated dependencies [21e4942]
  - dothtml-interfaces@6.7.2

## 6.7.1

### Patch Changes

- Updated dependencies [515c38a]
  - dothtml-interfaces@6.7.1

## 6.7.0

### Minor Changes

- Zero-arg getters work on attributes.
- Promote zero-arg getters on attributes, `.attr()`, and text content (wrapped in `dot.computed`). Throw error 15 on leftover functions and on `bind` getters. Event handlers, style builders, and ref callbacks are unchanged.

### Patch Changes

- Updated dependencies
- Updated dependencies
  - dothtml-interfaces@6.7.0

## 6.6.0

### Minor Changes

- Accept zero-arg getters on `each`, `when`, and `otherwiseWhen` (wrapped in `dot.computed`).
- Throw on invalid collections (error 14) and function then-content (error 13); arity-1 collection or condition (error 12).
- Docs: lists & conditionals page with derived-list recipes and anti-examples.

### Patch Changes

- Updated dependencies
  - dothtml-interfaces@6.6.0

## 6.5.4

### Patch Changes

- Fix `dot.when` ignoring `dot.computed` conditions by unwrapping Computed signals in `reduceReactive`.
- Support nested reactivity during batch rendering by switching from parentElement to parentNode for DOM validation.
- Updated dependencies
  - dothtml-interfaces@6.5.4

## 6.5.3

### Patch Changes

- Linking to error pages md on project website from non-dev browser console.
- Updated dependencies
  - dothtml-interfaces@6.5.3

## 6.5.2

### Patch Changes

- Better error messages.
- Updated dependencies
  - dothtml-interfaces@6.5.2

## 6.5.1

### Patch Changes

- Fix bug with bindings where SyntheticEvent.target was set to the component's host element, the shadow DOM, rather than the actual element that triggered the event.
- Updated dependencies
  - dothtml-interfaces@6.5.1

## 6.5.0

### Minor Changes

- Upgraded theme provider to support stylesheets as a string rather than forcing use of the style builder. Also enhanced typing for many of the style-related callbacks.

### Patch Changes

- Updated dependencies
  - dothtml-interfaces@6.5.0

## 6.4.1

### Patch Changes

- Fix regression in theme provider that caused themes to be lost when lists were modified.
- Updated dependencies
  - dothtml-interfaces@6.4.1

## 6.4.0

### Minor Changes

- Added theme builder pattern.

### Patch Changes

- Updated dependencies
  - dothtml-interfaces@6.4.0

## 6.3.3

### Patch Changes

- Bugfix for another signal fix. Better equity check for NaN values.
- Updated dependencies
  - dothtml-interfaces@6.3.3

## 6.3.2

### Patch Changes

- Bugfix for range input types getting set to NaN by bindings.
- Updated dependencies
  - dothtml-interfaces@6.3.2

## 6.3.1

### Patch Changes

- Fix math and svg syntax to match spec.
- Updated dependencies
  - dothtml-interfaces@6.3.1

## 6.3.0

### Minor Changes

- New SVG builder.

### Patch Changes

- Updated dependencies
  - dothtml-interfaces@6.3.0

## 6.2.0

### Minor Changes

- Make `h` a formal alias to `html` and fix several issues with SVG rendering.

### Patch Changes

- Updated dependencies
  - dothtml-interfaces@6.2.0

## 6.1.0

### Minor Changes

- New feature on Signals, making them proxy-aware, and automatic array reactivity.

### Patch Changes

- Updated dependencies
  - dothtml-interfaces@6.1.0

## 6.0.9

### Patch Changes

- Robost type checking in resolveRoot function and new isVType helper to fix outstanding edge cases in certain helper methods. Comprehensive refactor.
- Updated dependencies
  - dothtml-interfaces@6.0.9

## 6.0.8

### Patch Changes

- Fixes another issue with empty method caused by a failure of the previous instanceof-based solution. Also, adds a `version` field on the root `dot` object.
- Updated dependencies
  - dothtml-interfaces@6.0.8

## 6.0.7

### Patch Changes

- Fix several helper methods from bug preventing targetting elements. E.g. dot("#my-div").empty() would incorrectly empty the last child of the target, rather than the target itself.
- Updated dependencies
  - dothtml-interfaces@6.0.7

## 6.0.6

### Patch Changes

- Fix styling typings + bug fix for empty().
- Updated dependencies
  - dothtml-interfaces@6.0.6

## 6.0.5

### Patch Changes

- Polymorphic mounting.
- Updated dependencies
  - dothtml-interfaces@6.0.5

## 6.0.4

### Patch Changes

- Implement changeset. Fix minor regressions.
- Updated dependencies
  - dothtml-interfaces@6.0.4
