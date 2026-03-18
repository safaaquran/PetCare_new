using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PetCare.API.Data;
using PetCare.API.Models;

namespace PetCare.API.Controllers
{
    [ApiController]
    [Route("api/dashboard")]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _db;

        public DashboardController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<IActionResult> GetDashboard()
        {
            var pets = await _db.Pets.AsNoTracking().Include(p => p.Vaccinations).ToListAsync();
            var posts = await _db.LostPetPosts.AsNoTracking().Include(p => p.Images).ToListAsync();
            var users = await _db.Users.AsNoTracking().ToListAsync();

            var totalPets = pets.Count;
            var underTreatment = pets.Count(p => p.IsUnderTreatment);
            var healthy = pets.Count(p => p.HealthStatus == "Healthy");
            var sick = pets.Count(p => p.HealthStatus == "Sick");
            var allVaccines = pets.SelectMany(p => p.Vaccinations).ToList();
            var completedVaccines = allVaccines.Count(v => v.IsCompleted);
            var approvedLostImages = posts.SelectMany(p => p.Images).Count(i => i.ModerationStatus == ModerationStatus.Approved);
            var pendingImages = posts.SelectMany(p => p.Images).Count(i => i.ModerationStatus == ModerationStatus.Pending);

            return Ok(new
            {
                summary = new
                {
                    totalPets,
                    availableForAdoption = pets.Count(p => p.IsReadyForAdoption),
                    totalLostPosts = posts.Count,
                    totalUsers = users.Count,
                    approvedLostImages,
                    pendingImages
                },
                health = new
                {
                    healthy = Percent(healthy, totalPets),
                    sick = Percent(sick, totalPets),
                    underTreatment = Percent(underTreatment, totalPets),
                    notUnderTreatment = Percent(totalPets - underTreatment, totalPets)
                },
                vaccinations = new
                {
                    completed = Percent(completedVaccines, allVaccines.Count),
                    pending = Percent(allVaccines.Count - completedVaccines, allVaccines.Count)
                },
                byCategory = pets
                    .GroupBy(p => p.Category)
                    .Select(g => new { category = g.Key, count = g.Count() })
                    .OrderByDescending(x => x.count)
                    .ToList(),
                petCards = pets
                    .OrderBy(p => p.Name)
                    .Select(p => new
                    {
                        p.Id,
                        p.Code,
                        p.Name,
                        p.Category,
                        p.City,
                        p.HealthStatus,
                        p.IsUnderTreatment,
                        p.IsReadyForAdoption,
                        pendingVaccines = p.Vaccinations.Count(v => !v.IsCompleted),
                        completedVaccines = p.Vaccinations.Count(v => v.IsCompleted),
                        p.ImageUrl,
                        p.Status
                    })
                    .ToList()
            });
        }

        private static int Percent(int value, int total)
            => total == 0 ? 0 : (int)Math.Round((double)value * 100 / total);
    }
}
