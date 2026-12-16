using System.Net;
using System.Net.Http.Json;
using Tradelog.Api.Dtos;
using Tradelog.Api.Tests.Infrastructure;

namespace Tradelog.Api.Tests.Strategies;

public class GetStrategiesTests(TradelogApiFactory factory) : ApiTestBase(factory)
{
    [Fact]
    public async Task Returns_empty_list_when_there_are_no_strategies()
    {
        var response = await Client.GetAsync("/api/strategies", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var strategies = await response.Content.ReadFromJsonAsync<List<StrategyDto>>(CancellationToken);
        Assert.NotNull(strategies);
        Assert.Empty(strategies);
    }

    [Fact]
    public async Task Returns_strategies_sorted_by_name()
    {
        await InsertAsync(
            TestData.Strategy("Scalping"),
            TestData.Strategy("Breakout"),
            TestData.Strategy("Mean reversion"));

        var strategies = await Client.GetFromJsonAsync<List<StrategyDto>>("/api/strategies", CancellationToken);

        Assert.NotNull(strategies);
        Assert.Equal(["Breakout", "Mean reversion", "Scalping"], strategies.Select(s => s.Name));
    }
}
