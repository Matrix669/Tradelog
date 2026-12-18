using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;
using Tradelog.Api.Models;
using Tradelog.Api.Tests.Infrastructure;

namespace Tradelog.Api.Tests.Trades;

public class GetTradesResponseTests(TradelogApiFactory factory) : ApiTestBase(factory)
{
    [Fact]
    public async Task Returns_the_json_shape_the_frontend_expects()
    {
        await InsertAsync(TestData.Trade(
            instrument: "ETH-USDT-SWAP",
            note: "Wejście po retescie",
            strategy: TestData.Strategy("Breakout")));

        var response = await Client.GetAsync("/api/trades", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var json = await response.Content.ReadFromJsonAsync<JsonObject>(CancellationToken);
        Assert.NotNull(json);
        Assert.Equal(1, json["totalCount"]!.GetValue<int>());
        Assert.Equal(1, json["page"]!.GetValue<int>());
        Assert.Equal(20, json["pageSize"]!.GetValue<int>());

        var trade = json["items"]!.AsArray().Single()!;
        Assert.Equal("ETH-USDT-SWAP", trade["instrument"]!.GetValue<string>());
        Assert.Equal("Perpetual", trade["instrumentType"]!.GetValue<string>());
        Assert.Equal("Long", trade["direction"]!.GetValue<string>());
        Assert.Equal(10, trade["leverage"]!.GetValue<int>());
        Assert.Equal("Breakout", trade["strategyName"]!.GetValue<string>());
        Assert.Equal("Wejście po retescie", trade["note"]!.GetValue<string>());
        Assert.Equal("2026-12-01T12:00:00Z", trade["closedAt"]!.GetValue<string>());
        Assert.Equal("2026-12-01T11:00:00Z", trade["openedAt"]!.GetValue<string>());
    }

    [Fact]
    public async Task Returns_null_strategy_name_for_a_trade_without_strategy()
    {
        await InsertAsync(TestData.Trade(strategy: null));

        var page = await GetTradesAsync();

        Assert.Null(Assert.Single(page.Items).StrategyName);
    }

    [Fact]
    public async Task Returns_null_r_multiple_without_stop_loss()
    {
        await InsertAsync(TestData.Trade(stopLoss: null));

        var page = await GetTradesAsync();

        var trade = Assert.Single(page.Items);
        Assert.Null(trade.RMultiple);
    }

    [Fact]
    public async Task Returns_null_r_multiple_when_stop_loss_equals_entry_price()
    {
        await InsertAsync(TestData.Trade(entryPrice: 60_000m, stopLoss: 60_000m));

        var page = await GetTradesAsync();

        var trade = Assert.Single(page.Items);
        Assert.Null(trade.RMultiple);
    }

    [Theory]
    [InlineData(TradeDirection.Long, 59_000, 100, 1.0)] // risk 1000 * 0.1 = 100
    [InlineData(TradeDirection.Long, 59_000, -50, -0.5)] // a loss gives negative R
    [InlineData(TradeDirection.Short, 61_000, 150, 1.5)] // stop loss above entry: risk is still positive
    [InlineData(TradeDirection.Long, 57_000, 100, 0.33)] // 100 / 300 = 0.333...
    public async Task Calculates_r_multiple_from_the_risk_to_stop_loss(
        TradeDirection direction, double stopLoss, double netPnl, double expected)
    {
        await InsertAsync(TestData.Trade(
            direction: direction,
            entryPrice: 60_000m,
            quantity: 0.1m,
            stopLoss: (decimal)stopLoss,
            netPnl: (decimal)netPnl));

        var page = await GetTradesAsync();

        var trade = Assert.Single(page.Items);
        Assert.Equal((decimal)expected, trade.RMultiple);
    }
}