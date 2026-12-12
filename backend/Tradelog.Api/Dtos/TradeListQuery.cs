using System.ComponentModel.DataAnnotations;

namespace Tradelog.Api.Dtos;

public record TradeListQuery : TradeFilter
{
    [Range(1, int.MaxValue)] 
    public int Page { get; init; } = 1;
    
    [Range(1, 100)]
    public int PageSize { get; init; } = 20;
    
    [EnumDataType(typeof(TradeSortField))]
    public TradeSortField SortBy { get; init; } = TradeSortField.ClosedAt;

    [EnumDataType(typeof(SortDirection))]
    public SortDirection SortDirection { get; init; } = SortDirection.Desc;
}