# Collapse Sidebar Design

## Goal

Add a compact "Collapse sidebar" control at the top of the left input panel so the editor can be hidden and the preview can expand to full width.

## Recommended Approach

Use a single `sidebarCollapsed` boolean in `App.tsx` as the source of truth for layout. Pass collapse and expand callbacks into the relevant UI. When collapsed, switch the app grid to `0px 0px minmax(0, 1fr)` so the preview consumes the full viewport width and the resize handle disappears with the editor.

## Alternatives Considered

1. CSS-only hiding with opacity/visibility
Keeps layout state implicit, but the hidden panel and resize gutter still complicate hit testing and accessibility.

2. Off-canvas sidebar
Would support animation and richer editor interactions later, but adds more structure than this viewer currently needs.

## UI Behavior

- The left panel gets a top header row with a button labeled `Collapse sidebar`.
- The button uses icon + text styling matching the provided reference.
- When collapsed, the preview fills the available width.
- A slim reopen button remains pinned to the left edge of the viewport.
- Reopening restores the prior editor width.

## State and Data Flow

- `App.tsx` owns `sidebarCollapsed` and `inputWidth`.
- `MarkdownInputPanel.tsx` becomes responsible for rendering the collapse button, but not for owning collapsed state.
- The preview remains stateless relative to sidebar visibility.

## Testing

- Add an app-level test proving collapse hides the input panel from the layout and shows the reopen control.
- Add an app-level test proving expand restores the split layout.
- Preserve existing resize and file-drop behaviors.
