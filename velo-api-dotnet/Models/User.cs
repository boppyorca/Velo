using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VeloApiDotnet.Models;

public class User
{
    [Key]
    public Guid Id { get; set; } = Guid.NewGuid();

    [Required]
    [EmailAddress]
    [MaxLength(255)]
    public string Email { get; set; } = string.Empty;

    public string? Password { get; set; }

    [MaxLength(255)]
    public string? Name { get; set; }

    [MaxLength(500)]
    public string? Image { get; set; }

    [MaxLength(50)]
    public string? Provider { get; set; }

    [MaxLength(255)]
    public string? ProviderId { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual ICollection<Portfolio> Portfolios { get; set; } = new List<Portfolio>();
    public virtual ICollection<Alert> Alerts { get; set; } = new List<Alert>();
}
