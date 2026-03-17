using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VeloApiDotnet.Models;

public class Alert
{
    [Key]
    public Guid Id { get; set; } = Guid.NewGuid();

    [Required]
    public Guid UserId { get; set; }

    [Required]
    [MaxLength(20)]
    public string Ticker { get; set; } = string.Empty;

    [Required]
    [MaxLength(10)]
    public string Condition { get; set; } = "above"; // "above" or "below"

    [Column(TypeName = "decimal(15, 4)")]
    public decimal TargetPrice { get; set; }

    public bool Enabled { get; set; } = true;

    public bool Triggered { get; set; } = false;

    public DateTime? TriggeredAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    [ForeignKey("UserId")]
    public virtual User User { get; set; } = null!;
}
