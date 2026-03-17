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
public class AlertsController : ControllerBase
{
    private readonly VeloDbContext _context;
    private readonly ILogger<AlertsController> _logger;

    public AlertsController(VeloDbContext context, ILogger<AlertsController> logger)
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
    public async Task<ActionResult<List<AlertDto>>> GetAlerts()
    {
        var userId = GetUserId();

        var alerts = await _context.Alerts
            .Where(a => a.UserId == userId)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();

        return Ok(alerts.Select(a => new AlertDto
        {
            Id = a.Id,
            UserId = a.UserId,
            Ticker = a.Ticker,
            Condition = a.Condition,
            TargetPrice = a.TargetPrice,
            Enabled = a.Enabled,
            Triggered = a.Triggered,
            TriggeredAt = a.TriggeredAt,
            CreatedAt = a.CreatedAt,
            UpdatedAt = a.UpdatedAt
        }));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<AlertDto>> GetAlert(Guid id)
    {
        var userId = GetUserId();

        var alert = await _context.Alerts
            .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

        if (alert == null)
        {
            return NotFound();
        }

        return Ok(new AlertDto
        {
            Id = alert.Id,
            UserId = alert.UserId,
            Ticker = alert.Ticker,
            Condition = alert.Condition,
            TargetPrice = alert.TargetPrice,
            Enabled = alert.Enabled,
            Triggered = alert.Triggered,
            TriggeredAt = alert.TriggeredAt,
            CreatedAt = alert.CreatedAt,
            UpdatedAt = alert.UpdatedAt
        });
    }

    [HttpPost]
    public async Task<ActionResult<AlertDto>> CreateAlert([FromBody] CreateAlertRequest request)
    {
        var userId = GetUserId();

        var alert = new Alert
        {
            UserId = userId,
            Ticker = request.Ticker.ToUpper(),
            Condition = request.Condition,
            TargetPrice = request.TargetPrice,
            Enabled = true
        };

        _context.Alerts.Add(alert);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Alert created: {Ticker} {Condition} {Price}", 
            alert.Ticker, alert.Condition, alert.TargetPrice);

        return CreatedAtAction(nameof(GetAlert), new { id = alert.Id }, new AlertDto
        {
            Id = alert.Id,
            UserId = alert.UserId,
            Ticker = alert.Ticker,
            Condition = alert.Condition,
            TargetPrice = alert.TargetPrice,
            Enabled = alert.Enabled,
            Triggered = alert.Triggered,
            TriggeredAt = alert.TriggeredAt,
            CreatedAt = alert.CreatedAt,
            UpdatedAt = alert.UpdatedAt
        });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<AlertDto>> UpdateAlert(Guid id, [FromBody] UpdateAlertRequest request)
    {
        var userId = GetUserId();

        var alert = await _context.Alerts
            .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

        if (alert == null)
        {
            return NotFound();
        }

        if (!string.IsNullOrEmpty(request.Condition))
        {
            alert.Condition = request.Condition;
        }

        if (request.TargetPrice.HasValue)
        {
            alert.TargetPrice = request.TargetPrice.Value;
        }

        if (request.Enabled.HasValue)
        {
            alert.Enabled = request.Enabled.Value;
        }

        alert.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(new AlertDto
        {
            Id = alert.Id,
            UserId = alert.UserId,
            Ticker = alert.Ticker,
            Condition = alert.Condition,
            TargetPrice = alert.TargetPrice,
            Enabled = alert.Enabled,
            Triggered = alert.Triggered,
            TriggeredAt = alert.TriggeredAt,
            CreatedAt = alert.CreatedAt,
            UpdatedAt = alert.UpdatedAt
        });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteAlert(Guid id)
    {
        var userId = GetUserId();

        var alert = await _context.Alerts
            .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

        if (alert == null)
        {
            return NotFound();
        }

        _context.Alerts.Remove(alert);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Alert deleted: {Id}", id);

        return NoContent();
    }
}
