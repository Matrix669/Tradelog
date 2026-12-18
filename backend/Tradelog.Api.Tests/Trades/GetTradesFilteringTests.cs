using Tradelog.Api.Models;
using Tradelog.Api.Tests.Infrastructure;

namespace Tradelog.Api.Tests.Trades;

public class GetTradesFilteringTests(TradelogApiFactory factory) : ApiTestBase(factory)
{
    private static readonly DateTime Boundary = new(2026, 12, 1, 12, 0, 0, DateTimeKind.Utc);

    [Fact]
    public async Task Filters_by_direction()
    {
        await InsertAsync(
            TestData.Trade(instrument: "BTC-USDT-SWAP", direction: TradeDirection.Long),
            TestData.Trade(instrument: "ETH-USDT-SWAP", direction: TradeDirection.Short));

        var page = await GetTradesAsync("?direction=Short");

        var trade = Assert.Single(page.Items);
        Assert.Equal("ETH-USDT-SWAP", trade.Instrument);
    }

    [Fact]
    public async Task Search_matches_part_of_the_instrument_ignoring_letter_case()
    {
        await InsertAsync(
            TestData.Trade(instrument: "BTC-USDT-SWAP"),
            TestData.Trade(instrument: "ETH-USDT-SWAP"));

        var page = await GetTradesAsync("?search=eth");

        var trade = Assert.Single(page.Items);
        Assert.Equal("ETH-USDT-SWAP", trade.Instrument);
    }

    [Fact]
    public async Task Search_ignores_spaces_around_the_text()
    {
        await InsertAsync(
            TestData.Trade(instrument: "BTC-USDT-SWAP"),
            TestData.Trade(instrument: "ETH-USDT-SWAP"));

        var page = await GetTradesAsync("?search=%20%20eth%20");

        var trade = Assert.Single(page.Items);
        Assert.Equal("ETH-USDT-SWAP", trade.Instrument);
    }

    [Fact]
    public async Task Filters_by_strategy()
    {
        var breakout = TestData.Strategy("Breakout");
        var scalping = TestData.Strategy("Scalping");
        await InsertAsync(
            TestData.Trade(instrument: "BTC-USDT-SWAP", strategy: breakout),
            TestData.Trade(instrument: "ETH-USDT-SWAP", strategy: scalping),
            TestData.Trade(instrument: "SOL-USDT-SWAP", strategy: null));
        
        var page = await GetTradesAsync($"?strategyId={breakout.Id}");

        var trade = Assert.Single(page.Items);
        Assert.Equal("BTC-USDT-SWAP", trade.Instrument);
    }

    [Fact]
    public async Task Without_note_treats_empty_and_whitespace_notes_as_missing()
    {
        await InsertAsync(
            TestData.Trade(instrument: "BTC-USDT-SWAP", note: null),
            TestData.Trade(instrument: "ETH-USDT-SWAP", note: ""),
            TestData.Trade(instrument: "SOL-USDT-SWAP", note: "   "),
            TestData.Trade(instrument: "XRP-USDT-SWAP", note: "Wejście po retescie"));

        var page = await GetTradesAsync("?withoutNote=true");

        Assert.Equal(3, page.TotalCount);
        Assert.Equal(
            ["BTC-USDT-SWAP", "ETH-USDT-SWAP", "SOL-USDT-SWAP"],
            page.Items.Select(t => t.Instrument).Order());
    }

    [Fact]
    public async Task With_note_returns_only_trades_with_real_text()
    {
        await InsertAsync(
            TestData.Trade(instrument: "BTC-USDT-SWAP", note: null),
            TestData.Trade(instrument: "SOL-USDT-SWAP", note: "   "),
            TestData.Trade(instrument: "XRP-USDT-SWAP", note: "Wejście po retescie"));

        var page = await GetTradesAsync("?withoutNote=false");

        var trade = Assert.Single(page.Items);
        Assert.Equal("XRP-USDT-SWAP", trade.Instrument);
    }

    [Fact]
    public async Task From_includes_a_trade_closed_exactly_at_the_boundary()
    {
        await InsertAsync(
            TestData.Trade(instrument: "BTC-USDT-SWAP", closedAt: Boundary),
            TestData.Trade(instrument: "ETH-USDT-SWAP", closedAt: Boundary.AddSeconds(-1)));

        var page = await GetTradesAsync("?from=2026-12-01T12:00:00Z");

        var trade = Assert.Single(page.Items);
        Assert.Equal("BTC-USDT-SWAP", trade.Instrument);
    }

    [Fact]
    public async Task To_excludes_a_trade_closed_exactly_at_the_boundary()
    {
        await InsertAsync(
            TestData.Trade(instrument: "BTC-USDT-SWAP", closedAt: Boundary),
            TestData.Trade(instrument: "ETH-USDT-SWAP", closedAt: Boundary.AddSeconds(-1)));

        var page = await GetTradesAsync("?to=2026-12-01T12:00:00Z");

        var trade = Assert.Single(page.Items);
        Assert.Equal("ETH-USDT-SWAP", trade.Instrument);
    }

    [Fact]
    public async Task Reads_dates_with_a_time_zone_offset_as_the_same_moment_in_utc()
    {
        await InsertAsync(
            TestData.Trade(instrument: "BTC-USDT-SWAP", closedAt: Boundary),
            TestData.Trade(instrument: "ETH-USDT-SWAP", closedAt: Boundary.AddSeconds(-1)));
        
        var page = await GetTradesAsync("?from=2026-12-01T13:00:00%2B01:00");

        var trade = Assert.Single(page.Items);
        Assert.Equal("BTC-USDT-SWAP", trade.Instrument);
    }

    [Fact]
    public async Task Combines_filters_so_a_trade_must_match_all_of_them()
    {
        await InsertAsync(
            TestData.Trade(instrument: "BTC-USDT-SWAP", direction: TradeDirection.Long),
            TestData.Trade(instrument: "BTC-USDC-SWAP", direction: TradeDirection.Short),
            TestData.Trade(instrument: "ETH-USDT-SWAP", direction: TradeDirection.Long));

        var page = await GetTradesAsync("?direction=Long&search=btc");

        var trade = Assert.Single(page.Items);
        Assert.Equal("BTC-USDT-SWAP", trade.Instrument);
    }

    [Fact]
    public async Task Counts_only_trades_that_match_the_filters()
    {
        await InsertAsync(
            TestData.Trade(direction: TradeDirection.Long),
            TestData.Trade(direction: TradeDirection.Long),
            TestData.Trade(direction: TradeDirection.Short));

        var page = await GetTradesAsync("?direction=Long");

        Assert.Equal(2, page.TotalCount);
    }
}
