namespace VeloApiDotnet.DTOs;

public class PortfolioDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public List<HoldingDto>? Holdings { get; set; }
}

public class CreatePortfolioRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class UpdatePortfolioRequest
{
    public string? Name { get; set; }
    public string? Description { get; set; }
}

public class HoldingDto
{
    public Guid Id { get; set; }
    public Guid PortfolioId { get; set; }
    public string Ticker { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public decimal AvgPrice { get; set; }
    public string Type { get; set; } = "stock";
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class CreateHoldingRequest
{
    public string Ticker { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public decimal AvgPrice { get; set; }
    public string Type { get; set; } = "stock";
}

public class UpdateHoldingRequest
{
    public decimal? Quantity { get; set; }
    public decimal? AvgPrice { get; set; }
}
