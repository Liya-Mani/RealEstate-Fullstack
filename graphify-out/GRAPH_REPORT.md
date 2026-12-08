# Graph Report - RealEstate-Fullstack  (2026-12-08)

## Corpus Check
- Corpus is ~7,883 words - fits in a single context window. You may not need a graph.

## Summary
- 222 nodes · 401 edges · 31 communities (13 shown, 18 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Home and Property Detail Screens
- App Config and Adaptive Icons
- Auth Layout and Saved Property Hook
- Dev Dependencies and Project Metadata
- Search Screen and Filter Modal
- Runtime Dependencies
- Expo Development Conventions
- Add Property Form
- Property Detail and Admin Actions
- NativeWind Metro Tailwind Config
- Sign-In and Sign-Up Flows
- Brand Image Assets
- Profile Screen
- Expo Start Scripts
- TypeScript Strict Config
- Native Config via app.json
- CSS Module Declaration
- Expo Core Package
- Expo Constants Package
- Expo Image Picker Package
- Expo Linking Package
- Expo Location Package
- Expo Status Bar Package
- Async Storage Package
- Image Viewing Package
- Reanimated Package
- Screens Package
- React Native Web Package
- Supabase JS Package

## God Nodes (most connected - your core abstractions)
1. `expo-router` - 18 edges
2. `react-native` - 17 edges
3. `@clerk/expo` - 15 edges
4. `react` - 14 edges
5. `useSupabase()` - 12 edges
6. `@expo/vector-icons` - 12 edges
7. `expo` - 11 edges
8. `PropertyDetailScreen()` - 11 edges
9. `formatPrice()` - 10 edges
10. `react-native-safe-area-context` - 10 edges

## Surprising Connections (you probably didn't know these)
- `Layout()` --calls--> `useUserStore`  [EXTRACTED]
  app/(root)/(tabs)/_layout.jsx → store/userStore.ts
- `CreatePropertyScreen()` --calls--> `useSupabase()`  [EXTRACTED]
  app/(root)/(tabs)/create.tsx → hooks/useSupabase.ts
- `SavedProperty` --references--> `Property`  [EXTRACTED]
  app/(root)/(tabs)/saved.tsx → types/index.ts
- `SavedScreen()` --calls--> `useSupabase()`  [EXTRACTED]
  app/(root)/(tabs)/saved.tsx → hooks/useSupabase.ts
- `SearchScreen()` --calls--> `PropertyCard()`  [EXTRACTED]
  app/(root)/(tabs)/search.tsx → components/PropertyCard.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Expo SDK-Aware Development Workflow** — agents_expo_package_version_check, agents_expo_versioned_documentation_workflow, agents_expo_llms_txt_documentation_index, agents_expo_cli_package_management_commands, agents_bun_bunx_package_runner_preference, agents_lint_and_typecheck_completion_gate [INFERRED 0.85]
- **EAS and Native Build Configuration via CNG/app.json** — agents_eas_build_submit_and_ota_updates, agents_continuous_native_generation, agents_app_json_and_config_plugins, agents_expo_go_development_build_requirement [EXTRACTED 1.00]
- **Expo Router File-Based Navigation Pattern** — agents_expo_router_navigation, agents_src_app_routes_and_layouts, agents_expo_react_native_mobile_application [EXTRACTED 1.00]
- **Android Adaptive Icon Layers** — assets_android_icon_background_light_blue_construction_grid, assets_android_icon_foreground_blue_chevron_mark, assets_android_icon_monochrome_grey_chevron_mark [INFERRED 0.85]
- **Chevron Brand Mark Variants** — assets_android_icon_foreground_blue_chevron_mark, assets_android_icon_monochrome_grey_chevron_mark, assets_favicon_blue_chevron_mark, assets_icon_blue_chevron_with_construction_grid [INFERRED 0.95]

## Communities (31 total, 18 thin omitted)

### Community 0 - "Home and Property Detail Screens"
Cohesion: 0.20
Nodes (13): { width }, HomeScreen(), SavedProperty, SavedScreen(), FeaturedCard(), PropertyCard(), supabase, formatPrice() (+5 more)

### Community 1 - "App Config and Adaptive Icons"
Cohesion: 0.10
Nodes (19): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, predictiveBackGestureEnabled, expo, android (+11 more)

### Community 2 - "Auth Layout and Saved Property Hook"
Cohesion: 0.19
Nodes (7): AuthRoutesLayout(), useSavedProperty(), useSupabase(), useUserSync(), createClerkSupabaseClient(), @clerk/expo, react

### Community 3 - "Dev Dependencies and Project Metadata"
Cohesion: 0.17
Nodes (15): devDependencies, babel-preset-expo@^58.0.26, prettier-plugin-tailwindcss@^0.5.14, tailwindcss@^3.4.19, @types/react@~19.3.0, typescript@~6.0.3, main, name (+7 more)

### Community 4 - "Search Screen and Filter Modal"
Cohesion: 0.19
Nodes (10): SearchScreen(), BEDS, chip(), chipText(), FilterModal(), PRICE_PRESETS, TYPES, FilterState (+2 more)

### Community 5 - "Runtime Dependencies"
Cohesion: 0.13
Nodes (15): dependencies, @clerk/expo@^4.17.6, expo-router@~58.0.33, expo-secure-store@~58.0.3, @expo/vector-icons@^15.0.2, react@19.3.0, react-dom@19.3.0, react-native@0.88.1 (+7 more)

### Community 6 - "Expo Development Conventions"
Cohesion: 0.15
Nodes (11): Bun bunx Package Runner Preference, EAS Build, Submit, and Over-the-Air Updates, Expo CLI Package Management and Maintenance Commands, Expo Go Bundled Modules and Development Build Requirement, Expo llms.txt Documentation Index, Expo Package Version Check in package.json, Expo/React Native Mobile Application, Expo Router Navigation (+3 more)

### Community 7 - "Add Property Form"
Cohesion: 0.19
Nodes (9): CreatePropertyScreen(), handleDetectLocation(), handlePickImages(), handleRemoveImage(), updateForm(), FormState, INITIAL_FORM, PropertyType (+1 more)

### Community 8 - "Property Detail and Admin Actions"
Cohesion: 0.20
Nodes (5): PropertyDetailScreen(), SpecItem(), Layout(), UserStore, useUserStore

### Community 9 - "NativeWind Metro Tailwind Config"
Cohesion: 0.22
Nodes (5): config, { getDefaultConfig }, { withNativeWind }, nativewind@^4.2.7, nativewind

### Community 11 - "Brand Image Assets"
Cohesion: 0.29
Nodes (7): Android Icon Background Light Blue Construction Grid, Android Icon Foreground Blue Chevron Mark, Android Icon Monochrome Grey Chevron Mark, Favicon Blue Chevron Mark, App Icon Blue Chevron With Construction Grid, Dark Kribb Wordmark With Roof Outline, Splash Icon White Grid And Concentric Circles

### Community 13 - "Expo Start Scripts"
Cohesion: 0.40
Nodes (5): scripts, android, ios, start, web

### Community 14 - "TypeScript Strict Config"
Cohesion: 0.40
Nodes (4): expo/tsconfig.base, compilerOptions, strict, extends

## Ambiguous Edges - Review These
- `App Icon Blue Chevron With Construction Grid` → `Dark Kribb Wordmark With Roof Outline`  [AMBIGUOUS]
  assets/kribb.png · relation: conceptually_related_to

## Knowledge Gaps
- **12 isolated node(s):** `expo/tsconfig.base`, `Expo Package Version Check in package.json`, `Expo llms.txt Documentation Index`, `src/app Routes and _layout Navigators`, `Continuous Native Generation (CNG)` (+7 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 85 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `expo-router` connect `Home and Property Detail Screens` to `Auth Layout and Saved Property Hook`, `Dev Dependencies and Project Metadata`, `Runtime Dependencies`, `Add Property Form`, `Property Detail and Admin Actions`, `Profile Screen`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `Expo Package Version Check in package.json`, `Expo llms.txt Documentation Index` to the rest of the system?**
  _12 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `App Config and Adaptive Icons` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `Runtime Dependencies` to `Dev Dependencies and Project Metadata`, `NativeWind Metro Tailwind Config`, `Expo Core Package`, `Expo Constants Package`, `Expo Image Picker Package`, `Expo Linking Package`, `Expo Location Package`, `Expo Status Bar Package`, `Async Storage Package`, `Image Viewing Package`, `Reanimated Package`, `Screens Package`, `React Native Web Package`, `Supabase JS Package`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `Runtime Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `react-native` connect `Home and Property Detail Screens` to `Auth Layout and Saved Property Hook`, `Dev Dependencies and Project Metadata`, `Search Screen and Filter Modal`, `Runtime Dependencies`, `Add Property Form`, `Profile Screen`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `App Icon Blue Chevron With Construction Grid` and `Dark Kribb Wordmark With Roof Outline`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._