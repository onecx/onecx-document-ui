# Coding Standards — onecx-document-ui

In this project, the main business topic is document management.

## Architecture

```text
src/app/
  app.module.ts                         # Root NgModule and application bootstrap
  app.component.ts                      # Root component
  app-entrypoint.component.ts           # Standalone entrypoint
  onecx-document.remote.module.ts       # Module Federation remote bootstrap
  app.reducers.ts                       # Root store and meta-reducers
  document/
    document.module.ts                  # Lazy-loaded feature module and routes
    document.reducers.ts                # Document feature reducer composition
    document.state.ts                   # Document feature state
    operations/                         # Shared document-create operations
    pages/
      document-search/                  # Search page and NgRx feature slice
      document-create/                  # Create-document workflow
      document-details/                 # Document details and attachment handling
      document-quick-upload/            # Quick upload workflow
      document-type-search/             # Document type search
    components/                         # Shared document presentational components
    service/                            # HTTP and file-handling services
  shared/
    generated/                          # ⚠️ Auto-generated API layer; do not edit
    utils/                              # API configuration and shared utilities
src/assets/
  api/                                  # OpenAPI definition used by apigen
  i18n/                                 # Translation resources
src/environments/
```

## Generated API layer

The contents of `src/app/shared/generated/` are generated from `src/assets/api/openapi-bff.yaml`. Do not edit generated files directly. Change the API specification or generation configuration, then run `npm run apigen`.

Generated services include `DocumentControllerAPIService`, `DocumentTypeControllerAPIService`, `FileController`, and `SupportedMimeTypeControllerAPIService`. Services use `providedIn: 'any'` unless the generated code explicitly defines another scope.

## Code style

The project uses Prettier and ESLint with the flat config in `eslint.config.mjs`.

- Component selectors use the `app-` prefix and kebab-case: `app-document-search`.
- Directive selectors use the `app` prefix and camelCase.
- Strict TypeScript and strict Angular templates are enabled.
- `ChangeDetectionStrategy.OnPush` is preferred for components.
- Dependency injection uses `inject()` in field initializers for application components and services.
- `@typescript-eslint/no-explicit-any` is disabled, but prefer precise types or narrow interfaces where practical.
- English is used for comments, documentation and test names.
- Use single quotes and SCSS for component styles.

### Import order

Keep imports in this order:

1. Angular
2. RxJS interop
3. RxJS
4. Third-party packages
5. OneCX packages
6. Local application imports

Separate every section with a blank line. Combine imports from the same module and keep names alphabetically ordered.

## Architecture: NgModule plus standalone entrypoints

The document feature remains NgModule-based. `DocumentModule` owns child routes, feature store state and effects. Preserve this structure unless a dedicated standalone migration is requested.

- Do not add legacy module imports solely to suppress standalone component setup errors.
- Keep the existing split between smart page components and dumb presentational components.
- Smart components live in `pages/`, dispatch actions and subscribe to NgRx view models.
- Dumb components live in `components/` and should receive inputs and emit outputs without store access or API calls.

## Angular patterns

- Use `@if`, `@for` and `@switch` in templates for new code.
- Do not add `NgIf`, `NgForOf`, `NgSwitch`, `CommonModule` or `BrowserModule` when Angular control flow or a specific pipe/import is sufficient.
- Bind signal values directly when signals are introduced.
- Prefer `toSignal()` for observable-to-template binding where appropriate.
- Writable state is `signal<T>(...)` and derived state is `computed(...)`; mark both `readonly`.
- `computed()` must stay pure and must not write signals or access the DOM.
- Use `takeUntilDestroyed(this.destroyRef)` or Angular-native cleanup for subscriptions.
- Single-emission HTTP calls may use `.subscribe()`; cancellable HTTP pipelines use `Subject` plus `switchMap`.
- Use `Subject` for internal event streams. `EventEmitter` is reserved for `@Output()` or an external OneCX API contract.

### Existing API compatibility

The existing document code still uses `@Input()`, `@Output()` and `@ViewChild()` decorators and constructor/form setup. Match the style of the file being changed until a dedicated signals migration is requested.

## HTML and accessibility

Every interactive element, including `p-button`, `input`, links and controls, must have an `id`, `[ariaLabel]` and `[pTooltip]` where applicable.

Document element IDs use the `dm_` prefix. Follow the existing structure:

- search: `dm_document_search_<area>`
- create: `dm_document_create_<area>`
- details: `dm_document_details_<area>`
- quick upload: `dm_document_quick_upload_<area>`
- file upload: `dm_file_upload_<area>`
- calculated row IDs use Angular `[id]` bindings and must remain unique

```html
<p-button
  id="dm_document_create_action_submit"
  [ariaLabel]="'DOCUMENT_CREATE.ACTION.SUBMIT' | translate"
  [pTooltip]="'DOCUMENT_CREATE.ACTION.SUBMIT' | translate"
  (onClick)="submit()"
/>
```

Do not hard-code user-visible text. Use i18n keys and the portal translation pipeline.

## NgRx patterns

Each document page slice follows this structure:

- actions: `*.actions.ts`
- effects: `*.effects.ts`
- reducer: `*.reducers.ts`
- selectors: `*.selectors.ts`
- view model: `*.viewmodel.ts`
- state: `*.state.ts`
- URL parameters: `*.parameters.ts`
- table columns: `*.columns.ts`

Flow:

1. Components dispatch typed actions.
2. Effects call generated API services or `ExternalFileHandlerService`.
3. Effects dispatch success or failure actions.
4. Reducers update state.
5. Components consume combined selectors through the view model.

Router state is synchronized through `StoreRouterConnectingModule`. Keep URL state in Zod schemas and typed parameter handling.

## Reactive forms and Zod

- Use `FormBuilder` and typed `FormGroup` structures for document forms.
- Validate URL/query parameter state with Zod schemas in `*.parameters.ts` files.
- Do not transform or coerce API data inside templates.
- Put data transformation in services, effects or utilities.

## File handling

`ExternalFileHandlerService` uses `HttpBackend` to bypass application interceptors for direct upload/download requests.

- Retry transient upload/download failures with the existing retry policy unless the API contract requires another value.
- Preserve HTTP method, URL and `Blob` response behavior.
- Revoke object URLs when temporary file previews are no longer needed.
- Verify all upload/download requests through `HttpTestingController` in tests.

## Notifications and OneCX

- Use `PortalMessageService` for user-visible success and error messages.
- Do not add `ToastModule` or `<p-toast>` to templates; the portal shell owns the notification outlet.
- Use `BreadcrumbService` for page breadcrumbs.
- Use `ConfigurationService`, `AppStateService` and `apiConfigProvider()` for API base URL configuration.
- Use `providePermissionService()` and OneCX translation providers in tests.

## Shared utilities

Keep shared utility functions in `src/app/shared/utils/` or the matching existing utility file.

- Do not put API-specific transformations into templates.
- Keep generated API access in generated services or a dedicated application service.
- Do not edit `src/app/shared/generated/`.

## Testing patterns — Jest

The testing framework is Jest with `jest-preset-angular`.

- 100% coverage is required for statements, branches, functions and lines in new or changed code.
- Use `TestBed.createComponent()`; do not use shallow rendering or `NO_ERRORS_SCHEMA`.
- Do not stub templates with `overrideComponent({ set: { template: '' } })`.
- Set signal inputs with `fixture.componentRef.setInput('name', value)` and trigger change detection with `fixture.detectChanges()`.
- Use `jest.fn()`, `jest.Mocked`, `jest.spyOn()` and typed mocks.
- Mock HTTP services with `jest.fn()` returning `of(...)` or `throwError(...)`.
- Use `MockStore` and `provideMockActions` for NgRx effects tests.
- Test selectors as pure `.projector(...)` functions when store setup is unnecessary.
- Use `provideHttpClient()` and `provideHttpClientTesting()` for HTTP tests.
- Use `provideAppStateServiceMock()` for OneCX components that initialize portal services.
- Test one behaviour per `it()` block.
- Name tests `should <behaviour> when <condition>`.
- Verify that a public method, action or signal exists before writing a test for it.

### Test scope

Business logic is tested, not DOM structure or CSS:

- components: dispatched actions, public outputs, form state and Observable wiring;
- effects: success/failure actions, navigation and notifications;
- reducers: each `on()` handler and resulting state;
- selectors: pure `.projector(...)` behavior;
- services: HTTP method, URL, body, retry behavior and errors;
- utilities: exports and every realistic branch.

Do not invent theoretical edge cases. Cover realistic API, form, route and file-upload failures.

### Standard TestBed setup

```typescript
describe('DocumentSearchComponent', () => {
  let component: DocumentSearchComponent
  let fixture: ComponentFixture<DocumentSearchComponent>

  function initTestComponent(): void {
    fixture = TestBed.createComponent(DocumentSearchComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DocumentSearchComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideAppStateServiceMock(),
        providePermissionService(),
        ...provideTranslateTestingService({
          de: require('src/assets/i18n/de.json'),
          en: require('src/assets/i18n/en.json')
        }),
        provideMockStore({ initialState: { document: { search: initialState } } })
      ]
    }).compileComponents()
  }))

  beforeEach(() => initTestComponent())

  it('should create the component', () => {
    expect(component).toBeTruthy()
  })
})
```

### JSDOM setup

Global browser polyfills belong in `setup-jest.ts`, not in individual spec files:

- `ResizeObserver`
- `matchMedia`
- `postMessage`
- `HTMLElement.prototype.ariaLabel`
- Jest OneCX test environment behavior

Do not repeat browser-global setup or mock Angular/environment behavior in every spec.

## Component testing and templates

Do not use `NO_ERRORS_SCHEMA`. Declare or import real child components and required PrimeNG/OneCX modules when testing a component template. If a child component has too many dependencies, extract or test that child independently.

Verify source before writing tests:

- public methods and dispatched actions before dispatch tests;
- template elements before DOM or harness tests;
- action payload types before action assertions;
- service methods before mocking or calling them.

## Styling

Use PrimeFlex utility classes for layout and spacing. Do not create custom CSS for spacing or layout that PrimeFlex already provides.

Keep styles in the component SCSS file and reuse project mixins for PrimeNG or OneCX visual conventions.
