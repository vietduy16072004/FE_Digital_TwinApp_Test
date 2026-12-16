# Digital Twin · 3D Construction Editor

[![Frontend checks](https://github.com/vietduy16072004/FE_Digital_TwinApp_Test/actions/workflows/frontend.yml/badge.svg)](https://github.com/vietduy16072004/FE_Digital_TwinApp_Test/actions/workflows/frontend.yml)

Manage project teams and position building components in a 3D scene. Drag objects directly or enter exact coordinates and rotation angles. The interface is in Vietnamese.

![Digital Twin dashboard](Images/demo1.png)

## Run locally

Use Node.js 24, npm and a WebGL-capable browser. This repository contains the frontend. Sign-in, project data and saving changes require a separate API Gateway.

```sh
npm ci
npm run dev
```

Open the address printed by Vite, usually [localhost:5173](http://localhost:5173). The 3D renderer loads when you enter the editor.

### Connect the API Gateway

The default base URL is `http://localhost:3000/api`. To change it, copy [.env.example](.env.example) to `.env.local` and set the URL including the API prefix.

```dotenv
VITE_API_BASE_URL=http://localhost:3000/api
```

Use `/api` if your web server proxies that path. Restart Vite after editing the file. For production, set the variable before building. Values prefixed with `VITE_` are visible in the browser, so keep secrets out of them.

| Feature | Routes relative to the gateway |
| --- | --- |
| Registration and sign-in | `POST /auth/register`, `POST /auth/login` |
| Browse and create projects | `GET /projects`, `POST /projects` |
| Team management | `/projects/{projectId}/members` |
| Load and create components | `GET /projects/{projectId}/elements`, `POST /projects/{projectId}/elements` |
| Save coordinates and rotation | `PUT /elements/{elementId}` |
| Face details | `/elements/{elementId}/details` |

If the dashboard cannot load projects, check the gateway URL, backend availability and CORS settings for your Vite origin. The [Axios client](src/api/clients.js) reads the session from browser storage.

## Find a project

The dashboard requests 50 projects per page. Use the load-more button to append another page. If a request fails, retry without losing the projects already loaded.

Search matches **loaded projects only**. Enter words from the name, description or project ID in any order. Vietnamese accents are optional. Sort by name, newest or oldest, or return to the original API order. The counter shows matches and the number of loaded projects.

On the project members page, combine a partial user ID with a role. Role counts follow the ID search and update when membership changes.

Pin frequently used projects to show them first within the loaded search results. Pins stay in this browser, separately for each account. If storage is blocked, pins last only while the dashboard is open.

Switch between cards and the compact table without resetting search, pins or loaded pages. In the table, select a project name to open the editor or use the team button to manage members.

## Browse the scene

Search the component list by name, ID or shape. Select a result to edit it, including components hidden behind other objects. The highlighted row follows selection in the viewport. Filtering the list leaves the scene unchanged.

Use Focus to center the selected component or Overview to fit the entire scene. Both actions preserve the viewing direction and account for the viewport aspect ratio.

The view menu switches between front, side, top and diagonal perspectives. Each preset keeps the orbit center and viewing distance.

With a component selected, press **G** to move, **R** to rotate, **F** to focus or **Esc** to deselect. Shortcuts pause in form fields and dialogs.

Hide the selected component or isolate it to hide the others. Hidden components leave the viewport and cannot be picked there. Select a hidden row to reveal it, or show all. Visibility resets when the scene reloads.

Lock a selected component to prevent accidental dragging and numeric edits. You can still inspect its properties. Locks are local to the loaded scene and do not grant or restrict server permissions.

Choose translation increments in model units and rotation increments in degrees for the drag handles. Select free movement to disable snapping. Direct numerical input stays precise.

Open Grid to hide the reference grid or change the cell spacing and number of cells per major line. These browser preferences do not change model coordinates or snapping.

Ctrl-click or Cmd-click a row or mesh to toggle it in the selection. The last selected component drives the properties panel. Hide and isolate apply to the selection. Press Escape to clear it.

## Edit a component

1. Open a project and add a `BOX`, `CYLINDER` or `CONE`.
2. Select the component. Choose move or rotate and drag the control handles.
3. For precise edits, enter the X, Y and Z coordinates and angles in degrees. For example, enter `90` for Y rotation to turn a quarter circle around that axis. The client sends radians to the API.
4. Apply and save. Reset discards unsent input and restores the values displayed on the component.
5. If a save fails, retry before leaving the project. A local change can disappear when you reload the editor.

Undo and redo cover the last 50 saved transforms in the current scene. Each drag counts once. Resolve pending or failed saves before replaying. A failed replay leaves the history cursor in place. Reloading clears history.

Use Relative offset to add a signed distance to each axis. Check the resulting XYZ coordinates before applying. The move preserves rotation and counts as one undo step.

Select multiple unlocked components to align centers with the last unlocked selection on one axis. With three or more, distribute between the two extremes. Review target coordinates before applying. Each component saves independently and failed IDs are listed. Undo works one saved component at a time.

Place on floor moves the lowest vertex of a selected component to Y = 0 after rotation, preserving its X and Z coordinates. The change is saved and can be undone.

Enable distance measurement, then select two surface points on components. The yellow line and readout use model units. Pick again to start over or stop measuring to resume editing.

To measure an angle, select three points with the vertex second. The readout uses degrees. If a side has zero length, restart and choose distinct points.

Select a component to see a blue bounding box and its X, Y and Z dimensions along world axes. Values update after rotation. The box is hidden while measuring.

Open the clash check to list pairs of visible components with overlapping world-axis boxes. Select a pair to frame it. Touching faces are excluded. This approximation may report false positives for curved or rotated geometry.

Open Section, select a world axis and move the slider or enter an exact coordinate. The viewport hides surfaces beyond that plane. Switch the axis off to restore them. This view setting never changes the saved geometry.

Name a camera view to store its position and target in this browser, scoped to your account and project. Reuse a name to replace a bookmark, select one to restore it or remove it with the adjacent control.

Open PNG to capture the current viewport. Clean capture hides the grid, selection bounds and transform controls for the image. The original view is restored immediately, including after a failed capture.

Export a CSV inventory from the viewport. It includes all loaded components, including hidden ones, with model coordinates, rotation in degrees and saved, pending or unsaved status. The UTF-8 file escapes spreadsheet formula prefixes.

Export GLB to open the current geometry in a glTF viewer. The file contains all loaded components with their transforms and a neutral material. Editor controls, clipping planes, floor, grid and measurement guides are excluded.

Export a version 1 JSON snapshot of the loaded scene. The file includes the project ID, component IDs, names, types, XYZ positions and rotations in radians. It omits account, session and membership fields. Local edits are included, even if not yet saved.

Compare an earlier JSON snapshot (up to 10 MB) in the export panel to see added, missing, moved, rotated, renamed and retyped component IDs. Comparison runs locally against the current project and never applies changes.

The viewport surface menu switches between solid, wireframe and colors by component type. Selected components remain blue. These display settings do not change the model or GLB export.

Use the up and down controls to reorder saved viewpoints. Start a presentation and navigate with Left and Right or the on-screen arrows. Escape returns the camera to its starting position and target.

When a transform is pending or failed, leaving for the dashboard, profile or sign-out requires confirmation. Reload and close use the native browser warning when supported. Successful saves clear the warning. Confirming departure can discard unsaved edits.

The construction panel lists pending and failed transform saves. Retry sends at most ten eligible updates sequentially per click, skips locked or busy components, and shows the last result for each attempted ID. It stops on scene change and never repeats creation requests.

Light graphics reduces the viewport pixel ratio to 0.75 and disables cast and contact shadows. Turn it off to restore the default 1–2 pixel ratio and shadows. This preference is saved locally when browser storage is available.

If the renderer fails or WebGL loses its context, use the recovery button to recreate only the canvas. Check WebGL 2 and hardware acceleration if it fails again. Component edits stay in memory during recovery. Camera controls reset and unsaved changes do not survive a full page reload.

## Development

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check source files with ESLint. |
| `npm test` | Run Node.js tests with mocked API responses. |
| `npm run build` | Generate the production bundle in `dist/`. |
| `npm run preview` | Serve the built application locally. |

React 19 and Vite power the UI. [Zustand stores](src/store) manage sessions and project state. [MainCanvas](src/components/canvas/MainCanvas.jsx) renders the scene with Three.js, React Three Fiber and Drei.

<details>
<summary>More screenshots</summary>

![Digital Twin view 2](Images/demo2.png)
![Digital Twin view 3](Images/demo3.png)
![Digital Twin view 4](Images/demo4.png)
![Digital Twin view 5](Images/demo5.png)

</details>
