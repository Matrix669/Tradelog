using Tradelog.Api.Tests.Infrastructure;

namespace Tradelog.Api.Tests.Trades;

public class GetTradesSortingTests(TradelogApiFactory factory) : ApiTestBase(factory)
{
    private static readonly DateTime Day = new(2026, 12, 1, 0, 0, 0, DateTimeKind.Utc);
    
    private Task InsertThreeTradesAsync() => InsertAsync(
        TestData.Trade(instrument: "BTC-USDT-SWAP", closedAt: Day.AddHours(10), netPnl: 50m),
        TestData.Trade(instrument: "ETH-USDT-SWAP", closedAt: Day.AddHours(12), netPnl: -20m),
        TestData.Trade(instrument: "SOL-USDT-SWAP", closedAt: Day.AddHours(11), netPnl: 300m));

    [Fact]
    public async Task Sorts_by_close_date_newest_first_by_default()
    {
        await InsertThreeTradesAsync();

        var page = await GetTradesAsync();

        Assert.Equal(
            ["ETH-USDT-SWAP", "SOL-USDT-SWAP", "BTC-USDT-SWAP"],
            page.Items.Select(t => t.Instrument));
    }

    [Theory]
    [InlineData("closedAt", "asc", new[] { "BTC-USDT-SWAP", "SOL-USDT-SWAP", "ETH-USDT-SWAP" })]
    [InlineData("closedAt", "desc", new[] { "ETH-USDT-SWAP", "SOL-USDT-SWAP", "BTC-USDT-SWAP" })]
    [InlineData("netPnl", "asc", new[] { "ETH-USDT-SWAP", "BTC-USDT-SWAP", "SOL-USDT-SWAP" })]
    [InlineData("netPnl", "desc", new[] { "SOL-USDT-SWAP", "BTC-USDT-SWAP", "ETH-USDT-SWAP" })]
    [InlineData("instrument", "asc", new[] { "BTC-USDT-SWAP", "ETH-USDT-SWAP", "SOL-USDT-SWAP" })]
    [InlineData("instrument", "desc", new[] { "SOL-USDT-SWAP", "ETH-USDT-SWAP", "BTC-USDT-SWAP" })]
    public async Task Sorts_by_the_given_field_and_direction(
        string sortBy, string sortDirection, string[] expected)
    {
        await InsertThreeTradesAsync();

        var page = await GetTradesAsync($"?sortBy={sortBy}&sortDirection={sortDirection}");

        Assert.Equal(expected, page.Items.Select(t => t.Instrument));
    }

    [Theory]
    [InlineData("asc", new[] { "ETH-USDT-SWAP", "BTC-USDT-SWAP" })]
    [InlineData("desc", new[] { "BTC-USDT-SWAP", "ETH-USDT-SWAP" })]
    public async Task Puts_trades_without_r_multiple_last_in_both_directions(
        string sortDirection, string[] expectedWithR)
    {
        await InsertAsync(
            TestData.Trade(instrument: "SOL-USDT-SWAP", stopLoss: null),
            TestData.Trade(instrument: "BTC-USDT-SWAP", stopLoss: 59_000m, netPnl: 200m),   // R = 2
            TestData.Trade(instrument: "XRP-USDT-SWAP", entryPrice: 60_000m, stopLoss: 60_000m),
            TestData.Trade(instrument: "ETH-USDT-SWAP", stopLoss: 59_000m, netPnl: -100m)); // R = -1

        var page = await GetTradesAsync($"?sortBy=rMultiple&sortDirection={sortDirection}");

        Assert.Equal(expectedWithR, page.Items.Take(2).Select(t => t.Instrument));
        Assert.All(page.Items.Skip(2), t => Assert.Null(t.RMultiple));
        Assert.Equal(4, page.Items.Count);
    }

    [Theory]
    [InlineData("asc")]
    [InlineData("desc")]
    public async Task Breaks_ties_by_id_so_pages_do_not_overlap(string sortDirection)
    {
        await InsertAsync(
            TestData.Trade(instrument: "BTC-USDT-SWAP"),
            TestData.Trade(instrument: "ETH-USDT-SWAP"),
            TestData.Trade(instrument: "SOL-USDT-SWAP"));

        var page = await GetTradesAsync($"?sortBy=closedAt&sortDirection={sortDirection}");

        var ids = page.Items.Select(t => t.Id).ToList();
        Assert.Equal(ids.Order(), ids);
    }
}
