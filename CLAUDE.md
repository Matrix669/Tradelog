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
│       ├── Data/          ← AppDbContext
│       └── Migrations/    ← migracje EF Core (commitowane)
├── frontend/              ← Vite + React + shadcn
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

Zrobione:
- Web API (.NET 10, kontrolery, OpenAPI) działa.
- Postgres w Dockerze, EF Core podłączony, migracja `Init` zastosowana.
- Frontend z `shadcn create` (Vite) działa.
- Repo git w roocie.
- Tokeny ze specu w `frontend/src/index.css` (jasny i ciemny motyw, zmienne shadcn wskazują na tokeny ze specu, `@theme inline` dla kolorów, `rounded-field/card/dialog`, `shadow-float`, style tekstu `text-title`, `text-body`…), font Plus Jakarta Sans (fontsource).

Do poprawy przy okazji:
- Przycisk z presetu ma `rounded-2xl` i `h-8`, spec mówi 8 px i 40 px (poprawić przy komponentach przycisku).
- `ThemeProvider` ma `defaultTheme="system"`, spec mówi jasny domyślny.

- CORS dla frontendu (origin z konfiguracji), usunięty `WeatherForecast`.
- Lista transakcji, backend (etapy A–D): encje `Trade` i `Strategy` (1:N), migracja `AddTradesAndStrategies`, seed 14 trade'ów i 5 strategii, `TradeDto` i `GET /api/trades` (sortowanie po `ClosedAt` malejąco, `StrategyName` przez LEFT JOIN, `RMultiple` liczone w SQL). Scalar 3.2.1.

Do poprawy przy okazji (backend):
- FK `Trades.StrategyId` bez `ON DELETE`: usunięcie używanej strategii skończy się błędem. Przy usuwaniu strategii: `OnDelete(DeleteBehavior.SetNull)` i nowa migracja.
- Rzeczywista odpowiedź API jest poprawna (JSON, enumy jako tekst), ale **schemat OpenAPI** (`/openapi/v1.json`, przykład w Scalarze) opisuje enumy jako liczby, a odpowiedź jako `text/plain`. Ważne przed generowaniem typów TS/Swift z OpenAPI. Do sprawdzenia i poprawy (konfiguracja JSON widziana przez OpenAPI, `[Produces("application/json")]`).
- Trasa z tokenu `[controller]` pokazuje się jako `/api/Trades` (wielka litera). Ewentualnie `AddRouting(o => o.LowercaseUrls = true)`.

- Lista transakcji, frontend etap E: `lib/api-client.ts` (`apiGet(path, schema, { signal })` + `ApiError`, walidacja Zod na granicy), `features/trades/` (`schema.ts`, `api.ts`, `queries.ts` z `tradeKeys` + `useTradesQuery`), `QueryClientProvider` (`staleTime` 30 s) i devtools w `main.tsx`, `.env.development` z `VITE_API_URL`. W `App.tsx` tymczasowy test (liczba trade'ów).

Konwencje frontendu (ustalone):
- Komunikacja z API tylko przez `lib/api-client.ts`, nigdy `fetch` w komponentach. Każda funkcja w `features/<nazwa>/`: `schema.ts` (Zod, typ przez `z.infer`), `api.ts`, `queries.ts` (query key factory per funkcja, nie globalny plik kluczy).
- `tsconfig` ma `erasableSyntaxOnly`: bez parameter properties w klasach i bez `enum` z TS.
- Importy bez rozszerzeń `.ts`/`.tsx`. Przed commitem `pnpm format` i `pnpm lint`.
- Frontend najlepiej otwierać w osobnym oknie Ridera (folder `frontend/`), żeby działały Prettier przy zapisie i auto-importy.

Następne kroki:
1. Lista transakcji, frontend etap F: formatery w `lib/format.ts` (kwoty `+79,59 USDT`/`−63,27 USDT`, ceny, daty „21 paź, 09:14 → 12:26”, czas trwania „3 h 12 min”) i tabela shadcn wg mockupu ( Instrument + typ/dźwignia, Kierunek, Strategia, Otwarcie i zamknięcie + czas trwania, Wielkość, Śr. cena wejścia → wyjścia, Wynik netto + R, Dziennik). Użytkownik pisze sam. Tabela tymczasowo w `App.tsx`.
2. Tagi: encja `Tag` z kolorem, relacja wiele do wielu z `Trade`, kolumna Dziennik z kropkami tagów.
3. Layout aplikacji wg specu (sidebar 240 px, górny pasek z przełącznikiem motywu, routing) z pustymi widokami: Przegląd, Transakcje, Statystyki, Dziennik, Konta.