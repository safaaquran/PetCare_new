using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PetCare.API.Data;
using PetCare.API.Models;

namespace PetCare.API.Controllers
{
    [ApiController]
    [Route("api/admin")]
    public class AdminController : ControllerBase
    {
        private readonly AppDbContext _db;

        public AdminController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet("pending-images")]
        public async Task<IActionResult> GetPendingImages()
        {
            var images = await _db.LostPetImages
                .AsNoTracking()
                .Include(i => i.LostPetPost)
                .ThenInclude(p => p!.User)
                .Where(i => i.ModerationStatus == ModerationStatus.Pending)
                .OrderByDescending(i => i.UploadedAt)
                .Select(i => new
                {
                    i.Id,
                    i.Url,
                    i.UploadedAt,
                    post = new
                    {
                        i.LostPetPost!.Id,
                        i.LostPetPost.TagId,
                        i.LostPetPost.PetName,
                        i.LostPetPost.PetType,
                        i.LostPetPost.City,
                        i.LostPetPost.Description,
                        ownerName = i.LostPetPost.User != null ? i.LostPetPost.User.FullName : "Unknown user"
                    }
                })
                .ToListAsync();

            return Ok(images);
        }

        [HttpPost("images/{id:int}/approve")]
        public async Task<IActionResult> ApproveImage(int id)
        {
            var image = await _db.LostPetImages.FirstOrDefaultAsync(i => i.Id == id);
            if (image == null) return NotFound(new { message = "Image not found." });

            image.ModerationStatus = ModerationStatus.Approved;
            image.ReviewedAt = DateTime.UtcNow;
            image.ReviewNotes = "Approved by admin";
            await _db.SaveChangesAsync();

            return Ok(new { message = "Image approved successfully." });
        }

        [HttpPost("images/{id:int}/reject")]
        public async Task<IActionResult> RejectImage(int id, [FromBody] RejectImageRequest? request)
        {
            var image = await _db.LostPetImages.FirstOrDefaultAsync(i => i.Id == id);
            if (image == null) return NotFound(new { message = "Image not found." });

            image.ModerationStatus = ModerationStatus.Rejected;
            image.ReviewedAt = DateTime.UtcNow;
            image.ReviewNotes = string.IsNullOrWhiteSpace(request?.Reason) ? "Rejected by admin" : request!.Reason.Trim();
            await _db.SaveChangesAsync();

            return Ok(new { message = "Image rejected successfully." });
        }

        public class RejectImageRequest
        {
            public string? Reason { get; set; }
        }
    }
}
