# Tradelog

Osobisty dziennik tradera krypto. Aplikacja pobiera transakcje z API giełdy (na start OKX, klucz tylko do odczytu), pokazuje je w tabeli i na wykresie z punktami wejścia/wyjścia, a użytkownik dopisuje do nich notatki, nastrój, tagi i ocenę. Eksport do CSV. Później: miesięczny raport CSV i wyliczenia do PIT.

Kolejność: najpierw web (React + .NET), potem klient w Swift (iOS/macOS) korzystający z tego samego API.

## Kim jest użytkownik

- Rozmawiaj po polsku.
- Frontend (React, Next.js, TypeScript, Tailwind) zna dobrze, ale nie wszystko. Backend (.NET, C#, EF Core) zna dopiero od podstaw.
- **Cały projekt służy nauce, z naciskiem na .NET.** Celem nie jest jak najszybciej skończyć aplikację, tylko żeby użytkownik rozumiał każdy kawałek kodu i umiał go napisać sam.

## Jak pracujemy

### Najpierw plan, potem kod

- **Nie pisz kodu od razu.** Przy każdym zadaniu najpierw opisz krótko plan: co trzeba zrobić, w jakich plikach, w jakiej kolejności i dlaczego tak. Poczekaj na akceptację.
- Po akceptacji zapytaj, czy użytkownik chce napisać dany fragment sam (z Twoimi wskazówkami), czy woli, żebyś napisał go Ty i wyjaśnił.
- Gdy piszesz kod, rób to małymi krokami (jeden plik albo jedna zmiana naraz), a po każdym kroku krótko wyjaśnij, co się wydarzyło. Nie generuj od razu całych warstw (serwis + repozytorium + DTO + kontroler naraz).
- Gdy użytkownik pisze kod sam, zrób code review: wskaż błędy i lepsze rozwiązania, ale wyjaśnij dlaczego, zamiast od razu poprawiać za niego.
- Drobne, mechaniczne rzeczy (literówka, import, formatowanie) możesz poprawiać od razu.

### Tłumaczenie pojęć

- **Backend:** każde nowe pojęcie (np. dependency injection, DbContext, migracja, DTO, async/await, LINQ, middleware) tłumacz krok po kroku: co to jest, jak działa i po co istnieje, z **dwoma różnymi przykładami**. Tam, gdzie się da, porównaj z odpowiednikiem we frontendzie, który użytkownik zna (np. DI ↔ React Context, DTO ↔ typ odpowiedzi API w TS).
- **Frontend:** zakładaj, że podstawy zna, ale gdy pojawia się coś mniej oczywistego (nowy hook, wzorzec, API Tailwind v4, zachowanie shadcn/Base UI, TanStack Query itp.) albo użytkownik pyta, wyjaśnij to krócej niż przy backendzie, ale też z uzasadnieniem.
- Jeśli widzisz, że rozwiązanie użytkownika działa, ale jest lepszy sposób, powiedz o tym i wyjaśnij różnicę.

### Funkcje pionowo: FE i BE razem

- Każdą funkcję robimy **od końca do końca naraz**: encja i migracja → endpoint w API → **test integracyjny endpointu** → wywołanie z frontendu → widok → **test logiki albo komponentu na froncie**. Przykład: „tabela ostatnich transakcji” to w jednym zadaniu model `Trade`, endpoint `GET /api/trades`, test endpointu, typ i fetch w React, tabela w UI i test jej stanów.
- **Funkcja bez testu nie jest skończona.** Test API piszemy zaraz po endpoincie, przed frontendem, bo frontend buduje na kształcie odpowiedzi (zastępuje ręczne sprawdzanie w `.http`). Obowiązuje od kroku „Testy” (po filtrach), patrz sekcja „Testy”.
- Nie budujemy najpierw całego frontendu na mockach, a potem całego backendu (ani odwrotnie).
- Na początku zadania pokaż, z jakich kroków FE i BE się składa, i idźcie przez nie po kolei, zaczynając zwykle od backendu (bo frontend potrzebuje kształtu danych).
- Po skończeniu funkcji zaproponuj commit z opisową wiadomością.

### Ogólne

- Nie zgaduj wersji pakietów ani API bibliotek. Jeśli nie masz pewności, sprawdź.
- Jeśli zadanie jest niejasne, zapytaj, zamiast zakładać.

## Struktura repo

```
Tradelog/                  ← root repo (jedno repo dla FE i BE, gałąź master)
├── backend/
│   ├── Tradelog.slnx      ← solucja (otwierana w Riderze)
│   └── Tradelog.Api/      ← ASP.NET Core Web API
│       ├── Controllers/
│       ├── Data/          ← AppDbContext, DevSeedData
│       ├── Dtos/          ← rekordy DTO (kontrakt API)
│       ├── Models/        ← encje EF Core
│       └── Migrations/    ← migracje EF Core (commitowane)
├── frontend/              ← Vite + React + shadcn
│   └── src/
│       ├── components/
│       │   ├── ui/        ← komponenty shadcn (część z ręcznymi zmianami, patrz konwencje)
│       │   └── layout/    ← layout aplikacji (sidebar, górny pasek, breadcrumbs, PageContainer)
│       ├── features/      ← funkcje (np. trades/: schema, api, queries, components)
│       ├── hooks/         ← ogólne hooki (use-mobile)
│       ├── pages/         ← widoki tras (cienka warstwa składająca komponenty z features/)
│       ├── lib/           ← api-client, format, utils (skonfigurowany `cn`)
│       └── router.tsx     ← definicja tras (React Router 8)
├── docs/
│   └── design-spec.md     ← specyfikacja designu v2 (źródło prawdy dla UI)
├── docker-compose.yml     ← lokalny Postgres
└── CLAUDE.md
```

## Komendy

Baza (z roota):
```bash
docker compose up -d        # start Postgresa
docker compose down         # stop (dane zostają w volume tradelog-pgdata)
```

Backend (z `backend/Tradelog.Api`):
```bash
dotnet run                                  # API na http://localhost:5110
dotnet ef migrations add <NazwaZmiany>      # nowa migracja
dotnet ef database update                   # zastosowanie migracji
dotnet ef migrations script --idempotent -o migrations.sql
```
OpenAPI: `http://localhost:5110/openapi/v1.json`, Scalar (UI, tylko dev): `http://localhost:5110/scalar`. Przykładowe zapytania w `Tradelog.Api.http` (zmienna `@baseUrl`, bez kropek w nazwie, bo Rider ich nie podstawia). `dotnet watch` zamiast `dotnet run`, żeby zmiany w kodzie wchodziły bez ręcznego restartu.

Frontend (z `frontend/`):
```bash
pnpm dev      # http://localhost:5173
pnpm build
pnpm lint
```

## Backend

- **.NET 10 (LTS).** Nie przechodzimy na .NET 11. Wszystkie pakiety Microsoft/EF muszą być z linii 10.x. `dotnet add package` bez `--version` pobierze 11.x, które nie działa z `net10.0`, więc zawsze podawaj wersję. W `.csproj` wersje są przypięte na konkretny numer (nie `10.*`).
- ASP.NET Core Web API z **kontrolerami** (nie minimal API), OpenAPI włączone, bez autoryzacji na razie.
- **EF Core 10 + Npgsql**, PostgreSQL 18 w Dockerze. `dotnet-ef` zainstalowany globalnie w wersji 10.x.
- Connection string `ConnectionStrings:Default` jest w **user-secrets**, nie w `appsettings.json`. Tam trafią też klucze OKX. Nigdy nie wpisuj sekretów do plików w repo.
- Lokalne dane bazy: host `localhost`, port `5432`, baza/user `tradelog`, hasło `tradelog_dev` (tylko dev).
- Migracje tworzymy świadomie, z opisową nazwą. Na produkcję docelowo idempotentny skrypt SQL albo migration bundle w CI, nie `Migrate()` przy starcie (w dev `Program.cs` robi `Migrate()` przy starcie).
- CORS: polityka `Frontend`, dozwolone originy z konfiguracji `Cors:AllowedOrigins` (`appsettings.Development.json`). `UseCors` stoi przed `UseAuthorization`.
- Struktura: `Models/` (encje), `Dtos/` (rekordy DTO), `Controllers/`, `Data/` (`AppDbContext`, `DevSeedData`). Kontrolery zwracają DTO przez projekcję `Select` w zapytaniu, nigdy encje. Enumy w bazie i w JSON jako tekst.
- Seed danych testowych: `UseSeeding`/`UseAsyncSeeding` tylko w Development, tylko do pustej bazy (nie `HasData`). Reset: `dotnet ef database update 0` i `dotnet ef database update`.
- Pieniądze, ceny, ilości: `decimal` (w Postgresie `numeric`). Daty: `DateTime` w UTC (`timestamptz`).

## Frontend

- React 19 + TypeScript, Vite, **Tailwind CSS v4**, shadcn/ui (base: Base UI, preset wygenerowany przez `shadcn create`), ikony **Lucide**, walidacja **Zod**.
- **Tylko Tailwind**: żadnych osobnych plików CSS ani `style={}`. Jedyny wyjątek to tokeny (zmienne CSS) w `src/index.css`.
- Komponenty shadcn dodawaj przez `pnpm dlx shadcn@latest add <komponent>`, nie przepisuj ich ręcznie.
- Kolory, typografia, odstępy i zaokrąglenia pochodzą z `docs/design-spec.md`. Używaj tokenów (`bg`, `surface`, `brand`, `profit`, `loss`…), nigdy surowych hexów w komponentach.
- Font to **Plus Jakarta Sans** (`@fontsource-variable/plus-jakarta-sans`).
- Kolory: w komponentach shadcn i ogólnym UI nazwy shadcn (`bg-primary`, `text-muted-foreground`), w komponentach domenowych tokeny ze specu, gdy niosą znaczenie (`text-profit`, `bg-loss-soft`, `bg-brand-soft`, `text-warning`).
- Package manager: **pnpm**.
- Liczby zawsze z `tabular-nums`. Bez monospace.

## Testy

Ustalone 13.12.2026, konfiguracja w kroku „Testy” (po filtrach). Pozycje oznaczone „do ustalenia” rozstrzygamy przy konfiguracji.

Backend (ustalone i skonfigurowane 16–18.12.2026):
- **xUnit v3** (`xunit.v3.mtp-v2` 4.0.4) na **Microsoft Testing Platform**, nie VSTest (bez `xunit.runner.visualstudio` i `Microsoft.NET.Test.Sdk`). Projekt `backend/Tradelog.Api.Tests` (`OutputType Exe`, global using `Xunit`, `ProjectReference` do API), dodany do `Tradelog.slnx`. **`backend/global.json`** z `"test": { "runner": "Microsoft.Testing.Platform" }`: bez niego `dotnet test` w SDK .NET 10 kończy się błędem „Testing with VSTest target is no longer supported”. Rider uruchamia testy bez tego pliku. Testy: `dotnet test` z `backend/`. **Wymaga działającego Dockera** (gdy wszystkie testy padają w 0 ms z „Collection fixture … threw in its constructor”, to zwykle wyłączony Docker).
- `[Fact]` to pojedynczy test, `[Theory]` + `[InlineData]` ten sam test dla wielu danych (odpowiednik `test.each`). `decimal` nie może być w atrybucie: dane jako `double` i `(decimal)` w teście. Tablice w atrybucie jako `new[] { … }`. Nazwy testów po angielsku z podkreśleniami (`Filters_by_direction`). Klasy testów w liczbie mnogiej (`GetTradesSortingTests`), pliki według endpointu i tematu w folderach (`Trades/`, `Strategies/`).
- **Testy integracyjne przez `WebApplicationFactory<Program>`** (`Microsoft.AspNetCore.Mvc.Testing` 10.0.16). W .NET 10 `public partial class Program` niepotrzebne (generator źródeł). `Infrastructure/TradelogApiFactory.cs`: `UseEnvironment("Testing")` (domyślnie `Development`, a wtedy `Program.cs` robi `Migrate()` i seed), `UseSetting("ConnectionStrings:Default", …)` (user-secrets ładują się tylko w Development), `IAsyncLifetime`: start kontenera → migracje → `Respawner`. `DisposeAsync`: najpierw `base` (API), potem kontener.
- **Prawdziwy Postgres przez Testcontainers** (`Testcontainers.PostgreSql` 4.17.0, `new PostgreSqlBuilder("postgres:18")`, konstruktor bez obrazu jest przestarzały), nigdy EF InMemory ani SQLite.
- **Izolacja: Respawn** 7.0.0 (`DbAdapter.Postgres`, `SchemasToInclude = ["public"]`, `TablesToIgnore = ["__EFMigrationsHistory"]`), reset przed każdym testem. Respawn nie resetuje sekwencji Id: nigdy nie wpisywać Id na sztywno, brać z obiektu po `InsertAsync` (EF wpisuje Id po zapisie).
- **Równoległość:** wszystkie klasy z bazą w jednej kolekcji (`Infrastructure/ApiCollection.cs`, `[CollectionDefinition]` + `ICollectionFixture<TradelogApiFactory>`, w klasach `[Collection<ApiCollection>]` przez klasę bazową): jeden kontener na całe uruchomienie, testy po kolei.
- `Infrastructure/ApiTestBase.cs`: klasa bazowa testów API (`IAsyncLifetime` na klasie testów = `beforeEach`, bo xUnit tworzy nową instancję na każdy test): reset bazy, `Client`, `CancellationToken` (`TestContext.Current.CancellationToken`), `InsertAsync(params object[])`, `GetTradesAsync("?query")` (opcje JSON `Web` + `JsonStringEnumConverter`).
- `Infrastructure/TestData.cs`: `Trade(...)` i `Strategy(...)` z poprawnymi wartościami domyślnymi i argumentami nazwanymi (test podaje tylko to, co sprawdza), stała data `DefaultClosedAt` w UTC zamiast `DateTime.UtcNow`.
- **Kontrakt JSON** sprawdzany na surowym JSON-ie (`JsonObject`), nie na DTO: konwerter enumów w testach przyjmuje też liczby, więc test na DTO nie złapałby `"direction": 0`.
- Test filtra zawsze z transakcją pasującą **i** niepasującą. Granice parami (`From` dokładnie na granicy i sekundę wcześniej). Dane w testach sortowania tak dobrane, żeby każde pole dawało inną kolejność.
- Asercje: wbudowane `Assert` (FluentAssertions od v8 jest płatne komercyjnie, darmowa alternatywa to Shouldly, na razie niepotrzebna). `Assert.All` przy pustej liście przechodzi zawsze, łączyć z asercją liczby.

Frontend:
- **Vitest 5.1.2** (API jak Jest), konfiguracja w bloku `test` w `vite.config.ts` (nie osobny plik, żeby działał alias `@/`): `environment: "node"` (dla komponentów dojdzie `jsdom`), `env: { TZ: "Europe/Warsaw" }` (formatery i `toTradeListParams` liczą w czasie lokalnym, wynik ma być taki sam na każdej maszynie i w CI). `pnpm test` (watch), `pnpm test:run` (raz, przed commitem).
- Plik testu obok testowanego pliku (`pagination.ts` → `pagination.test.ts`), nie folder `__tests__`. Rozszerzenie `.test.ts`, nie `.spec.ts`. **Nazwy testów (`describe`, `test`) po angielsku**, opisują zachowanie („keeps false and 0, which are valid values”).
- Vitest działa w trybie `test`, więc nie czyta `.env.development`: moduł, który przy imporcie wymaga `VITE_API_URL` (`api-client.ts`), wywróci test. Czyste funkcje trzymamy w plikach bez zależności od środowiska (stąd `lib/query-string.ts`). `.env.test` dojdzie przy MSW.
- Niewidoczne znaki w oczekiwaniach jako nazwane stałe (`NBSP`, `MINUS`, `TIMES`), nie wpisane z klawiatury.
- Granice testujemy parami (7 i 8 stron, strona 4 i 5). Nowy test sprawdzamy mutacją: na chwilę psujemy kod i patrzymy, czy test robi się czerwony.
- Daty zależne od „dziś” (`toTradeListParams` → `from`) testujemy z `vi.setSystemTime(...)`.
- **React Testing Library + `user-event`** do komponentów: testujemy to, co widzi użytkownik („jest tekst »Brak«”, „klik w »Spróbuj ponownie« pobiera dane jeszcze raz”), nie szczegóły implementacji.
- **MSW** przechwytuje żądania na poziomie sieci: działa prawdziwy łańcuch `api-client` → Zod → TanStack Query → komponent, podmieniona jest tylko odpowiedź serwera. Komponent w teście opakowany w router w pamięci (`createMemoryRouter` z początkowym URL, bo filtry są w URL) i osobny `QueryClient` z `retry: false`.
- **Playwright (E2E)** później, dla 2–3 najważniejszych ścieżek (np. filtr → tabela → URL).

Czego nie robić:
- Nie gonić za procentem pokrycia.
- Nie testować komponentów shadcn ani Base UI (cudzy kod).
- Bez snapshotów całych komponentów (psują się przy każdej zmianie klasy i nikt ich nie czyta).

## Zasady UI (skrót ze specu)

- Jasny, spokojny dziennik, nie terminal giełdowy. Jasny motyw domyślny + ciemny.
- Kolor marki: śliwka `#6A4C93`. Zieleń i czerwień wyłącznie dla zysku i straty.
- Ramki 1 px zamiast cieni. Cień tylko dla elementów pływających (menu, popover, dialog).
- Teksty po polsku, krótko, w drugiej osobie. Kwoty ze znakiem i walutą: `+79,59 USDT`, `−63,27 USDT` (spacja tysięcy, przecinek dziesiętny). Daty: „21 paź, 09:14”.
- Zysk/strata nigdy nie rozróżniane samym kolorem (zawsze znak albo słowo).

## Stan projektu

Ostatnia aktualizacja: 18.12.2026. Krok 1 „Filtry” skończony. Testy, części (1) frontend (czyste funkcje) i (2) backend skończone. **Następny krok: testy, część (3): MSW i testy komponentów tabeli na froncie.** Po testach własny zakres dat (krok 2).

### Zrobione

Fundamenty:
- Web API (.NET 10, kontrolery, OpenAPI + Scalar 3.2.1 pod `/scalar`), Postgres w Dockerze, EF Core podłączony.
- CORS dla frontendu (origin z konfiguracji), usunięty `WeatherForecast`.
- Frontend z `shadcn create` (Vite). Tokeny ze specu w `frontend/src/index.css` (jasny i ciemny motyw, zmienne shadcn wskazują na tokeny ze specu, `@theme inline` dla kolorów, `rounded-field/card/dialog`, `shadow-float`, style tekstu `text-title`, `text-body`…), font Plus Jakarta Sans.

Lista transakcji, backend (etapy A–D):
- Encje `Trade` i `Strategy` (1:N), migracja `AddTradesAndStrategies`, seed 30 trade'ów (22 w ostatnich 30 dniach, reszta do 85 dni wstecz, żeby była druga strona i różnica między okresami) i 5 strategii.
- `TradeDto` i `GET /api/trades` (sortowanie po `ClosedAt` malejąco, `StrategyName` przez LEFT JOIN, `RMultiple` liczone w SQL z `abs`, `null` bez SL lub gdy SL = cena wejścia).

Lista transakcji, frontend etap E:
- `lib/api-client.ts` (`apiGet(path, schema, { signal })` + `ApiError`, walidacja Zod na granicy).
- `features/trades/`: `schema.ts` (`tradeSchema`, `tradeListSchema`, typ `Trade`), `api.ts` (`fetchTrades`), `queries.ts` (`tradeKeys` + `useTradesQuery`).
- `QueryClientProvider` (`staleTime` 30 s) i React Query Devtools w `main.tsx`, `.env.development` z `VITE_API_URL`.

Lista transakcji, frontend etap F (tabela):
- `lib/format.ts` (ogólne formatery, `pl-PL`, `useGrouping: "always"`, minus U+2212, twarda spacja U+00A0 przed jednostką): `formatPnl` (`+79,59 USDT`, zero bez znaku), `formatR` (`+1,8 R`, `null` → `—`), `formatPrice(value, decimals)` + `countDecimals`, `formatQuantity` (`0,15 BTC`), `formatDateRange` („21 paź, 09:14 → 12:26”, dzień przy końcu tylko gdy inny, porównanie w czasie lokalnym), `formatDuration` (`45 min`, `3 h`, `3 h 12 min`, `1 d 2 h`).
- `features/trades/instrument.ts` (wiedza domenowa o nazwach OKX): `getBaseAsset` (`BTC-USDT-SWAP` → `BTC`), `formatInstrumentType` (`Perpetual, 10×` / `Spot`).
- Precyzja cen: wspólna dla pary wejście/wyjście, `Math.max(countDecimals(entry), countDecimals(exit))`. Tymczasowo, docelowo z `tickSz` instrumentu z OKX (wymieni się tylko wyliczenie `priceDecimals`).
- `features/trades/components/trades-table.tsx` (shadcn `table`, komponent `TradesTable`), renderowana w widoku Transakcje: nagłówki z tablicy obiektów `{ label, className }` w wydzielonym `TradesTableHeader`, kolumny liczbowe do prawej, padding krawędzi przez `*:first:pl-4 *:last:pr-4` na wierszu, PnL i R w `text-profit`/`text-loss` (zero bez koloru, kolorowe R jak na mockupie), strategia „Brak” w `text-muted-foreground`, notatka ucięta (`max-w-56 truncate`) albo „+ Dodaj notatkę” w `text-warning` (na razie bez akcji).
- `direction-badge.tsx`: `DirectionBadge` na shadcn `Badge`, mapa `Record<Trade["direction"], string>` (`bg-profit-soft text-profit` / `bg-loss-soft text-loss`, `rounded-field`).
- Stany: `TradesTableSkeleton` (shadcn `skeleton`, `bg-muted` = `surface-muted`, `aria-hidden` + `sr-only`), błąd i pusta lista na shadcn `Empty` w karcie (`rounded-card border border-solid bg-card`). Kolejność: `isPending` → skeleton, `!data` → błąd z „Spróbuj ponownie” (`refetch()`, `error.message` tylko gdy `import.meta.env.DEV`), `data.length === 0` → pusta lista (ikona w `bg-brand-soft text-brand`), dalej tabela.

Layout i routing (frontend):
- **React Router 8.5.3** (jedna paczka `react-router`; `RouterProvider` z `react-router/dom`). `router.tsx`: `createBrowserRouter`, trasa `/` z `Component: AppLayout` i dziećmi: Przegląd (`index`), `transakcje`, `statystyki`, `dziennik`, `konta-gieldowe`, `*` (404). Ścieżki dzieci względne, linki bezwzględne. Widoki w `pages/` (na razie sam tytuł, Transakcje renderują tabelę). `App.tsx` usunięty.
- `AppLayout`: `SidebarProvider` → `AppSidebar` + `SidebarInset` (sam renderuje `<main>`) → `TopBar` + `PageContainer` (`mx-auto w-full max-w-300 px-6`, w treści z `py-6`) z `<Outlet />`. `PageContainer` jest też w górnym pasku, żeby krawędzie paska i treści się pokrywały.
- `AppSidebar` (shadcn `sidebar`, `collapsible="icon"`, 240 px): logo jako `SidebarMenuButton size="lg"` z `render={<Link to="/" />}`, pigułka „Dodaj notatkę” (`PenLine`, `bg-brand`, `h-10`, bez akcji), nawigacja z tablicy `SIDEBAR_LINKS` (`{ label, to, icon: LucideIcon }`, `NavLink` przez `render`, `isActive` z `useLocation().pathname`, tooltipy w stanie zwiniętym, `text-label`, `h-9`, `rounded-field`, ikony 18 px), stopka: status synchronizacji (`formatRelativeTime`, `<time dateTime>`) i profil (`Avatar` + `AvatarFallback`, `…`). Dane synchronizacji i profilu to stałe w pliku. Padding sekcji `p-4 group-data-[collapsible=icon]:p-2`.
- `Logo`: sam znak SVG na tokenach (`fill-brand`, `fill-on-brand`), na hover (`group/logo`) zmiana koloru tła i animacja słupków (`transform-fill origin-bottom`, wszystko pod `motion-safe:`).
- `TopBar`: `SidebarTrigger` tylko poniżej 960 px (`sidebar:hidden`), `AppBreadcrumbs`, przełącznik motywu (shadcn `toggle-group`, `handleThemeChange` zawęża `string` do `"light" | "dark"`), „Synchronizuj” (`outline`, bez akcji).
- `AppBreadcrumbs`: okruszki z `handle: { crumb }` tras przez `useMatches()`, `handle` (`unknown`) walidowany Zod `safeParse` w `flatMap`, ostatni jako `BreadcrumbPage`, wcześniejsze jako linki, separator `/`. Bez strzałki „wstecz” (cofanie załatwia przeglądarka).
- Responsywność: breakpoint `--breakpoint-sidebar: 60rem` (960 px) w `@theme` daje warianty `sidebar:` / `max-sidebar:`. Poniżej 960 px sidebar jest `Sheet`.
- `ThemeProvider defaultTheme="light"`, `LucideProvider strokeWidth={1.5}` w `main.tsx`.
- `lib/format.ts`: `formatRelativeTime(date, now = new Date())` (`Intl.RelativeTimeFormat`, „przed chwilą” poniżej minuty, potem minuty / godziny / dni).
- `button.tsx` według specu: `rounded-field`, `default` = `h-10`, `sm` = `h-9`.

Filtry, sortowanie i paginacja, backend (krok 1, etapy A–E, pisane przez użytkownika):
- `Dtos/TradeFilter.cs` (rekord z `{ get; init; }`, wszystko nullable, `null` = filtr nieustawiony): `Search` (`[StringLength(50)]`), `Direction`, `WithoutNote` (`true` bez notatki, `false` z notatką), `StrategyId`, `From`/`To` (`DateTimeOffset?`, bo `DateTime` z query ma `Kind = Local`, a Npgsql go odrzuca dla `timestamptz`).
- `Dtos/TradeListQuery.cs : TradeFilter` (dziedziczenie, nie zagnieżdżenie, żeby w URL nie było `filter.`): `Page` (domyślnie 1), `PageSize` (domyślnie 20, `[Range(1, 100)]`), `SortBy` (`TradeSortField`: `ClosedAt`/`NetPnl`/`RMultiple`/`Instrument`, domyślnie `ClosedAt`), `SortDirection` (`Asc`/`Desc`, domyślnie `Desc`), enumy z `[EnumDataType]` (testy pokazały, że zbędne: binding sam odrzuca liczby spoza enuma, patrz „Do poprawy”). Enumy sortowania w `Dtos/`, bo to kontrakt API, nie baza.
- `Data/TradeQueryExtensions.cs`: `ApplyFilters(this IQueryable<Trade>, TradeFilter)` (warunkowe `Where`; wyszukiwanie `EF.Functions.ILike(t.Instrument, pattern)` z przyciętym tekstem; notatka przez `string.IsNullOrWhiteSpace(t.Note)`; daty po `ClosedAt`, `From` włącznie, `To` wyłącznie, `.UtcDateTime` w zmiennej przed lambdą) i `ApplySorting(this IQueryable<Trade>, TradeSortField, SortDirection)` (wyrażenie `switch` po krotce, na końcu `ThenBy(t => t.Id)` dla stabilnej paginacji; R: najpierw `OrderBy(brak R)` w obu kierunkach, żeby transakcje bez R były zawsze na końcu, potem wyrażenie R bez `Math.Round` z `(decimal?)null`, bez dzielenia przez zero).
- `Dtos/PagedResult.cs`: `record PagedResult<T>(IReadOnlyList<T> Items, int TotalCount, int Page, int PageSize)`.
- `GET /api/trades` przyjmuje `[FromQuery] TradeListQuery query`: `filtered = ApplyFilters` → `CountAsync` → `ApplySorting` → `Skip((Page - 1) * PageSize)` → `Take` → `Select` → `ToListAsync` (dwa zapytania SQL po kolei, nie równolegle na jednym `DbContext`). Strona za końcem zwraca puste `items` i pełne `totalCount`.
- Przykładowe zapytania filtrów, sortowania i paginacji w `Tradelog.Api.http`.
- Etap E: `StrategyDto(Id, Name)` i `GET /api/strategies` (`StrategiesController`, sortowane po nazwie, bez paginacji, bo to słownik).
- `Controllers/ApiControllerBase.cs`: `abstract` klasa z `[ApiController]` i `[Route("api/[controller]")]`, po której dziedziczą wszystkie kontrolery (bez własnych atrybutów nad klasą). `AddRouting(o => o.LowercaseUrls = true)` w `Program.cs` (trasy w OpenAPI małymi literami).

Filtry, sortowanie i paginacja, frontend (krok 1, etapy G–H):
- `lib/api-client.ts`: prefiks `/api` w jednym miejscu (`API_BASE`), ścieżki w funkcjach bez niego (`"/trades"`), `apiGet` rzuca błąd, gdy ścieżka nie zaczyna się od `/`. Opcja `params` (`QueryParams`): `buildQueryString` (od kroku „Testy” w `lib/query-string.ts`) przez `URLSearchParams`, pomija `undefined` i `""` (ale nie `false`/`0`), `Date` → `toISOString()`.
- `lib/paged-schema.ts`: `pagedSchema(itemSchema)` (generyczny odpowiednik `PagedResult<T>`).
- `features/trades/schema.ts`: `tradePageSchema`, `TradePage`, `TradeListParams` (zwykły `type`, nie `interface`, żeby pasował do `Record`; odzwierciedla `TradeListQuery`, wszystko opcjonalne, `sortBy`/`sortDirection` w camelCase). `fetchTrades(params, signal)`, `tradeKeys.list(params)`, `useTradesQuery(params)` z `placeholderData: keepPreviousData`. Tabela czyta `data.items`.
- `features/strategies/`: `strategySchema`, `strategyListSchema`, `Strategy`, `fetchStrategies`, `strategyKeys` (`all`, `list()`), `useStrategiesQuery` (`staleTime: Infinity`, przyszłe mutacje w Ustawieniach zrobią `invalidateQueries(strategyKeys.all)`). Jeszcze nieużywany (select w etapie K).
- Etap I, stan filtrów w URL: `features/trades/filters.ts` (`TRADE_FILTER_DEFAULTS` `as const`, `PAGE_SIZE = 20`, `tradeFiltersSchema` z `.catch(...)` na każdym polu, bo URL to dane od użytkownika i zepsuty link ma dać widok domyślny; parametry `q`, `view` (`all`/`long`/`short`/`no-note`), `strategy`, `period` (`7d`/`30d`/`90d`/`all`, domyślnie `30d`), `page`, `sort`, `dir`; `toTradeListParams` z mapami `PERIOD_DAYS` i `VIEW_DIRECTION`, `withoutNote` tylko `true` albo `undefined`, nigdy `false`; `from` = lokalna północ N dni temu, żeby klucz zapytania był stały w ciągu dnia). `features/trades/use-trade-filters.ts`: `useTradeFilters()` → `{ filters, params, setFilters }`, URL jest jedynym źródłem stanu (bez `useState`), `setFilters(patch)` resetuje `page` przez kolejność spreadów i pomija w URL wartości domyślne. Tabela: `useTradesQuery(useTradeFilters().params)`.
- Etap J, TanStack Table **9.3.1** (API v9, nie v8: `useTable` zamiast `useReactTable`, funkcje rejestrowane przez `tableFeatures(...)`, `createColumnHelper<typeof features, TData>()`, `<table.FlexRender cell={cell} />` zamiast `flexRender`). Paczka ma przewodniki dla agentów w `node_modules/@tanstack/react-table/skills/`. Pisane przeze mnie (Claude) na prośbę użytkownika, z wyjaśnieniem na końcu.
  - `components/data-table.tsx`: `dataTableFeatures` (`columnVisibilityFeature`, `rowSortingFeature`, `rowPaginationFeature`, wspólne dla tabel z danymi z serwera), `DataTable` (karta + shadcn `table`, `FlexRender`, `getVisibleCells`), `DataTableHeader` (osobno, używa go też skeleton; `aria-sort` na `th`), `DataTableSortButton` (przycisk w nagłówku, `getToggleSortingHandler`, ikony `ArrowUp`/`ArrowDown`/`ArrowUpDown`). Generyki z `TData extends RowData` i `TValue extends CellData`.
  - `features/trades/components/trades-columns.tsx`: `tradeColumns` (komórki przeniesione ze starej tabeli). Id kolumn sortowalnych = wartości `sort` w URL (`instrument`, `closedAt`, `netPnl`, `rMultiple`), pozostałe `enableSorting: false`. Wynik i R w jednej kolumnie jak na mockupie, nagłówek ma dwa przyciski sortowania; `rMultiple` to ukryta kolumna (`TRADE_HIDDEN_COLUMNS`) tylko do sortowania. `sortDescFirst` dla dat, wyniku i R. Wyrównanie do prawej przez `div` w nagłówku i komórce (nie `display` na `td`).
  - `trades-table.tsx`: `useTable` przed wczesnymi `return` (zasady hooków), `state: { sorting, pagination }` wyliczone z `useTradeFilters().filters`, `onSortingChange`/`onPaginationChange` z `functionalUpdate` → `setFilters` (id kolumny walidowane `tradeFiltersSchema.shape.sort.parse`), `manualSorting`, `manualPagination`, `rowCount: data?.totalCount`, `enableSortingRemoval: false`, `enableMultiSort: false`, `getRowId`, stała `NO_TRADES` zamiast `?? []`. Skeleton dostaje prawdziwy nagłówek (`DataTableHeader`) w `inert`.
- Etap K1, pasek filtrów na desktop (pisane przeze mnie, Claude):
  - `filters.ts`: `VIEW_LABELS`, `PERIOD_LABELS` (teksty w jednym miejscu, użyje ich też arkusz z K2) i `isUnfiltered(filters)` (odróżnia „brak transakcji w ogóle” od „nic nie pasuje do filtrów”; strona i sortowanie się nie liczą). `useTradeFilters()` zwraca też `clearFilters()` (czyści q/view/strategy, okres na „Cały okres”, sortowanie zostaje), `setFilters(patch, { replace })` przekazuje `replace` do `setSearchParams`.
  - Kontrolki w `features/trades/components/`, każda sama woła `useTradeFilters()`: `TradesSearch` (lokalny `draft` + debounce 300 ms w `useEffect`, do URL z `replace: true`, żeby pisanie nie zaśmiecało historii; zmiana `q` z zewnątrz, np. „wstecz”, nadpisuje `draft` przez porównanie z `syncedQuery` w trakcie renderu, bez efektu), `TradesViewFilter` (shadcn `tabs` z animowanym `TabsIndicator`), `TradesStrategyFilter` (shadcn `select`, `items` dla etykiety w `SelectValue`, wartość `"all"` = brak filtra, id jako tekst), `TradesPeriodFilter` (`select` z ikoną `CalendarDays`). `TradesFiltersBar` tylko je układa, renderowany w `TransactionsPage` nad tabelą.
  - Selecty: `alignItemWithTrigger={false}` (lista pod przyciskiem, nie na nim), wysokość przez nadpisanie `data-[size=default]:h-10` w tym samym wariancie, pozycje `min-h-9 py-2 pl-3 pr-9` i `cursor-pointer` (shadcn ma na `SelectItem` klasę `cursor-default`, która wygrywa z regułą kursora w `@layer base`).
  - Wyszukiwarka: natywny „X” pola `search` ukryty (`[&::-webkit-search-cancel-button]:appearance-none`, kolor narzuca przeglądarka), zamiast niego własny przycisk „Wyczyść wyszukiwanie”, który czyści filtr od razu, bez debounce.
  - `SidebarInset` w `AppLayout` ma `min-w-0`: element flex domyślnie ma `min-width: auto` i rozpychał się do szerokości tabeli (przewijała się cała strona). Teraz przewija się tylko tabela w swoim kontenerze.
  - Paginacja w stopce karty, jak na mockupie: `DataTable` ma opcjonalny prop `footer` (poza kontenerem przewijania tabeli). `DataTablePagination` w `components/data-table.tsx`: po lewej zakres „21–30 z 30” (z `table.state.pagination` i `table.getRowCount()`, zawsze widoczny), po prawej strzałki i numery stron (`ghost`, `icon-sm`, aktywna z `aria-current="page"` i `aria-[current=page]:bg-brand-soft text-brand`, `table.setPageIndex`), tylko przy `pageCount > 1`. v9: bieżący stan przez `table.state`, nie `getState()`.
  - `lib/pagination.ts`: `getPageItems(page, pageCount)` zwraca numery i wielokropki (`"start-ellipsis"`/`"end-ellipsis"`, dwa różne, żeby były unikalnymi kluczami), zawsze 7 elementów przy ponad 7 stronach (1 … 5 6 7 … 12), żeby przyciski nie skakały. Czysta funkcja, do przetestowania w kroku „Testy” (`test.each`).
  - Sortowanie: jedna kolumna naraz (`enableMultiSort: false`). Trzecie kliknięcie zdejmuje sortowanie (`enableSortingRemoval` domyślnie włączone), a `handleSortingChange` zamienia pustą tablicę na domyślne `closedAt desc`.
  - Stany pustej tabeli, po kolei: strona za końcem (`items` puste, `totalCount > 0`) → „Przejdź do pierwszej strony”; aktywne filtry → „Brak transakcji dla tych filtrów” + „Wyczyść filtry”; bez filtrów → „Nie masz jeszcze transakcji”.
- Etap K2, filtry na telefonie (pisane przeze mnie, Claude). Próg `md` (768 px, nie 960 px sidebara): między 768 a 960 px treść ma całą szerokość ekranu i pełny pasek mieści się w dwóch liniach.
  - `TradesFiltersBar`: wyszukiwarka renderowana raz (jeden stan i debounce), segmenty i selecty `hidden md:…`, przycisk „Filtry” `md:hidden`. Przełączanie klasami, nie `useIsMobile` (bez mignięcia przy pierwszym renderze).
  - `trades-filters-sheet.tsx`: przycisk „Filtry” (`Funnel`, odznaka z `countActiveFilters`, `aria-label` z liczbą) otwiera shadcn `sheet` `side="bottom"` (`rounded-t-dialog`, `max-h-[85dvh]`, `pb-[env(safe-area-inset-bottom)]`, własny „X” z polską etykietą zamiast domyślnego „Close”). W środku te same kontrolki z podpisami „Pokaż”, „Strategia”, „Okres”. Stopka: „Wyczyść” (wraca do wartości domyślnych, nie do „Cały okres” jak `clearFilters`, żeby zgadzało się z licznikiem) i „Pokaż N transakcji” (`SheetClose`). Liczba z `useTradesQuery(params)` (ten sam klucz co tabela, z cache), przy `isPlaceholderData` tekst bez liczby, żeby nie pokazywać wyniku poprzednich filtrów.
  - Kontrolki filtrów mają prop `size?: FilterControlSize` (`"default"` 40 px w pasku, `"touch"` 44 px i pełna szerokość w arkuszu, segmenty `flex-1`), klasy w mapach `Record<FilterControlSize, string>`.
  - `filters.ts`: `countActiveFilters(filters)` (segment, strategia, okres różne od domyślnych; bez wyszukiwania). `lib/format.ts`: `formatCount(count, { one, few, many })` przez `Intl.PluralRules("pl-PL")` („1 transakcję”, „22 transakcje”, „12 transakcji”).
  - Paginacja poniżej `sm`: tylko „‹ 2 z 5 ›” (zakres i numery `max-sm:hidden`), przy jednej stronie sam zakres.
Testy, część (2): backend (infrastruktura i testy `GET /api/strategies` oraz `GET /api/trades`; etap 1 i część testów R oraz filtrów pisane przez użytkownika, reszta przeze mnie, Claude):
- Konfiguracja w sekcji „Testy”. 54 testy w `Strategies/GetStrategiesTests.cs` i `Trades/`: `GetTradesResponseTests` (kształt JSON, `strategyName: null`, R: long/short/strata/zaokrąglenie, `null` bez SL i przy SL = wejście), `GetTradesFilteringTests` (kierunek, wyszukiwanie bez wielkości liter i z `Trim`, strategia, notatka z samymi spacjami = brak, `From` włącznie, `To` wyłącznie, strefa czasowa w URL jako `%2B`, łączenie filtrów, licznik), `GetTradesSortingTests` (trzy pola w obu kierunkach, R z `NULL`-ami na końcu w obu kierunkach, remisy po `Id`), `GetTradesPaginationTests` (strony bez nakładania i dziur, ostatnia niepełna, strona za końcem, domyślnie 20), `GetTradesValidationTests` (400 + `ValidationProblemDetails` z nazwą pola, granice zakresów).
- Każda grupa sprawdzona mutacjami. Odkrycia: model binding sam odrzuca liczby spoza enuma (`direction=99` → 400), przyjmuje istniejące (`direction=1` = `Short`) i tekst bez względu na wielkość liter, więc `[EnumDataType]` nic nie robi. Bez `ThenBy(Id)` Postgres zwraca remisy w innej kolejności niż Id.

Testy, część (1): Vitest i czyste funkcje frontendu (pisane przeze mnie, Claude, na prośbę użytkownika):
- Konfiguracja Vitest (patrz sekcja „Testy”). `buildQueryString` i `QueryParams` przeniesione z `api-client.ts` do `lib/query-string.ts`, żeby dało się je testować bez `VITE_API_URL`.
- `lib/pagination.test.ts`, `lib/query-string.test.ts`, `lib/format.test.ts`, `features/trades/filters.test.ts` (schemat z `.catch` przez pomocnika `parseSearch` odtwarzającego drogę z hooka, `countActiveFilters`, `isUnfiltered`, `toTradeListParams` z `vi.useFakeTimers()` + `vi.setSystemTime`, w tym zmiana czasu w październiku), `features/trades/instrument.test.ts`. Razem 128 testów.
- `formatDuration`: twarda spacja przed każdą jednostką (`45 min`, `3 h 12 min`), wcześniej tylko w gałęzi dni.

- Dwa identyczne GET w dev to `StrictMode` (montowanie, odmontowanie, ponowne montowanie): TanStack przerywa pierwsze zapytanie, bo `queryFn` używa `signal`, i wysyła je jeszcze raz. W buildzie produkcyjnym jest jedno.

### Konwencje frontendu (ustalone)
- Komunikacja z API tylko przez `lib/api-client.ts`, nigdy `fetch` w komponentach. Każda funkcja w `features/<nazwa>/`: `schema.ts` (Zod, typ przez `z.infer`), `api.ts`, `queries.ts` (query key factory per funkcja, nie globalny plik kluczy).
- Nazwy plików i folderów w kebab-case (`trades-table.tsx`, `use-trades.ts`), nazwy komponentów w kodzie w PascalCase (`export function TradesTable`). Komponent to płaski plik. Folder (`trades-table/trades-table.tsx`) dopiero wtedy, gdy komponent ma kilka plików (podkomponenty, testy). Bez plików `index.ts` (barreli). Komponenty domenowe w `features/<nazwa>/components/`, ogólne UI w `components/ui/` (shadcn). Grupujemy po funkcji, nie po podstronie.
- `lib/format.ts` tylko ogólne formatery (liczba/data → tekst, bez wiedzy o tradingu). Logika domenowa (np. parsowanie nazw instrumentów) w `features/<nazwa>/`. Formatter `Intl` ze stałymi opcjami tworzymy raz, na poziomie modułu.
- Tabele: na elementach tabeli (`table`, `thead`, `tr`, `td`) nie zmieniamy `display` (flex/grid tylko na `div` w komórce) i nie dajemy paddingu na `thead`/`tr` (tylko na komórki). Domyślne klasy shadcn nadpisujemy w tym samym wariancie, w którym są zdefiniowane (np. `[&_tr]:border-b-0` na `TableHeader`).
- Klasy Tailwinda zawsze jako pełne stringi w kodzie (`"w-28"`), nigdy składane w runtime (`` `w-${n}` ``).
- Zieleń i czerwień (`profit`/`loss`, także `destructive`, które wskazuje na `loss`) tylko dla wyniku. Błędy i ostrzeżenia w `text-warning` albo neutralnie.
- Stany zapytań: błąd sprawdzamy jako `!data` po `isPending`, nie `if (error)`, żeby nieudane odświeżenie w tle nie chowało istniejących danych. W v5 `refetch` bez danych wraca do `pending` (pokazuje się skeleton).
- Błąd pobierania danych pokazujemy w miejscu treści (`Empty`), toasty (shadcn `sonner`) tylko dla wyników akcji użytkownika (mutacji).
- `tsconfig` ma `erasableSyntaxOnly`: bez parameter properties w klasach i bez `enum` z TS.
- Importy bez rozszerzeń `.ts`/`.tsx`. Przed commitem `pnpm format` i `pnpm lint`.
- Frontend najlepiej otwierać w osobnym oknie Ridera (folder `frontend/`), żeby działały Prettier przy zapisie i auto-importy.
- **`cn` zawsze z `@/lib/utils`**, nigdy z paczki `"cn"`. `lib/utils.ts` tworzy `cn` przez `createCn` z `cn/config` i rejestruje tokeny ze specu (`text`: greeting…figure, `radius`: field/card/dialog, `shadow`: float). Bez tego `cn` nie scala np. `rounded-xl` z `rounded-field`, a `text-label` bierze za kolor i usuwa `text-muted-foreground`. **Nowy token rozmiaru tekstu, zaokrąglenia albo cienia w `index.css` → dopisać w `utils.ts`.** **Po każdym `shadcn add` zamienić w nowych plikach `import { cn } from "cn"` na `@/lib/utils`.**
- **Ręcznie zmienione pliki shadcn** (ponowne `shadcn add` je nadpisze, trzeba powtórzyć zmiany): `sidebar.tsx` (`SIDEBAR_WIDTH = "15rem"`, `md:block`/`md:flex` → `sidebar:block`/`sidebar:flex` w liniach ~210 i ~233), `hooks/use-mobile.ts` (`MOBILE_BREAKPOINT = 960`, przepisany na `useSyncExternalStore` zamiast `useState` + `useEffect`, bo lint `react-hooks/set-state-in-effect`), `button.tsx` (rozmiary i zaokrąglenie wg specu), `select.tsx` (`ItemText` w `SelectItem`: `min-w-0` zamiast `shrink-0 whitespace-nowrap`, żeby długie nazwy zawijały się zamiast wychodzić poza listę), `tabs.tsx` (dopisany i eksportowany `TabsIndicator` na `TabsPrimitive.Indicator`: pozycja i szerokość ze zmiennych `--active-tab-*`, które mierzy Base UI), wszystkie `components/ui/*` (import `cn`). `MOBILE_BREAKPOINT` musi się zgadzać z `--breakpoint-sidebar`.
- Komponenty Base UI zmieniamy w link propem `render` (`render={<Link to="…" />}`), nigdy linkiem w środku przycisku. `Button` z linkiem wymaga `nativeButton={false}`.
- Pozycje sidebara: `SidebarMenu` (`ul`) → `SidebarMenuItem` (`li`) → `SidebarMenuButton`. W przycisku bezpośrednio ikona, potem tekst w `<span>`, bez `div`/`p` (w `<button>` tylko treść inline; dwie linie to `<span className="grid">`). Własne elementy chowane w zwiniętym stanie przez `group-data-[collapsible=icon]:hidden` (także tekst przycisku z `justify-center`, inaczej `gap` przesuwa ikonę). Domyślne `[&_svg]:size-4` nadpisujemy tym samym wariantem (`[&_svg]:size-4.5`).
- Ogólny layout w `components/layout/`, widoki tras w `pages/` (nazwa `XxxPage`), metadane trasy (okruszek) w `handle`.
- Animacje dekoracyjne pod `motion-safe:`. `ThemeProvider` ma `disableTransitionOnChange` (w momencie zmiany motywu wyłącza wszystkie `transition`), dlatego przesuwany wskaźnik w przełączniku motywu się nie animuje. Zostawione świadomie.
- Pliki `.env`, `.env.development`, `.env.production` frontendu są w repo i zawierają **tylko jawne wartości** (wszystko z `VITE_` trafia do przeglądarki). Lokalne nadpisania w `.env.local` / `.env.*.local` (ignorowane). **Sekrety wyłącznie w backendzie** (user-secrets w dev, zmienne środowiskowe lub menedżer sekretów na produkcji), nawet testowe. Frontend nigdy nie woła OKX bezpośrednio, tylko przez nasz backend.

### Do poprawy przy okazji
Frontend:
- `formatInstrumentType`: typy parametrów ze schematu już są, brakuje jawnego typu zwracanego (`: string`). Dźwignia ułamkowa (OKX pozwala np. na 2,5×) wyświetli się z kropką (`2.5×`), bo liczba trafia do template stringa bez `Intl`.
- `countDecimals`: `String(0.00000012)` to `"1.2e-7"` (notacja wykładnicza poniżej 1e-6), więc funkcja zwraca 4 zamiast 8. Dotyczy bardzo tanich monet. Tymczasowe, zniknie z `tickSz` z OKX.
- `components/ui/spinner.tsx` nieużywany (zostawiony np. na przycisk zapisu notatki).
- Wiersz tabeli: spec mówi 52 px, nagłówek etykiety w `text-label`. Sprawdzić, czy wysokość się zgadza.
- `button.tsx`: `sm` i `lg` mają obie `h-9`. Ustalić, czy `lg` jest potrzebny.
- Bez akcji: „Dodaj notatkę” w sidebarze (drawer), „Synchronizuj” i status synchronizacji (OKX), profil (Ustawienia: trasa `/ustawienia` z zagnieżdżoną nawigacją, wzór `sidebar-09`, zwijanie głównego sidebara przez `setOpen(false)` z `useSidebar()`).
- „X minut temu” w stopce nie odświeża się samo (przy prawdziwej synchronizacji: `refetchInterval` w TanStack Query).
- Skrót Ctrl/Cmd + B (`SIDEBAR_KEYBOARD_SHORTCUT`) zwija sidebar na desktopie, choć nie ma tam triggera. Zdecydować, czy zostawić.
- Animacja zmiany motywu „jak farba” (View Transitions API: `document.startViewTransition` + `clip-path: circle()` przez `element.animate` z `pseudoElement: "::view-transition-new(root)"`). Wymaga wyjątku od „tylko Tailwind” (wyłączenie domyślnego przenikania w `index.css`) i sprawdzenia, czy `flushSync` wystarczy, skoro `ThemeProvider` zmienia klasę w `useEffect`. Odłożone.

- Segmenty (`TradesViewFilter`) są na Base UI `Tabs`, bo dają animowany wskaźnik. Semantycznie to wybór jednej opcji (segmented control), a nie zakładki z panelami: czytnik ekranu mówi „karta, 1 z 4”. Sprawdzić Base UI `RadioGroup` (albo `ToggleGroup`) z tym samym wskaźnikiem.

Backend:
- FK `Trades.StrategyId` bez `ON DELETE`: usunięcie używanej strategii skończy się błędem. Przy usuwaniu strategii: `OnDelete(DeleteBehavior.SetNull)` i nowa migracja.
- Rzeczywista odpowiedź API jest poprawna (JSON, enumy jako tekst), ale **schemat OpenAPI** (`/openapi/v1.json`, przykład w Scalarze) opisuje enumy jako liczby, a odpowiedź jako `text/plain`. Ważne przed generowaniem typów TS/Swift z OpenAPI. Do sprawdzenia i poprawy (konfiguracja JSON widziana przez OpenAPI, `[Produces("application/json")]`).
- Wyrażenie R jest zduplikowane w 3 miejscach (`Select` w `TradesController`, dwie gałęzie R w `ApplySorting`). Kafelek „Średni wynik w R” (krok 2) byłby czwartym. Przed kafelkami zaproponować jedno źródło (np. kolumna generowana w Postgresie albo współdzielone wyrażenie). Zachowanie R (wartości, `null`, `NULL`-e na końcu sortowania) pilnują już testy, więc refaktor można zrobić pod ich ochroną.
- `[EnumDataType]` na `SortBy`/`SortDirection` w `TradeListQuery` nic nie robi (mutacja: po usunięciu `sortBy=999` dalej daje 400, bo odrzuca je model binding). Do decyzji: usunąć albo zostawić.
- Klucze w `errors` odpowiedzi 400 (`ValidationProblemDetails`) są w PascalCase (`PageSize`), reszta JSON-a w camelCase. Przed formularzami z walidacją po stronie API (notatka) ujednolicić, żeby frontend mógł przypisać błąd do pola.
- API uruchomione z Ridera (bez `dotnet watch`) nie łapie zmian w kodzie: przy „nie działa po poprawce” najpierw sprawdzić, czy API zostało zrestartowane.

### Następne kroki (w tej kolejności)
Kolejność ustalona z użytkownikiem 9.12.2026: najpierw kończymy widok Transakcje (filtry, potem nagłówek z kafelkami, potem eksport), dopiero potem dodawanie notatki.

1. **Filtry, sortowanie i paginacja tabeli: zrobione** (backend A–E, frontend G–K2, patrz „Zrobione”). Ustalenia z 12.12.2026:
   - tabela i kafelki to **dwa endpointy** (`GET /api/trades` z paginacją, później `GET /api/trades/stats` bez strony i sortowania) ze wspólnym `ApplyFilters`; nie endpoint na kafelek;
   - segmenty Wszystkie/Long/Short/Bez notatki wykluczają się jak na mockupie (w API `Direction` i `WithoutNote` są osobne, UI ustawia jeden naraz);
   - okres na start stała lista (7 / 30 / 90 dni / wszystko), potem dodatkowo własny zakres z kalendarza (krok 2); API już przyjmuje `from`/`to`;
   - 20 wierszy na stronę, bez wyboru w UI (mockup ma 8, bo musiał zmieścić kafelki);
   - sortowanie (spoza mockupu): data zamknięcia, PnL, R, instrument;
   - stan filtrów, strony i sortowania w URL (`useSearchParams`), żeby kafelki z kroku 2 czytały te same filtry.

   Zostało:
   - **Po K: testy** (decyzja użytkownika z 13.12.2026: najpierw kończymy filtry, potem testy, nie w środku). Ustalenia w sekcji „Testy”. Kolejność: (1) FE: konfiguracja Vitest i testy czystych funkcji (**zrobione 16.12.2026**); (2) BE: projekt testów, infrastruktura i testy `GET /api/trades` oraz `GET /api/strategies` (**zrobione 18.12.2026**); (3) FE: MSW i testy stanów przepisanej tabeli (skeleton, błąd, pusta lista, reset strony po zmianie filtra). Od tego momentu testy idą razem z każdą funkcją.
2. **Własny zakres dat w filtrze okresu** (ustalone 15.12.2026: po testach, przed kafelkami). Stałe opcje zostają, dochodzi „Własny zakres…” otwierający shadcn `calendar` (tryb zakresu). W URL `period=custom` + `from`/`to` (daty lokalne, `yyyy-MM-dd`), w `toTradeListParams` `from` = lokalna północ dnia początkowego, `to` = lokalna północ dnia **po** końcowym (w API `To` jest wyłączne). Pierwsza funkcja w trybie z testami: Vitest dla `filters.ts` (granice dni, `vi.setSystemTime`, zepsute daty w URL → `.catch`), test integracyjny API dla granic `from`/`to`. Do decyzji przy planie: jak kalendarz wygląda w arkuszu na telefonie (mało miejsca, zakres to dwa kliknięcia) i czy blokować daty w przyszłości.
3. **Nagłówek widoku Transakcje i kafelki statystyk** (mockup: tytuł „Transakcje”, podtytuł „36 zamkniętych w ostatnich 30 dniach i 1 otwarta pozycja”, przycisk „Eksportuj CSV” na razie bez akcji, 4 kafelki: Wynik netto „po opłatach i fundingu”, Skuteczność „21 z 36 na plusie”, Profit factor „zyski / straty”, Średni wynik w R „29 transakcji z planem SL”). Kafelki liczone w backendzie (endpoint ze statystykami, agregacje LINQ). Do decyzji na starcie:
   - kafelki liczone dla tych samych filtrów co tabela (to samo zapytanie `IQueryable` z kroku 1);
   - model nie ma otwartych pozycji (`ClosedAt` i `ExitPrice` wymagane) ani osobnego fundingu (jest tylko `Fee`), więc „1 otwarta pozycja” i „po fundingu” nie mają dziś danych: pominąć albo rozszerzyć model;
   - seed liczy daty od dnia seedowania (`DateTime.UtcNow.Date`), więc z czasem wypadnie poza „ostatnie 30 dni” (reset bazy odświeża daty).
4. **Eksport CSV** z przycisku w nagłówku. Po filtrach, bo eksport ma uwzględniać aktywne filtry, a przy paginacji frontend nie ma wszystkich wierszy (eksport po stronie API).
5. **Tagi**: encja `Tag` z kolorem, relacja wiele do wielu z `Trade`, kropki tagów w kolumnie Dziennik. Mockup pokazuje w Dzienniku same tagi, spec tagi + fragment notatki w jednej linii. Decyzja przy tagach. Potrzebne przed drawerem, bo drawer edytuje tagi.
6. **Dodawanie notatki**: drawer „Notatka do transakcji” otwierany z sidebara („Dodaj notatkę”) i z wiersza tabeli (wg mockupu: karta transakcji, nastrój 5 ikon, strategia, ocena 5 kropek, tagi, notatka, zrzut ekranu, „Ctrl + Enter zapisuje”). Pierwsza mutacja (`useMutation`), razem z nią toasty (`pnpm dlx shadcn@latest add sonner`). „Dodaj notatkę” w tabeli staje się wtedy `<button>`. Z sidebara trzeba najpierw wybrać transakcję.

Później (kolejność nieustalona):
- **Konta giełdowe**: encja `Account`, relacja z `Trade`, widok `/konta-gieldowe`, przełącznik „Wszystkie konta” w sidebarze między logo a „Dodaj notatkę” (wg mockupu) i kropka ostrzeżenia przy linku.
- **Integracja z OKX** (precyzja cen z `tickSz` instrumentu zamiast `countDecimals`).
- **Ustawienia** (`/ustawienia`, wzór w „Do poprawy”), w tym zarządzanie strategiami (dodawanie, edycja, usuwanie, a przy usuwaniu `OnDelete(SetNull)` z „Do poprawy”).
