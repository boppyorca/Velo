using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VeloApiDotnet.Data;
using VeloApiDotnet.DTOs;
using VeloApiDotnet.Models;

namespace VeloApiDotnet.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class HoldingsController : ControllerBase
{
    private readonly VeloDbContext _context;
    private readonly ILogger<HoldingsController> _logger;

    public HoldingsController(VeloDbContext context, ILogger<HoldingsController> logger)
    {
        _context = context;
        _logger = logger;
    }

    private Guid GetUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.Parse(userIdClaim ?? throw new UnauthorizedAccessException());
    }

    [HttpGet("{portfolioId}")]
    public async Task<ActionResult<List<HoldingDto>>> GetHoldings(Guid portfolioId)
    {
        var userId = GetUserId();

        // Verify portfolio belongs to user
        var portfolio = await _context.Portfolios
            .FirstOrDefaultAsync(p => p.Id == portfolioId && p.UserId == userId);

        if (portfolio == null)
        {
            return NotFound();
        }

        var holdings = await _context.Holdings
            .Where(h => h.PortfolioId == portfolioId)
            .OrderBy(h => h.Ticker)
            .ToListAsync();

        return Ok(holdings.Select(h => new HoldingDto
        {
            Id = h.Id,
            PortfolioId = h.PortfolioId,
            Ticker = h.Ticker,
            Name = h.Name,
            Quantity = h.Quantity,
            AvgPrice = h.AvgPrice,
            Type = h.Type,
            CreatedAt = h.CreatedAt,
            UpdatedAt = h.UpdatedAt
        }));
    }

    [HttpPost("{portfolioId}")]
    public async Task<ActionResult<HoldingDto>> CreateHolding(Guid portfolioId, [FromBody] CreateHoldingRequest request)
    {
        var userId = GetUserId();

        // Verify portfolio belongs to user
        var portfolio = await _context.Portfolios
            .FirstOrDefaultAsync(p => p.Id == portfolioId && p.UserId == userId);

        if (portfolio == null)
        {
            return NotFound();
        }

        var holding = new Holding
        {
            PortfolioId = portfolioId,
            Ticker = request.Ticker.ToUpper(),
            Name = request.Name,
            Quantity = request.Quantity,
            AvgPrice = request.AvgPrice,
            Type = request.Type
        };

        _context.Holdings.Add(holding);
        await _context.SaveChangesAsync();

        // Update portfolio timestamp
        portfolio.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        _logger.LogInformation("Holding created: {Ticker} in portfolio {PortfolioId}", holding.Ticker, portfolioId);

        return CreatedAtAction(nameof(GetHoldings), new { portfolioId }, new HoldingDto
        {
            Id = holding.Id,
            PortfolioId = holding.PortfolioId,
            Ticker = holding.Ticker,
            Name = holding.Name,
            Quantity = holding.Quantity,
            AvgPrice = holding.AvgPrice,
            Type = holding.Type,
            CreatedAt = holding.CreatedAt,
            UpdatedAt = holding.UpdatedAt
        });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<HoldingDto>> UpdateHolding(Guid id, [FromBody] UpdateHoldingRequest request)
    {
        var userId = GetUserId();

        var holding = await _context.Holdings
            .Include(h => h.Portfolio)
            .FirstOrDefaultAsync(h => h.Id == id && h.Portfolio.UserId == userId);

        if (holding == null)
        {
            return NotFound();
        }

        if (request.Quantity.HasValue)
        {
            holding.Quantity = request.Quantity.Value;
        }

        if (request.AvgPrice.HasValue)
        {
            holding.AvgPrice = request.AvgPrice.Value;
        }

        holding.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(new HoldingDto
        {
            Id = holding.Id,
            PortfolioId = holding.PortfolioId,
            Ticker = holding.Ticker,
            Name = holding.Name,
            Quantity = holding.Quantity,
            AvgPrice = holding.AvgPrice,
            Type = holding.Type,
            CreatedAt = holding.CreatedAt,
            UpdatedAt = holding.UpdatedAt
        });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteHolding(Guid id)
    {
        var userId = GetUserId();

        var holding = await _context.Holdings
            .Include(h => h.Portfolio)
            .FirstOrDefaultAsync(h => h.Id == id && h.Portfolio.UserId == userId);

        if (holding == null)
        {
            return NotFound();
        }

        _context.Holdings.Remove(holding);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Holding deleted: {Id}", id);

        return NoContent();
    }
}
