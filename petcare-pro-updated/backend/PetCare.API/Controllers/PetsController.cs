using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PetCare.API.Data;

namespace PetCare.API.Controllers
{
    [ApiController]
    [Route("api/pets")]
    public class PetsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public PetsController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string? category = null)
        {
            var query = _db.Pets
                .AsNoTracking()
                .Include(p => p.Vaccinations)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(category))
            {
                var normalized = category.Trim().ToLowerInvariant();
                query = query.Where(p => p.Category.ToLower() == normalized || (normalized == "dogs" && p.Category == "Dog") || (normalized == "cats" && p.Category == "Cat") || (normalized == "birds" && p.Category == "Bird") || (normalized == "other" && p.Category != "Dog" && p.Category != "Cat" && p.Category != "Bird"));
            }

            var pets = await query.OrderBy(p => p.Name).ToListAsync();

            return Ok(pets.Select(p => new
            {
                p.Id,
                p.Code,
                p.Name,
                p.Category,
                p.Breed,
                p.AgeMonths,
                p.Gender,
                p.City,
                p.Color,
                p.Status,
                p.HealthStatus,
                p.IsUnderTreatment,
                p.IsReadyForAdoption,
                p.ImageUrl,
                vaccineProgress = new
                {
                    completed = p.Vaccinations.Count(v => v.IsCompleted),
                    total = p.Vaccinations.Count
                }
            }));
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var pet = await _db.Pets
                .AsNoTracking()
                .Include(p => p.Vaccinations)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (pet == null) return NotFound(new { message = "Pet not found." });

            return Ok(new
            {
                pet.Id,
                pet.Code,
                pet.Name,
                pet.Category,
                pet.Breed,
                pet.AgeMonths,
                pet.Gender,
                pet.City,
                pet.WeightKg,
                pet.Color,
                pet.Status,
                pet.HealthStatus,
                pet.IsUnderTreatment,
                pet.Disease,
                pet.Description,
                pet.FoodType,
                pet.MealsPerDay,
                pet.FoodNotes,
                pet.LastCheckupAt,
                pet.NextCheckupAt,
                pet.IsReadyForAdoption,
                pet.ImageUrl,
                vaccinations = pet.Vaccinations
                    .OrderBy(v => v.IsCompleted ? 0 : 1)
                    .ThenBy(v => v.NextDueOn)
                    .Select(v => new
                    {
                        v.Id,
                        v.VaccineName,
                        v.TakenOn,
                        v.NextDueOn,
                        v.IsCompleted
                    })
                    .ToList()
            });
        }
    }
}
