namespace VeloApiDotnet.DTOs;

public class AlertDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Ticker { get; set; } = string.Empty;
    public string Condition { get; set; } = string.Empty;
    public decimal TargetPrice { get; set; }
    public bool Enabled { get; set; }
    public bool Triggered { get; set; }
    public DateTime? TriggeredAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class CreateAlertRequest
{
    public string Ticker { get; set; } = string.Empty;
    public string Condition { get; set; } = "above";
    public decimal TargetPrice { get; set; }
}

public class UpdateAlertRequest
{
    public string? Condition { get; set; }
    public decimal? TargetPrice { get; set; }
    public bool? Enabled { get; set; }
}
