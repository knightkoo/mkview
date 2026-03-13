# Refresh Source Persistence Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Keep the current Markdown content after browser refresh without persisting it beyond the current browser session.

**Architecture:** Initialize the editor source from `sessionStorage` in `src/App.tsx`, and write source updates back to that same storage key. Use an app-level test to verify a remount restores the latest edited content.

**Tech Stack:** React, TypeScript, Vitest, Testing Library

---

### Task 1: Add the failing persistence test

**Files:**
- Modify: `src/App.test.tsx`

**Step 1: Write the failing test**

Add a test that edits the Markdown source, unmounts the app, remounts it, and expects the edited value to be restored.

**Step 2: Run test to verify it fails**

Run: `npm test -- src/App.test.tsx`
Expected: FAIL because the source is currently initialized from sample content only.

### Task 2: Persist the source for refresh

**Files:**
- Modify: `src/App.tsx`

**Step 1: Write minimal implementation**

Read the initial source from `sessionStorage` and write source changes back to a dedicated key.

**Step 2: Run the targeted tests**

Run: `npm test -- src/App.test.tsx`
Expected: PASS

### Task 3: Verify the app

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.test.tsx`

**Step 1: Run the full test suite**

Run: `npm test`
Expected: PASS

**Step 2: Run the production build**

Run: `npm run build`
Expected: PASS
