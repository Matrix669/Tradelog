namespace Tradelog.Api.Tests.Infrastructure;

[Collection<ApiCollection>]
public abstract class ApiTestBase(TradelogApiFactory factory) : IAsyncLifetime
{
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
}
