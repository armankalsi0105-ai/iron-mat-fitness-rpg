# Native IronPath (SwiftUI)

A native iOS 17+ workout client for IronPath. It is a focused, HIG-first session UI — not a WebView wrapper around the React app.

## Open in Xcode

1. On a Mac, clone this repo and open:

   ```bash
   open ios/IronPath.xcodeproj
   ```

2. Select an iPhone simulator (iOS 17 or later) or a signed device.
3. Press **Run** (⌘R).

If you use [XcodeGen](https://github.com/yonaskolb/XcodeGen), `ios/project.yml` can regenerate the project.

## What you get

- **Home** — large-title greeting, today's session card, recovery rings
- **Workout** — current lift hero, thumb-friendly weight/rep steppers, set capsules, next-up preview, rest overlay with a glowing ring, log-set CTA, session-complete sheet
- **Metrics** — live volume sparkline, calories / HR widgets, per-exercise completion bars

State lives in `WorkoutSessionViewModel` (`@Observable`). Workout catalog matches the web app's weekly plan in `src/data.ts`.

## Architecture

```
ios/IronPath/
  IronPathApp.swift          @main + environment
  Theme/                     materials, springs, haptics
  Models/                    Exercise, WorkoutDay, catalog
  ViewModels/                session logging, rest timer, volume
  Views/                     Home, Workout, Metrics + overlays
```
