# Design Guidelines: Мини-доска дел (Task Tracker)

## Design Approach

**Selected Approach:** Design System - Linear-inspired minimalism
**Justification:** This is a utility-focused productivity tool where efficiency, clarity, and learnability are paramount. Linear's modern, minimal aesthetic provides the perfect foundation for a clean task management interface.

**Core Principles:**
- Ruthless simplicity - every element serves a clear purpose
- Breathing room - generous whitespace for cognitive ease
- Instant feedback - clear visual states for all interactions
- Scannable hierarchy - tasks should be instantly parseable

## Typography

**Font System:** Inter (via Google Fonts CDN)
- Primary: Inter (400, 500, 600 weights)
- Headers: 600 weight
- Body: 400 weight
- Interactive elements: 500 weight

**Type Scale:**
- App title/header: text-lg (18px) / font-semibold
- Task text: text-base (16px) / font-normal
- Metadata (timestamps): text-sm (14px) / font-normal
- Buttons/controls: text-sm (14px) / font-medium
- Empty state messages: text-base (16px) / font-normal

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 3, 4, 6, and 8
- Component spacing: p-4, p-6
- Element gaps: gap-2, gap-3, gap-4
- Margins: m-2, m-4, mb-6, mb-8
- Padding: p-2, p-3, p-4

**Container Structure:**
- Max-width: max-w-3xl (centered)
- Main padding: px-4 md:px-6
- Vertical rhythm: py-6 md:py-8

## Component Library

### A. Header Section
- App title positioned top-left
- Compact header with minimal height (h-16)
- Bottom border separator (border-b with subtle treatment)

### B. Task Input Area
- Full-width input field with rounded corners (rounded-lg)
- Input height: h-12
- Placeholder text: "Добавить новую задачу..."
- Submit on Enter key
- Add button positioned inline-right within input (icon: plus)

### C. Controls Bar
- Horizontal layout with sort controls
- Sort options as segmented control or dropdown
- Options: "Все" | "Активные" | "Завершённые" and "Новые → Старые" | "Старые → Новые"
- Positioned between input and task list
- Height: h-10

### D. Task List
- Each task as a card/row with hover state
- Single-column layout (no grid)
- Task structure (left to right):
  - Checkbox (w-5 h-5, rounded)
  - Task title (flex-1, truncate on overflow)
  - Timestamp (text-sm, muted)
  - Delete button (icon: trash, appears on hover)
- Task spacing: gap-2 between items
- Completed tasks: strike-through text, reduced opacity
- Empty state: centered message "Нет задач" with subtle icon

### E. Task States
- Default: clean white/neutral card
- Hover: subtle elevation or background shift
- Completed: strike-through text, checkbox filled
- Focus: visible focus ring on interactive elements

### F. Buttons & Controls
- Primary action (Add): solid button, rounded
- Icon buttons: w-8 h-8, centered icons, rounded
- Checkbox: custom styled, smooth transition on check
- Delete: icon-only, appears on task hover (desktop) or always visible (mobile)

### G. Icons
**Library:** Heroicons (via CDN)
- Plus icon (add task)
- Check icon (completed checkbox)
- Trash icon (delete)
- ChevronDown (sort dropdown if used)

## Animations

**Minimal, purposeful motion:**
- Task add: fade-in with subtle slide-down (150ms)
- Task complete: checkbox check animation (200ms)
- Task delete: fade-out (150ms)
- Hover states: opacity/background transitions (100ms)
- NO scroll animations or complex keyframes

## Responsive Behavior

**Mobile (< 768px):**
- Reduce container padding (px-4)
- Stack controls vertically if needed
- Show delete buttons always (not just hover)
- Smaller spacing (p-3 instead of p-4)

**Desktop (≥ 768px):**
- Center container with max-w-3xl
- Delete buttons appear on row hover
- Larger spacing for breathing room

## Accessibility

- All interactive elements keyboard accessible
- Visible focus states (focus:ring-2)
- ARIA labels for icon-only buttons
- Semantic HTML (form, list, checkbox inputs)
- Sufficient color contrast for all text (WCAG AA minimum)

## Special Considerations

**Empty States:**
- Show centered message when no tasks exist
- Include light icon (clipboard or check-circle)
- Encouraging copy: "Начните добавлять задачи"

**Data Attributes:**
- Use data-task-id for easier DOM manipulation
- data-completed for styling completed state

**Performance:**
- Debounce LocalStorage writes if needed
- Smooth transitions without janky reflows

This design creates a focused, distraction-free task management experience that prioritizes clarity and speed of use while maintaining visual polish.