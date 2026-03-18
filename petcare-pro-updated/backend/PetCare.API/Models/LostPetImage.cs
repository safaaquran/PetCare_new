using System.ComponentModel.DataAnnotations;

namespace PetCare.API.Models
{
    public class LostPetImage
    {
        public int Id { get; set; }

        public int LostPetPostId { get; set; }
        public LostPetPost? LostPetPost { get; set; }

        [Required, MaxLength(300)]
        public string Url { get; set; } = string.Empty;

        [Required, MaxLength(20)]
        public string ModerationStatus { get; set; } =PetCare.API.Models.ModerationStatus.Pending;

        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
        public DateTime? ReviewedAt { get; set; }

        [MaxLength(250)]
        public string? ReviewNotes { get; set; }
    }
}
