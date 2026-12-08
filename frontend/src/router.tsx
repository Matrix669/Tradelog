import { createBrowserRouter } from "react-router"
import { AppLayout } from "@/components/layout/app-layout"
import { TransactionsPage } from "@/pages/transactions-page"
import { OverviewPage } from "@/pages/overview-page"
import { StatisticsPage } from "@/pages/statistics-page"
import { DiaryPage } from "@/pages/diary-page"
import { TradingAccountsPage } from "@/pages/trading-accounts-page"
import { NotFoundPage } from "@/pages/not-found-page"

export const router = createBrowserRouter([
  {
    path: "/",
    Component: AppLayout,
    children: [
      { index: true, Component: OverviewPage, handle: { crumb: "Przegląd" } },
      {
        path: "transakcje",
        Component: TransactionsPage,
        handle: { crumb: "Transakcje" },
      },
      {
        path: "statystyki",
        Component: StatisticsPage,
        handle: { crumb: "Statystyki" },
      },
      { path: "dziennik", Component: DiaryPage, handle: { crumb: "Dziennik" } },
      {
        path: "konta-gieldowe",
        Component: TradingAccountsPage,
        handle: { crumb: "Konta giełdowe" },
      },
      {
        path: "*",
        Component: NotFoundPage,
        handle: { crumb: "Nie znaleziono" },
      },
    ],
  },
])
