# Coding Standards

All code changes and architectural decisions must strictly adhere to [coding_standards.md](../coding_standards.md).

## Project overview

Angular 20 micro-frontend built with Nx, using **NgModule-based feature routing**, **NgRx** state and **Jest** tests.

Testing framework: **Jest** with `jest-preset-angular` — do not replace it with Karma or Jasmine and do not add Karma/Jasmine dependencies.

Linting uses the ESLint **flat config** (`eslint.config.mjs`).

## Commands

```bash
npm start               # Development server
npm run build           # Production build
npm run test            # Jest tests
npm run test:ci         # Jest tests without watch and with coverage
npm run lint            # ESLint and Prettier check
npm run lint:fix        # ESLint auto-fix
npm run format          # Prettier staged/uncommitted files
npm run apigen          # Regenerate generated API clients
```

Scoped Jest example:

```bash
npx nx test onecx-document-ui --ci --testFile=src/app/document/service/external-file-handler.service.spec.ts
```

## Before changing code

- Read `package.json` and `project.json` before changing code.
- Follow the existing project style precisely.
- Remove unused imports. Before removing a module import, verify that it is not used in the template or public API.
- After changing a component, check the component, template, spec and every usage of the public API.
- Explain breaking changes before modifying code.
- Use English for comments and documentation.

### Import section order

```text
Angular (@angular/core, @angular/common, @angular/forms, ...)
RxJS interop (@angular/core/rxjs-interop)
RxJS (rxjs, rxjs/operators)
Third-party (primeng/*, ngx-translate/*, zod, ...)
OneCX (@onecx/*)
Local (src/app/*)
```

Separate sections with a blank line. Combine imports from the same module and keep them alphabetically ordered.

## Architecture

- The document feature is lazy-loaded through `document/document.module.ts`.
- Root routes are initialized in `app.module.ts` and `onecx-document.remote.module.ts`.
- NgRx root state is in `app.reducers.ts`; document feature state is composed in `document.reducers.ts`.
- Feature routes include search, create document, document details, quick upload and document type search.
- Preserve the NgModule-based feature structure unless a dedicated standalone migration is requested.

## Angular patterns

### Components

- Match the existing architecture: smart page components are in `pages/`; presentational components are in `components/`.
- Use `inject()` for dependency injection instead of constructor parameters where practical.
- Use `ChangeDetectionStrategy.OnPush` for components.
- Smart components connect to NgRx and dispatch actions.
- Presentational components receive data through `@Input()` and emit through `@Output()` without store/API side effects.

### Component API

| Existing decorator | Modern equivalent |
| --- | --- |
| `@Input()` | `input<T>()` / `input.required<T>()` |
| `@Output() EventEmitter` | `output<T>()` |
| `@Input()` + `@Output()` | `model<T>()` / `model.required<T>()` |
| `@ViewChild()` | `viewChild<T>()` |
| `@ViewChildren()` | `viewChildren<T>()` |
| `@ContentChildren()` | `contentChildren<T>()` |

The existing document code still uses decorators and constructor/form state. Match the style of the file being changed until a dedicated API migration is requested.

### Signals

- Writable state: `public readonly name = signal<T>(initialValue)`.
- Derived state: `public readonly name = computed(() => ...)`.
- `computed()` must be pure: no side effects, no signal writes and no DOM access.
- Convert observables to signals with `toSignal()` from `@angular/core/rxjs-interop`.
- Do not migrate the app to zoneless change detection.

### Observables

- Prefer `toSignal()` over `async` pipe for observable-to-template binding when appropriate.
- Use `takeUntilDestroyed(this.destroyRef)` for subscriptions that must be cleaned up.
- Do not use `@UntilDestroy()` or manual `Subscription` variables.
- Use `Subject` plus `switchMap` for cancellable HTTP calls.
- Use `EventEmitter` only for `@Output()` or an external OneCX API contract.

### Templates

- Use `@if`, `@for` and `@switch`; do not add `*ngIf`, `*ngFor` or `*ngSwitch`.
- Extract conditions with more than one operand into named methods or computed signals.
- Bind signal values directly: `[prop]="mySignal()"`.
- Every interactive element should include an `id`, `[ariaLabel]` and `[pTooltip]` where applicable.
- Use the document ID convention: `dm_...`; calculated row IDs use `[id]` bindings.

## NgRx

- Dispatch typed actions for search, create, detail, quick-upload and document-type changes.
- Keep API calls and file-handling orchestration in effects or dedicated services.
- Derive component state through selectors and view models.
- Keep the existing page structure:
  - `actions.ts`
  - `effects.ts`
  - `reducers.ts`
  - `selectors.ts`
  - `viewmodel.ts`
  - `state.ts`
  - `parameters.ts` for URL/query validation
  - `columns.ts` for table configuration
- Synchronize router state with `StoreRouterConnectingModule`.

## Forms and Zod

- Use reactive forms with `FormBuilder` and `FormGroup`.
- Use Zod schemas in `*.parameters.ts` for URL/query parameter parsing and validation.
- Keep form and API transformations out of templates.
- Use one clearly named method for conditions with more than two branches.

## API and file handling

- `src/app/shared/generated/` is entirely generated — never edit it manually.
- Run `npm run apigen` after changing the OpenAPI specification.
- Inject generated API services directly.
- `ExternalFileHandlerService` uses `HttpBackend` for direct file upload/download calls.
- Preserve the existing retry behavior for transient HTTP failures.
- Use `provideHttpClient()` and `provideHttpClientTesting()` for HTTP tests.

## OneCX notifications and integration

- Use `PortalMessageService` for user-visible messages.
- Do not import `ToastModule` or place `<p-toast>` in templates.
- Use `BreadcrumbService` for page breadcrumbs.
- Use `ConfigurationService` and `AppStateService` through `apiConfigProvider()` for API configuration.
- Use `providePermissionService()` and OneCX translation testing providers in tests.

## PrimeNG and JSDOM polyfills

- The project uses PrimeNG 20 and Angular 20 patterns.
- JSDOM browser globals are configured centrally in `setup-jest.ts`.
- Do not repeat `ResizeObserver`, `matchMedia`, `postMessage` or `ariaLabel` setup in individual specs.
- Add `provideNoopAnimations()` when testing PrimeNG components that require animations.

## Testing with Jest

- 100% coverage is required for statements, branches, functions and lines in new or changed code.
- Use `TestBed.createComponent()`; do not use shallow rendering or `NO_ERRORS_SCHEMA`.
- Do not stub templates with `overrideComponent({ set: { template: '' } })`.
- Set signal inputs with `fixture.componentRef.setInput('name', value)`.
- Trigger change detection with `fixture.detectChanges()`.
- Use `jest.fn()`, `jest.Mocked`, `jest.spyOn()` and typed mocks.
- Use `MockStore` and `provideMockActions` for NgRx effect tests.
- Test selectors with `.projector(...)` without a store when possible.
- Use `HttpTestingController.expectOne()` and `verify()` for direct HTTP/file service tests.
- Test one behaviour per `it()` block.
- Name tests `should <behaviour> when <condition>`.
- Verify a method or action exists before writing a test for it.
- Include `provideAppStateServiceMock()` for OneCX components that depend on portal state.

### Test scope

- Components: public methods, dispatched actions, form transitions and Observable wiring.
- Effects: success/failure actions and side effects.
- Reducers: each `on()` handler and state shape.
- Selectors: pure `.projector(...)` functions.
- Services: method, URL, body, retry behavior and errors.
- Utilities: realistic branches and exported behavior.

Do not invent theoretical edge cases. Cover realistic empty data, missing IDs, HTTP 400/500 responses and file-upload failures.

### Private methods

Do not access private methods through `(component as any).method()`. Test private behavior through public actions, methods or Observable output.

### Inline pipe mocks

Do not mock `TranslatePipe` inline with `@Pipe`. Use OneCX/ngx-translate testing providers for real translation behavior.

## Styling

- Use PrimeFlex utility classes for layout and spacing.
- Do not write custom CSS for layout concerns already covered by PrimeFlex.
- Keep component styles in the matching SCSS file.
- Use single quotes and Prettier formatting.

For the complete project conventions and examples, follow [coding_standards.md](../coding_standards.md).
