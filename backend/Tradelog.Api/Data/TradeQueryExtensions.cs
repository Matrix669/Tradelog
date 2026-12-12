using Microsoft.EntityFrameworkCore;
using Tradelog.Api.Dtos;
using Tradelog.Api.Models;

namespace Tradelog.Api.Data;

public static class TradeQueryExtensions
{
    public static IQueryable<Trade> ApplyFilters(this IQueryable<Trade> query, TradeFilter filter)
    {
        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var pattern = $"%{filter.Search.Trim()}%";
            query = query.Where(t => EF.Functions.ILike(t.Instrument, pattern));
        }

        if (filter.StrategyId is not null)
        {
            query = query.Where(t => t.StrategyId == filter.StrategyId);
        }

        if (filter.Direction is not null)
        {
            query = query.Where(t => t.Direction == filter.Direction);
        }

        if (filter.WithoutNote is true)
        {
            query = query.Where(t => string.IsNullOrWhiteSpace(t.Note));
        }
        else if (filter.WithoutNote is false)
        {
            query = query.Where(t => !string.IsNullOrWhiteSpace(t.Note));
        }

        if (filter.From is not null)
        {
            var from = filter.From.Value.UtcDateTime;
            query = query.Where(t => t.ClosedAt >= from);
        }

        if (filter.To is not null)
        {
            var to = filter.To.Value.UtcDateTime;
            query = query.Where(t => t.ClosedAt < to);
        }

        return query;
    }

    public static IQueryable<Trade> ApplySorting(
        this IQueryable<Trade> query, TradeSortField sortBy, SortDirection direction)
    {
        var sorted = (sortBy, direction) switch
        {
            (TradeSortField.ClosedAt, SortDirection.Asc) => query.OrderBy(t => t.ClosedAt),
            (TradeSortField.ClosedAt, SortDirection.Desc) => query.OrderByDescending(t => t.ClosedAt),

            (TradeSortField.Instrument, SortDirection.Asc) => query.OrderBy(t => t.Instrument),
            (TradeSortField.Instrument, SortDirection.Desc) => query.OrderByDescending(t => t.Instrument),

            (TradeSortField.NetPnl, SortDirection.Asc) => query.OrderBy(t => t.NetPnl),
            (TradeSortField.NetPnl, SortDirection.Desc) => query.OrderByDescending(t => t.NetPnl),

            (TradeSortField.RMultiple, SortDirection.Asc) => query
                .OrderBy(t => t.StopLoss == null || t.StopLoss == t.EntryPrice)
                .ThenBy(t =>
                    t.StopLoss != null && t.StopLoss != t.EntryPrice
                        ? t.NetPnl / ((Math.Abs(t.EntryPrice - t.StopLoss.Value)) * t.Quantity)
                        : (decimal?)null),
            (TradeSortField.RMultiple, SortDirection.Desc) => query
                .OrderBy(t => t.StopLoss == null || t.StopLoss == t.EntryPrice)
                .ThenByDescending(t =>
                    t.StopLoss != null && t.StopLoss != t.EntryPrice
                        ? t.NetPnl / ((Math.Abs(t.EntryPrice - t.StopLoss.Value)) * t.Quantity)
                        : (decimal?)null),

            _ => throw new ArgumentOutOfRangeException(nameof(sortBy))
        };
        return sorted.ThenBy(t => t.Id);
    }
}