using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Tradelog.Api.Data;
using Tradelog.Api.Dtos;

namespace Tradelog.Api.Controllers;

public class StrategiesController(AppDbContext db) : ApiControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<StrategyDto>>> GetAll(
        CancellationToken cancellationToken
    )
    {
        var strategies = await db.Strategies
            .OrderBy(s => s.Name)
            .Select(s => new StrategyDto(
                Id: s.Id,
                Name: s.Name
            ))
            .ToListAsync(cancellationToken);
        return Ok(strategies);
    }
}