using System.ComponentModel.DataAnnotations;

namespace PetCare.API.Models
{
    public class Pet
    {
        public int Id { get; set; }

        [Required, MaxLength(20)]
        public string Code { get; set; } = string.Empty;

        [Required, MaxLength(80)]
        public string Name { get; set; } = string.Empty;

        [Required, MaxLength(20)]
        public string Category { get; set; } = string.Empty;

        [MaxLength(80)]
        public string Breed { get; set; } = string.Empty;

        [Range(0, 600)]
        public int AgeMonths { get; set; }

        [MaxLength(20)]
        public string Gender { get; set; } = string.Empty;

        [MaxLength(50)]
        public string City { get; set; } = string.Empty;

        public decimal WeightKg { get; set; }

        [MaxLength(40)]
        public string Color { get; set; } = string.Empty;

        [MaxLength(30)]
        public string Status { get; set; } = "ForAdoption";

        [MaxLength(30)]
        public string HealthStatus { get; set; } = "Healthy";

        public bool IsUnderTreatment { get; set; }

        [MaxLength(120)]
        public string? Disease { get; set; }

        [MaxLength(1000)]
        public string Description { get; set; } = string.Empty;

        [MaxLength(120)]
        public string FoodType { get; set; } = string.Empty;

        public int MealsPerDay { get; set; }

        [MaxLength(1000)]
        public string? FoodNotes { get; set; }

        public DateTime LastCheckupAt { get; set; }
        public DateTime? NextCheckupAt { get; set; }

        public bool IsReadyForAdoption { get; set; }

        [MaxLength(300)]
        public string ImageUrl { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public List<PetVaccination> Vaccinations { get; set; } = new();
    }
}
