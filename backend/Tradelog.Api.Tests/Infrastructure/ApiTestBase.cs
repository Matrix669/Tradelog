using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Tradelog.Api.Dtos;

namespace Tradelog.Api.Tests.Infrastructure;

[Collection<ApiCollection>]
public abstract class ApiTestBase(TradelogApiFactory factory) : IAsyncLifetime
{
    // Web defaults (camelCase, case-insensitive) + enums as text, like the API.
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() },
    };

    protected HttpClient Client { get; } = factory.CreateClient();

    protected static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    public async ValueTask InitializeAsync() => await factory.ResetDatabaseAsync();

    public ValueTask DisposeAsync()
    {
        Client.Dispose();
        GC.SuppressFinalize(this);
        return ValueTask.CompletedTask;
    }

    protected Task InsertAsync(params object[] entities) => factory.InsertAsync(entities);

    // GET /api/trades with an optional query string ("?direction=Long&page=2"), read as DTOs.
    // Throws on a non-success status; tests that check the status use Client directly.
    protected async Task<PagedResult<TradeDto>> GetTradesAsync(string query = "")
    {
        var page = await Client.GetFromJsonAsync<PagedResult<TradeDto>>(
            $"/api/trades{query}", JsonOptions, CancellationToken);
        Assert.NotNull(page);
        return page;
    }
}
