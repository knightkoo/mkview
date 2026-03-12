# Collapse Sidebar Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a top-left collapse control for the editor sidebar and let the preview occupy full width when the sidebar is collapsed.

**Architecture:** Keep collapse state in `src/App.tsx`, render the button inside `src/components/MarkdownInputPanel.tsx`, and switch the CSS grid columns based on the collapse state. Add a pinned reopen control rendered by `App.tsx` only while collapsed.

**Tech Stack:** React, TypeScript, Vite, Testing Library, CSS

---

### Task 1: Document the change

**Files:**
- Create: `docs/plans/2026-03-13-collapse-sidebar-design.md`
- Create: `docs/plans/2026-03-13-collapse-sidebar-implementation-plan.md`

**Step 1: Save the validated design**

Write the approved UI/state/testing notes into the design document.

**Step 2: Save the implementation plan**

Capture the exact files and TDD workflow for the feature.

### Task 2: Add the failing behavior tests

**Files:**
- Modify: `src/App.test.tsx`

**Step 1: Write the failing test**

Add tests covering collapse and reopen behavior through the rendered controls.

**Step 2: Run test to verify it fails**

Run: `npm test -- --runInBand src/App.test.tsx`
Expected: FAIL because the collapse/reopen controls do not exist yet.

### Task 3: Implement the collapse UI and layout

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/MarkdownInputPanel.tsx`
- Modify: `src/styles.css`

**Step 1: Write minimal implementation**

Add `sidebarCollapsed` state, collapse/reopen controls, conditional grid sizing, and the new header/button styles.

**Step 2: Run targeted tests**

Run: `npm test -- --runInBand src/App.test.tsx`
Expected: PASS

### Task 4: Verify the full app

**Files:**
- Modify: `src/App.test.tsx`
- Modify: `src/components/MarkdownInputPanel.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`

**Step 1: Run the full test suite**

Run: `npm test`
Expected: PASS

**Step 2: Run the production build**

Run: `npm run build`
Expected: PASS with the existing large chunk warning only.
