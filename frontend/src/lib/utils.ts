import { createCn } from "cn/config"

// `cn` scala klasy Tailwinda i usuwa konflikty (np. "px-3" + "px-4" → "px-4").
// Domyślnie nie zna naszych tokenów z index.css, więc np. `text-label` brał
// za kolor tekstu (i usuwał `text-muted-foreground`), a `rounded-field` nie
// zastępował `rounded-xl`. Tu rejestrujemy je w odpowiednich skalach.
// Nowy token rozmiaru tekstu, zaokrąglenia albo cienia w index.css → dopisz go tutaj.
export const cn = createCn({
  extend: {
    theme: {
      text: [
        "greeting",
        "title",
        "heading",
        "card-title",
        "body",
        "body-strong",
        "label",
        "caption",
        "figure",
      ],
      radius: ["field", "card", "dialog"],
      shadow: ["float"],
    },
  },
})
