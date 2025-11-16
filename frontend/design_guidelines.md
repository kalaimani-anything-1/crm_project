# MMX Trading CRM - Design Guidelines

## Design Approach: Design System (Utility-Focused)

**Selected Framework**: Modern Enterprise Productivity System
Drawing inspiration from Linear, Asana, and Material Design for data-intensive applications. This internal CRM prioritizes clarity, efficiency, and information density over visual flair.

**Key Principles**:
- Function over form: Every element serves a purpose
- Information hierarchy: Clear visual prioritization of critical data
- Consistency: Predictable patterns for faster learning
- Efficiency: Minimal clicks to complete tasks

---

## Core Design Elements

### A. Color Palette

**Light Mode**:
- Primary: 220 70% 45% (Professional blue for actions, links)
- Secondary: 220 20% 65% (Muted blue-gray for secondary actions)
- Background: 0 0% 98% (Near-white for main areas)
- Surface: 0 0% 100% (Pure white for cards, modals)
- Border: 220 15% 88% (Subtle borders)
- Text Primary: 220 25% 15% (Near-black)
- Text Secondary: 220 15% 45% (Muted for labels)

**Dark Mode**:
- Primary: 220 75% 55% (Brighter blue for contrast)
- Secondary: 220 15% 55% (Lighter gray-blue)
- Background: 220 20% 12% (Deep navy-black)
- Surface: 220 18% 16% (Elevated surfaces)
- Border: 220 15% 25% (Subtle borders)
- Text Primary: 220 10% 95% (Near-white)
- Text Secondary: 220 8% 65% (Muted labels)

**Status Colors** (Work in both modes):
- Success: 142 71% 45% / 142 76% 36% (Green)
- Warning: 38 92% 50% / 38 92% 45% (Amber)
- Error: 0 84% 60% / 0 72% 51% (Red)
- Info: 199 89% 48% / 199 89% 43% (Cyan)

**Stage Colors** (Workflow visualization):
- Sales: 260 60% 50% (Purple)
- Procurement: 200 70% 45% (Blue)
- Export Docs: 165 60% 45% (Teal)
- Finance: 142 60% 45% (Green)

### B. Typography

**Font Stack**: 
- Primary: 'Inter' or 'SF Pro Display' via Google Fonts
- Monospace: 'Fira Code' or 'JetBrains Mono' for IDs, codes

**Scale**:
- Display (Dashboard titles): text-3xl font-semibold (30px)
- Heading 1 (Page titles): text-2xl font-semibold (24px)
- Heading 2 (Section headers): text-xl font-semibold (20px)
- Heading 3 (Card titles): text-lg font-medium (18px)
- Body (Default text): text-base font-normal (16px)
- Small (Labels, metadata): text-sm font-normal (14px)
- Tiny (Timestamps, captions): text-xs font-normal (12px)

**Weights**: Regular (400), Medium (500), Semibold (600)

### C. Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16** for consistent rhythm
- Component padding: p-4 or p-6
- Section gaps: gap-6 or gap-8
- Page margins: px-6 lg:px-8
- Card spacing: p-6

**Grid System**:
- Dashboard: 12-column responsive grid
- Sidebar navigation: Fixed 240px width (collapsed: 64px icon-only)
- Content area: Fluid with max-w-7xl container
- Cards: Responsive grid-cols-1 md:grid-cols-2 lg:grid-cols-4 for dashboard tiles

### D. Component Library

**Navigation**:
- Top Bar: 64px height, sticky, contains user profile, notifications, search
- Sidebar: Collapsible vertical nav with icon + label, active state with subtle background
- Breadcrumbs: text-sm with chevron separators for deep navigation

**Data Display**:
- Tables: Zebra striping, hover states, sortable headers, sticky header on scroll
- Cards: Rounded corners (rounded-lg), subtle shadow (shadow-sm), border (border)
- Status Badges: Rounded-full pills with colored backgrounds and text
- Progress Bars: Stage visualization with colored segments and labels
- Metric Tiles: Large number (text-3xl font-bold) with label and trend indicator

**Forms & Inputs**:
- Input Fields: 40px height, rounded-md borders, focus ring in primary color
- Buttons: Primary (filled, primary color), Secondary (outline), Ghost (text only)
- File Upload: Drag-and-drop zone with file previews in grid layout
- Dropdowns: Custom select with search, grouped options for large lists
- Date Pickers: Calendar popup with range selection support

**Data Tables**:
- Dense mode for large datasets (compact row height)
- Column filters: Dropdown filters in header cells
- Inline actions: Icon buttons revealed on row hover
- Expandable rows: For nested document details
- Pagination: Bottom-right with rows per page selector

**Modals & Overlays**:
- Modal: Centered, max-w-2xl, backdrop blur
- Slide-over: Right-side panel for quick edits (384px width)
- Popover: Contextual tooltips and menus
- Toast: Top-right notifications with auto-dismiss

**Order Detail Tabs**:
- Horizontal tabs with underline indicator
- Tab content in padded container (p-6)
- Each tab as full-featured section (not minimal)

**Approval Inbox**:
- List view with document preview cards
- Action buttons (Approve/Reject/Request Changes) prominently displayed
- Comment textarea for feedback
- Filter sidebar: By status, date range, document type

**Dashboard Specific**:
- Metric Tiles: 4-column grid on desktop, colored left border indicating category
- Orders Table: Multi-column with embedded stage/status progress visualization
- Filters Bar: Sticky below header with dropdowns for stage, status, client, owner
- Search: Global search in top bar, instant results dropdown

### E. Animations

**Minimal & Purposeful**:
- Page transitions: Simple fade-in (150ms)
- Modal entry: Scale + fade (200ms ease-out)
- Loading states: Subtle skeleton screens (no spinners)
- Hover states: 100ms transitions for backgrounds, borders
- **No decorative animations** - focus on data flow

---

## Key Screens Layout

**1. Dashboard**:
- Top: 4 metric tiles in grid
- Middle: Filters bar with search, status, stage dropdowns
- Main: Orders table with color-coded stage bars, expandable rows
- Responsive: Tiles stack on mobile, table becomes cards

**2. Order Detail**:
- Header: Order ID, client name, current stage/status badge
- Tabs: Summary | Sales | Procurement | Export Docs | Finance | Documents | Activity
- Content: Tab-specific forms, tables, or document grids
- Sidebar: Quick actions, assigned owners, timeline

**3. Documents Page**:
- Left: Folder tree (grouped by stage)
- Main: Document cards in grid with version badge, status, preview thumbnail
- Actions: New Version button, Upload, Submit for Approval
- Right panel: Document details slide-over on selection

**4. Approvals Inbox**:
- List of pending approval cards
- Each card: Document preview, requester, date, action buttons
- Comment section expands inline
- Filter sidebar: Status, date, document type

**5. Admin Templates**:
- Table of templates with name, type, variables
- Upload new template modal
- Template editor: Variable definition form, preview pane

---

## Information Architecture

**Hierarchy**:
1. Critical actions (CTAs) - Primary color, prominent placement
2. Primary content (data, forms) - Clear contrast, readable
3. Secondary info (metadata, timestamps) - Muted colors, smaller text
4. Supporting elements (borders, dividers) - Subtle, minimal contrast

**Density**:
- Dashboard: High density (many data points visible)
- Forms: Medium density (clear field spacing)
- Detail views: Low density (ample whitespace for readability)

**No hero images or marketing elements** - This is a pure business application focused on data management and workflows.