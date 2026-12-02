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

- Każdą funkcję robimy **od końca do końca naraz**: encja i migracja → endpoint w API → wywołanie z frontendu → widok. Przykład: „tabela ostatnich transakcji” to w jednym zadaniu model `Trade`, endpoint `GET /api/trades`, typ i fetch w React i tabela w UI.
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
│       ├── components/ui/ ← komponenty shadcn
│       ├── features/      ← funkcje (np. trades/: schema, api, queries, components)
│       └── lib/           ← api-client, format, utils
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

## Zasady UI (skrót ze specu)

- Jasny, spokojny dziennik, nie terminal giełdowy. Jasny motyw domyślny + ciemny.
- Kolor marki: śliwka `#6A4C93`. Zieleń i czerwień wyłącznie dla zysku i straty.
- Ramki 1 px zamiast cieni. Cień tylko dla elementów pływających (menu, popover, dialog).
- Teksty po polsku, krótko, w drugiej osobie. Kwoty ze znakiem i walutą: `+79,59 USDT`, `−63,27 USDT` (spacja tysięcy, przecinek dziesiętny). Daty: „21 paź, 09:14”.
- Zysk/strata nigdy nie rozróżniane samym kolorem (zawsze znak albo słowo).

## Stan projektu

Ostatnia aktualizacja: 2.12.2026. Ostatni commit: `feat(frontend): delete test code in trades table` (koniec etapu F).

### Zrobione

Fundamenty:
- Web API (.NET 10, kontrolery, OpenAPI + Scalar 3.2.1 pod `/scalar`), Postgres w Dockerze, EF Core podłączony.
- CORS dla frontendu (origin z konfiguracji), usunięty `WeatherForecast`.
- Frontend z `shadcn create` (Vite). Tokeny ze specu w `frontend/src/index.css` (jasny i ciemny motyw, zmienne shadcn wskazują na tokeny ze specu, `@theme inline` dla kolorów, `rounded-field/card/dialog`, `shadow-float`, style tekstu `text-title`, `text-body`…), font Plus Jakarta Sans.

Lista transakcji, backend (etapy A–D):
- Encje `Trade` i `Strategy` (1:N), migracja `AddTradesAndStrategies`, seed 14 trade'ów i 5 strategii.
- `TradeDto` i `GET /api/trades` (sortowanie po `ClosedAt` malejąco, `StrategyName` przez LEFT JOIN, `RMultiple` liczone w SQL z `abs`, `null` bez SL lub gdy SL = cena wejścia).

Lista transakcji, frontend etap E:
- `lib/api-client.ts` (`apiGet(path, schema, { signal })` + `ApiError`, walidacja Zod na granicy).
- `features/trades/`: `schema.ts` (`tradeSchema`, `tradeListSchema`, typ `Trade`), `api.ts` (`fetchTrades`), `queries.ts` (`tradeKeys` + `useTradesQuery`).
- `QueryClientProvider` (`staleTime` 30 s) i React Query Devtools w `main.tsx`, `.env.development` z `VITE_API_URL`.

Lista transakcji, frontend etap F (tabela):
- `lib/format.ts` (ogólne formatery, `pl-PL`, `useGrouping: "always"`, minus U+2212, twarda spacja U+00A0 przed jednostką): `formatPnl` (`+79,59 USDT`, zero bez znaku), `formatR` (`+1,8 R`, `null` → `—`), `formatPrice(value, decimals)` + `countDecimals`, `formatQuantity` (`0,15 BTC`), `formatDateRange` („21 paź, 09:14 → 12:26”, dzień przy końcu tylko gdy inny, porównanie w czasie lokalnym), `formatDuration` (`45 min`, `3 h`, `3 h 12 min`, `1 d 2 h`).
- `features/trades/instrument.ts` (wiedza domenowa o nazwach OKX): `getBaseAsset` (`BTC-USDT-SWAP` → `BTC`), `formatInstrumentType` (`Perpetual, 10×` / `Spot`).
- Precyzja cen: wspólna dla pary wejście/wyjście, `Math.max(countDecimals(entry), countDecimals(exit))`. Tymczasowo, docelowo z `tickSz` instrumentu z OKX (wymieni się tylko wyliczenie `priceDecimals`).
- `features/trades/components/trades-table.tsx` (shadcn `table`), renderowana w `App.tsx`: nagłówki z tablicy obiektów `{ label, className }` w wydzielonym `TradesTableHeader`, kolumny liczbowe do prawej, padding krawędzi przez `*:first:pl-4 *:last:pr-4` na wierszu, PnL i R w `text-profit`/`text-loss` (zero bez koloru, kolorowe R jak na mockupie), strategia „Brak” w `text-muted-foreground`, notatka ucięta (`max-w-56 truncate`) albo „+ Dodaj notatkę” w `text-warning` (na razie bez akcji).
- `direction-badge.tsx`: `DirectionBadge` na shadcn `Badge`, mapa `Record<Trade["direction"], string>` (`bg-profit-soft text-profit` / `bg-loss-soft text-loss`, `rounded-field`).
- Stany: `TradesTableSkeleton` (shadcn `skeleton`, `bg-muted` = `surface-muted`, `aria-hidden` + `sr-only`), błąd i pusta lista na shadcn `Empty` w karcie (`rounded-card border border-solid bg-card`). Kolejność: `isPending` → skeleton, `!data` → błąd z „Spróbuj ponownie” (`refetch()`, `error.message` tylko gdy `import.meta.env.DEV`), `data.length === 0` → pusta lista (ikona w `bg-brand-soft text-brand`), dalej tabela.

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
- Pliki `.env`, `.env.development`, `.env.production` frontendu są w repo i zawierają **tylko jawne wartości** (wszystko z `VITE_` trafia do przeglądarki). Lokalne nadpisania w `.env.local` / `.env.*.local` (ignorowane). **Sekrety wyłącznie w backendzie** (user-secrets w dev, zmienne środowiskowe lub menedżer sekretów na produkcji), nawet testowe. Frontend nigdy nie woła OKX bezpośrednio, tylko przez nasz backend.

### Do poprawy przy okazji
Frontend:
- Przycisk z presetu ma `rounded-2xl` i `h-8`, spec mówi 8 px i 40 px (poprawić przy komponentach przycisku).
- `ThemeProvider` ma `defaultTheme="system"`, spec mówi jasny domyślny.
- Komponent tabeli nazywa się `TradeTable`, a plik `trades-table.tsx`: zmienić na `TradesTable` (także import w `App.tsx`).
- `formatInstrumentType(type: string, leverage?: number | null)`: lepiej typy ze schematu (`Trade["instrumentType"]`, `Trade["leverage"]`) i jawny typ zwracany.
- `components/ui/spinner.tsx` nieużywany (zostawiony np. na przycisk zapisu notatki).
- Wiersz tabeli: spec mówi 52 px, nagłówek etykiety w `text-label`. Sprawdzić przy layoucie, czy wysokość się zgadza.

Backend:
- FK `Trades.StrategyId` bez `ON DELETE`: usunięcie używanej strategii skończy się błędem. Przy usuwaniu strategii: `OnDelete(DeleteBehavior.SetNull)` i nowa migracja.
- Rzeczywista odpowiedź API jest poprawna (JSON, enumy jako tekst), ale **schemat OpenAPI** (`/openapi/v1.json`, przykład w Scalarze) opisuje enumy jako liczby, a odpowiedź jako `text/plain`. Ważne przed generowaniem typów TS/Swift z OpenAPI. Do sprawdzenia i poprawy (konfiguracja JSON widziana przez OpenAPI, `[Produces("application/json")]`).
- Trasa z tokenu `[controller]` pokazuje się jako `/api/Trades` (wielka litera). Ewentualnie `AddRouting(o => o.LowercaseUrls = true)`.

### Następne kroki (w tej kolejności)
Kolejność ustalona z użytkownikiem 2.12.2026:

1. **Layout aplikacji i routing** wg specu: sidebar 240 px (logo, przycisk „Dodaj notatkę”, nawigacja Przegląd/Transakcje/Statystyki/Dziennik, Konta z kropkami, na dole status synchronizacji i profil), górny pasek (zakładki widoku, przełącznik motywu ☀/☾), treść max 1200 px. Trasy z sidebara na start jako puste widoki (sam tekst). Tabela trafia do widoku Transakcje. Poniżej 960 px sidebar chowa się pod ikonę menu. Stopka: do ustalenia, bo spec jej nie przewiduje (dół sidebara pełni tę rolę). Biblioteka routingu do wyboru i sprawdzenia wersji na początku zadania.
2. **Dokończenie tabeli: paginacja, filtry, sortowanie** (mockup: segmenty Wszystkie/Long/Short/Bez notatki, wyszukiwarka, „Wszystkie strategie”, „Ostatnie 30 dni”, tagi, paginacja pod tabelą). Funkcja pionowa: do rozważenia filtrowanie i paginacja po stronie API (parametry zapytania, LINQ `Where`/`Skip`/`Take`, łączna liczba wyników), bo z OKX przyjdą setki transakcji. Na froncie TanStack Table (`@tanstack/react-table`, v9, `latest` 9.3.1 w dniu sprawdzenia; tutoriale w sieci są często pod v8), struktura wg przewodnika shadcn Data Table: `trades-columns.tsx` w `features/trades/components/`, ogólny `components/data-table.tsx`.
3. **Nagłówek widoku Transakcje i kafelki statystyk** (tytuł, „Eksportuj CSV”, kafelki typu Profit factor, Średni wynik w R). Kafelki liczone w backendzie (endpoint ze statystykami, agregacje LINQ), najlepiej dla tego samego zakresu co filtry z kroku 2.
4. **Tagi**: encja `Tag` z kolorem, relacja wiele do wielu z `Trade`, kropki tagów w kolumnie Dziennik. Mockup pokazuje w Dzienniku same tagi, spec tagi + fragment notatki w jednej linii. Decyzja przy tagach. Potrzebne przed drawerem, bo drawer edytuje tagi.
5. **Dodawanie notatki**: drawer „Notatka do transakcji” otwierany z sidebara („Dodaj notatkę”) i z wiersza tabeli (wg mockupu: karta transakcji, nastrój 5 ikon, strategia, ocena 5 kropek, tagi, notatka, zrzut ekranu, „Ctrl + Enter zapisuje”). Pierwsza mutacja (`useMutation`), razem z nią toasty (`pnpm dlx shadcn@latest add sonner`). „Dodaj notatkę” w tabeli staje się wtedy `<button>`. Z sidebara trzeba najpierw wybrać transakcję.

Później: **integracja z OKX** (precyzja cen z `tickSz` instrumentu zamiast `countDecimals`).
