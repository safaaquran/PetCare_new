using System.ComponentModel.DataAnnotations;

namespace PetCare.API.Models
{
    public class PetVaccination
    {
        public int Id { get; set; }

        public int PetId { get; set; }
        public Pet? Pet { get; set; }

        [Required, MaxLength(80)]
        public string VaccineName { get; set; } = string.Empty;

        public DateTime? TakenOn { get; set; }
        public DateTime? NextDueOn { get; set; }
        public bool IsCompleted { get; set; }
    }
}
