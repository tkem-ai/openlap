# Open Lap

Slot car race management app for Carrera® DIGITAL 124/132. It talks to the track's
Control Unit (CU) over Bluetooth LE, Web Bluetooth or Web Serial and ships as a PWA, an
Android app and an iOS app. Angular 22 (NgModules, zone.js), Ionic 9, Apache Cordova,
RxJS 7, TypeScript 6.0. Single maintainer; `master` is the release branch and deploys
the PWA to GitHub Pages. Code reviews follow `.github/copilot-instructions.md`.

## Commands

```bash
npm ci                                  # Node >= 22.22
npm start                               # ng serve; the "Demo" backend needs no hardware
npm run build                           # production bundle to www/; the only check
ionic build --prod -- --base-href=/openlap/ --service-worker   # CI's PWA build
ionic cordova build android --prod      # native builds need Android SDK / Xcode
ionic cordova build ios --prod
```

No tests, linter or formatter exist (the `angular.json` `test`/`lint` targets are dead).
CI builds android, ios and pwa on every push and PR; without `gh`, check runs via
`https://api.github.com/repos/tkem/openlap/actions/runs?branch=<branch>`.

## Code Style

- Single quotes, semicolons, 2-space indentation; match the surrounding code.
  `strict: true` with `strictNullChecks: false` and `noImplicitAny: false`.
- Loose equality (`==`/`!=`) and legacy template syntax (`*ngIf`, `*ngFor`,
  `[ngSwitch]`) are the convention; never convert them, not even as drive-bys.
- NgModules only, every declarable has `standalone: false`; Ionic comes from
  `@ionic/angular/lazy` (`IonicModule`, controllers, `Platform`), never the package
  root. Templates in `.html` (`templateUrl`), styles in `.scss`. One
  `import … from 'rxjs'` and one `… from 'rxjs/operators'` per file.
- Files: `kebab-case.component.ts` / `.page.ts` / `.service.ts` / `.module.ts` /
  `.pipe.ts` / `.directive.ts` / `.menu.ts` (popovers); domain models have no suffix.
  Import through each directory's `index.ts` barrel (`'../services'`, `'../carrera'`).
- Pages are routed and have no `selector`; components have a short unprefixed one
  (`checkerboard`). Popovers and modals take `@Input()`s via `componentProps` and
  dismiss through `PopoverController`/`ModalController`. Pipes carry `@Injectable()`.
- Services are `@Injectable({ providedIn: 'root' })`. Subscribe to settings in
  `ngOnInit`, keep a `private subscription`, unsubscribe in `ngOnDestroy` (or use
  `firstValueFrom()`). Leaf components use `OnPush`; everything else declares
  `ChangeDetectionStrategy.Eager` (Angular 22 defaults to `OnPush`).
- Existing `TODO`/`FIXME` comments record known gaps; leave them unless you fix the gap.
  `$safeNavigationMigration()` in templates keeps the pre-22 `?.` semantics; leave it.

## Architecture Constraints

- `carrera/` is the pure-TypeScript domain model; `ControlUnit` and `Session` (`rms/`)
  are plain classes, never injected, so they cannot use `LoggingService`. The local
  `DataView` shadows the browser's; watch imports. No state library.
- Backends (`backend/`) extend abstract `Backend` (`scan(): Observable<Peripheral>`),
  are `@Injectable()` without `providedIn` and registered as a multi-provider in
  `BackendModule` (`@Inject(Backend) backends: Backend[]`).
- `Peripheral.connect()` returns a `Subject<ArrayBuffer>` (`createSubject()`) whose
  subscribe re-runs the cold connect, so every `retry()` resubscription reconnects.
- `ControlUnit.data` is `connectable(…, { resetOnDisconnect: false })` and
  `status`/`getState()` use `shareReplay({ bufferSize: 1, refCount: false })`; keep
  both, or reconnects orphan long-lived subscribers. Reconnect is
  `retry({ resetOnSuccess: true, delay })` with exponential `timer()` backoff and
  `state` transitions `disconnected` → `connecting` → `connected`; the error itself
  is ignored. Never reintroduce `publish()`/`retryWhen()`.
- `Connection.backendFilter` is `undefined` for "auto"; guard it
  (`backendFilter?.includes(...)`), or the observable errors permanently.
- `Session` drives lap/time logic with `groupBy` + `scan`; `createGrid()` keeps an
  unbounded `shareReplay` on purpose so late subscribers replay lap history.
- Firmware update lives in `FirmwarePage`, not `ControlUnit`, over a raw
  `cu.peripheral.connect()`: `GB2` starts; each `"<hex>"` line of a `.hmf` file goes
  out as one `E` frame or, with `Peripheral.fwuBlockSize` (18 on BLE and demo, unset
  on serial), as `F` chunks plus `E0`; `0` requests the version; `G` means busy.
  `DataView.fromHex()` frames them (`F`: length byte, no CRC; others: ASCII CRC
  nibble); `firmwareCanDeactivateGuard` blocks navigation while `busy`. Protocol
  constants, framing and reconnect timings change only for a hardware-backed reason.

## Testing

- The required check is a clean `npm run build` (strict templates). Do not add tests,
  linters, formatters, state-management libraries or standalone components.
- Hardware paths (`carrera/`, `backend/`, `rms/session.ts`, firmware update) cannot
  be verified in CI: say so and describe what to test on a real CU (connect → drop
  link → reconnect; a multi-car race to its lap/time limit; a firmware update).
- Translations (`src/assets/i18n/`: de en es fr hu it pl pt sk) must keep exactly the
  key set of `en.json`; check with
  `node -e 'const fs=require("fs"),d="src/assets/i18n/",en=Object.keys(JSON.parse(fs.readFileSync(d+"en.json")));for(const f of fs.readdirSync(d)){const k=Object.keys(JSON.parse(fs.readFileSync(d+f)));console.log(f,en.filter(x=>!k.includes(x)),k.filter(x=>!en.includes(x)))}'`.
  Keys are natural English strings with `{{placeholders}}`; never translate product
  names (`Control Unit`, `Autonomous Car`, `Pace Car`, `Demo Control Unit`, `Carrera®`).
  French: `fr-FR`, "Aucun" for "None", "Il reste une minute !" (space before `!`/`?`).

## Boundaries

- Never edit `CHANGELOG.md` or bump the version in `config.xml`; both are release-only.
- Never commit `platforms/`, `plugins/`, `www/` or `build.json`.
- Keep zone.js (`provideZoneChangeDetection()` in `main.ts`) and `IonicModule.forRoot()`
  until their migrations (zoneless, `provideIonicAngular()`) land in dedicated PRs.
- Do not re-raise the *Maintainer Decisions* in `.github/copilot-instructions.md`.

## Git

- Commit subjects are short imperative sentences ending with a period, one logical
  change per commit; build before pushing. Update this file in the same PR that
  changes a convention, and keep it under 100 lines.
