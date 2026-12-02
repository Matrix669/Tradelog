import type { Trade } from "@/features/trades/schema"

export function getBaseAsset(instrument: string): string {
  return instrument.split("-")[0]
}

export function formatInstrumentType(
  type: Trade["instrumentType"],
  leverage: Trade["leverage"]
) {
  return leverage ? `${type}, ${leverage}\u00D7` : type
}
