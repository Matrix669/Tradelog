using System.ComponentModel.DataAnnotations;
using Tradelog.Api.Models;

namespace Tradelog.Api.Dtos;

public record TradeFilter
{
    [StringLength(50)]
    public string? Search { get; init; }
    
    public TradeDirection? Direction { get; init; }
    
    public bool? WithoutNote { get; init; }
    
    public int? StrategyId { get; init; }
    
    public DateTimeOffset? From { get; init; }
    
    public DateTimeOffset? To { get; init; }
}