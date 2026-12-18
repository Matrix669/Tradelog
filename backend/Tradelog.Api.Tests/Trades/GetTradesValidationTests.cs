using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc;
using Tradelog.Api.Tests.Infrastructure;

namespace Tradelog.Api.Tests.Trades;

public class GetTradesValidationTests(TradelogApiFactory factory) : ApiTestBase(factory)
{
    // [ApiController] returns 400 with ProblemDetails before the action runs.
    // The errors dictionary is keyed by the C# property name.
    [Theory]
    [InlineData("?pageSize=0", "PageSize")]
    [InlineData("?pageSize=101", "PageSize")]
    [InlineData("?page=0", "Page")]
    [InlineData("?page=abc", "Page")]
    [InlineData("?sortBy=fee", "SortBy")]
    [InlineData("?sortBy=999", "SortBy")]
    [InlineData("?sortDirection=up", "SortDirection")]
    [InlineData("?direction=Sideways", "Direction")]
    [InlineData("?direction=99", "Direction")]
    [InlineData("?withoutNote=maybe", "WithoutNote")]
    [InlineData("?strategyId=abc", "StrategyId")]
    [InlineData("?from=nonsense", "From")]
    public async Task Rejects_an_invalid_query_with_400_naming_the_field(string query, string field)
    {
        var response = await Client.GetAsync($"/api/trades{query}", CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        var problem = await response.Content.ReadFromJsonAsync<ValidationProblemDetails>(CancellationToken);
        Assert.NotNull(problem);
        Assert.Contains(field, problem.Errors.Keys);
    }

    [Theory]
    [InlineData("?pageSize=1")]
    [InlineData("?pageSize=100")]
    [InlineData("?page=1")]
    public async Task Accepts_values_at_the_edges_of_the_allowed_range(string query)
    {
        var response = await Client.GetAsync($"/api/trades{query}", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Accepts_search_of_50_characters_and_rejects_51()
    {
        var accepted = await Client.GetAsync($"/api/trades?search={new string('a', 50)}", CancellationToken);
        var rejected = await Client.GetAsync($"/api/trades?search={new string('a', 51)}", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, accepted.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, rejected.StatusCode);
    }
}
