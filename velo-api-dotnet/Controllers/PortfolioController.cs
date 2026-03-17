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
public class PortfolioController : ControllerBase
{
    private readonly VeloDbContext _context;
    private readonly ILogger<PortfolioController> _logger;

    public PortfolioController(VeloDbContext context, ILogger<PortfolioController> logger)
    {
        _context = context;
        _logger = logger;
    }

    private Guid GetUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.Parse(userIdClaim ?? throw new UnauthorizedAccessException());
    }

    [HttpGet]
    public async Task<ActionResult<List<PortfolioDto>>> GetPortfolios()
    {
        var userId = GetUserId();

        var portfolios = await _context.Portfolios
            .Where(p => p.UserId == userId)
            .Include(p => p.Holdings)
            .OrderByDescending(p => p.UpdatedAt)
            .ToListAsync();

        var portfolioDtos = portfolios.Select(p => new PortfolioDto
        {
            Id = p.Id,
            UserId = p.UserId,
            Name = p.Name,
            Description = p.Description,
            CreatedAt = p.CreatedAt,
            UpdatedAt = p.UpdatedAt,
            Holdings = p.Holdings.Select(h => new HoldingDto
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
            }).ToList()
        }).ToList();

        return Ok(portfolioDtos);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<PortfolioDto>> GetPortfolio(Guid id)
    {
        var userId = GetUserId();

        var portfolio = await _context.Portfolios
            .Where(p => p.Id == id && p.UserId == userId)
            .Include(p => p.Holdings)
            .FirstOrDefaultAsync();

        if (portfolio == null)
        {
            return NotFound();
        }

        return Ok(new PortfolioDto
        {
            Id = portfolio.Id,
            UserId = portfolio.UserId,
            Name = portfolio.Name,
            Description = portfolio.Description,
            CreatedAt = portfolio.CreatedAt,
            UpdatedAt = portfolio.UpdatedAt,
            Holdings = portfolio.Holdings.Select(h => new HoldingDto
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
            }).ToList()
        });
    }

    [HttpPost]
    public async Task<ActionResult<PortfolioDto>> CreatePortfolio([FromBody] CreatePortfolioRequest request)
    {
        var userId = GetUserId();

        var portfolio = new Portfolio
        {
            UserId = userId,
            Name = request.Name,
            Description = request.Description
        };

        _context.Portfolios.Add(portfolio);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Portfolio created: {Name} for user {UserId}", portfolio.Name, userId);

        return CreatedAtAction(nameof(GetPortfolio), new { id = portfolio.Id }, new PortfolioDto
        {
            Id = portfolio.Id,
            UserId = portfolio.UserId,
            Name = portfolio.Name,
            Description = portfolio.Description,
            CreatedAt = portfolio.CreatedAt,
            UpdatedAt = portfolio.UpdatedAt
        });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<PortfolioDto>> UpdatePortfolio(Guid id, [FromBody] UpdatePortfolioRequest request)
    {
        var userId = GetUserId();

        var portfolio = await _context.Portfolios
            .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

        if (portfolio == null)
        {
            return NotFound();
        }

        if (!string.IsNullOrEmpty(request.Name))
        {
            portfolio.Name = request.Name;
        }

        if (request.Description != null)
        {
            portfolio.Description = request.Description;
        }

        portfolio.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(new PortfolioDto
        {
            Id = portfolio.Id,
            UserId = portfolio.UserId,
            Name = portfolio.Name,
            Description = portfolio.Description,
            CreatedAt = portfolio.CreatedAt,
            UpdatedAt = portfolio.UpdatedAt
        });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeletePortfolio(Guid id)
    {
        var userId = GetUserId();

        var portfolio = await _context.Portfolios
            .FirstOrDefaultAsync(p => p.Id == id && p.UserId == userId);

        if (portfolio == null)
        {
            return NotFound();
        }

        _context.Portfolios.Remove(portfolio);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Portfolio deleted: {Id}", id);

        return NoContent();
    }
}
