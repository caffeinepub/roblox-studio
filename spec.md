# Specification

## Summary
**Goal:** Build a Roblox Studio-inspired 3D game editor called "Blox Studio" with a 3D viewport, object placement, selection/editing, explorer panel, and scene persistence.

**Planned changes:**
- 3D viewport using React Three Fiber with a grid baseplate, orbit (left-click drag), zoom (scroll wheel), and pan (right-click drag)
- Left toolbox panel listing placeable primitives: Block, Sphere, Cylinder, Wedge; clicking a type then clicking the baseplate places the shape
- Selection system: clicking a placed object highlights it with a bounding box; right-side Properties panel shows and allows real-time editing of Name, Color, Size (X/Y/Z), and Position (X/Y/Z)
- Explorer panel listing all scene objects by name; clicking an entry selects it in the viewport; Delete key or button removes the selected object
- Top toolbar with Select, Move, Rotate, Scale, and Delete tool buttons; active tool is visually highlighted; Move tool provides on-screen axis gizmo arrows for translating the selected object
- Save and Load buttons in the toolbar; backend Motoko actor exposes saveScene/loadScene endpoints; scene auto-loads on app start
- Dark charcoal/near-black UI theme with bright accent color for active/selected states, clean typography, and clearly bordered panels

**User-visible outcome:** Users can open Blox Studio, place and arrange 3D primitive shapes on a baseplate, edit their properties, manage them via an Explorer panel, and save/restore the scene — all within a dark-themed, professional game-editor interface.
