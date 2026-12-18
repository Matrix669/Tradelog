using Tradelog.Api.Tests.Infrastructure;

namespace Tradelog.Api.Tests.Trades;

public class GetTradesPaginationTests(TradelogApiFactory factory) : ApiTestBase(factory)
{
    private static readonly DateTime Day = new(2026, 12, 1, 0, 0, 0, DateTimeKind.Utc);
    
    private Task InsertTradesAsync(int count) => InsertAsync(
        Enumerable.Range(1, count)
            .Select(i => TestData.Trade(instrument: $"T{i:00}", closedAt: Day.AddHours(i)))
            .Cast<object>()
            .ToArray());

    [Theory]
    [InlineData(1, new[] { "T05", "T04" })]
    [InlineData(2, new[] { "T03", "T02" })]
    [InlineData(3, new[] { "T01" })]
    public async Task Returns_the_requested_page(int pageNumber, string[] expected)
    {
        await InsertTradesAsync(5);

        var page = await GetTradesAsync($"?page={pageNumber}&pageSize=2");

        Assert.Equal(expected, page.Items.Select(t => t.Instrument));
        Assert.Equal(5, page.TotalCount);
        Assert.Equal(pageNumber, page.Page);
        Assert.Equal(2, page.PageSize);
    }

    [Fact]
    public async Task Pages_together_contain_every_trade_exactly_once()
    {
        await InsertTradesAsync(5);

        var ids = new List<int>();
        for (var pageNumber = 1; pageNumber <= 3; pageNumber++)
        {
            var page = await GetTradesAsync($"?page={pageNumber}&pageSize=2");
            ids.AddRange(page.Items.Select(t => t.Id));
        }

        Assert.Equal(5, ids.Count);
        Assert.Equal(5, ids.Distinct().Count());
    }

    [Fact]
    public async Task Returns_no_items_but_the_full_count_for_a_page_past_the_end()
    {
        await InsertTradesAsync(5);

        var page = await GetTradesAsync("?page=4&pageSize=2");

        Assert.Empty(page.Items);
        Assert.Equal(5, page.TotalCount);
    }

    [Fact]
    public async Task Uses_20_trades_per_page_by_default()
    {
        await InsertTradesAsync(21);

        var page = await GetTradesAsync();

        Assert.Equal(20, page.Items.Count);
        Assert.Equal(21, page.TotalCount);
        Assert.Equal(1, page.Page);
        Assert.Equal(20, page.PageSize);
    }
}
