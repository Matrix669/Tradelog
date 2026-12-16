using Tradelog.Api.Models;

namespace Tradelog.Api.Tests.Infrastructure;

public static class TestData
{
    public static readonly DateTime DefaultClosedAt = new(2026, 12, 1, 12, 0, 0, DateTimeKind.Utc);

    public static Strategy Strategy(string name = "Breakout") => new() { Name = name };

    public static Trade Trade(
        string instrument = "BTC-USDT-SWAP",
        InstrumentType instrumentType = InstrumentType.Perpetual,
        int? leverage = 10,
        TradeDirection direction = TradeDirection.Long,
        decimal quantity = 0.1m,
        decimal entryPrice = 60_000m,
        decimal exitPrice = 61_000m,
        decimal? stopLoss = 59_000m,
        decimal netPnl = 100m,
        decimal fee = 1m,
        DateTime? closedAt = null,
        string? note = null,
        Strategy? strategy = null)
    {
        var closed = closedAt ?? DefaultClosedAt;

        return new Trade
        {
            Instrument = instrument,
            InstrumentType = instrumentType,
            Leverage = leverage,
            Direction = direction,
            Quantity = quantity,
            EntryPrice = entryPrice,
            ExitPrice = exitPrice,
            StopLoss = stopLoss,
            NetPnl = netPnl,
            Fee = fee,
            OpenedAt = closed.AddHours(-1),
            ClosedAt = closed,
            Note = note,
            Strategy = strategy,
        };
    }
}
