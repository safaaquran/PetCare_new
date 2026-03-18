using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PetCare.API.Data;
using PetCare.API.DTOs;
using PetCare.API.Models;

namespace PetCare.API.Controllers
{
    [ApiController]
    [Route("api/lost-pets")]
    public class LostPetsController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly IWebHostEnvironment _env;

        public LostPetsController(AppDbContext db, IWebHostEnvironment env)
        {
            _db = db;
            _env = env;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var posts = await _db.LostPetPosts
                .AsNoTracking()
                .Include(p => p.Images)
                .Include(p => p.User)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();

            return Ok(posts.Select(MapPost));
        }

        [HttpGet("{tagId}")]
        public async Task<IActionResult> GetByTagId(string tagId)
        {
            var post = await _db.LostPetPosts
                .AsNoTracking()
                .Include(p => p.Images)
                .Include(p => p.User)
                .Where(p => p.TagId == tagId)
                .OrderByDescending(p => p.CreatedAt)
                .FirstOrDefaultAsync();

            if (post == null) return NotFound(new { message = "Not found" });
            return Ok(MapPost(post));
        }

        [HttpPost]
        [RequestSizeLimit(10_000_000)]
        public async Task<IActionResult> Create([FromForm] CreateLostPetPostRequest req)
        {
            if (!ModelState.IsValid)
                return BadRequest(new { message = "Validation failed", errors = ModelState });

            var currentUser = await GetCurrentUserAsync();

            var post = new LostPetPost
            {
                PostType = req.PostType,
                TagId = req.TagId.Trim(),
                AgeMonths = req.AgeMonths,
                LastSeen = req.LastSeen.Trim(),
                PetType = req.PetType.Trim(),
                PetName = string.IsNullOrWhiteSpace(req.PetName) ? null : req.PetName.Trim(),
                Gender = string.IsNullOrWhiteSpace(req.Gender) ? null : req.Gender.Trim(),
                Color = string.IsNullOrWhiteSpace(req.Color) ? null : req.Color.Trim(),
                Description = req.Description.Trim(),
                City = string.IsNullOrWhiteSpace(req.City) ? null : req.City.Trim(),
                Area = string.IsNullOrWhiteSpace(req.Area) ? null : req.Area.Trim(),
                ContactPhone = string.IsNullOrWhiteSpace(req.ContactPhone) ? null : req.ContactPhone.Trim(),
                Reward = string.IsNullOrWhiteSpace(req.Reward) ? null : req.Reward.Trim(),
                LostDate = string.IsNullOrWhiteSpace(req.LostDate) ? null : req.LostDate.Trim(),
                UserId = currentUser?.Id
            };

            if (req.Images != null && req.Images.Count > 0)
            {
                var uploadsDir = Path.Combine(_env.WebRootPath ?? "wwwroot", "uploads", "lostpets");
                Directory.CreateDirectory(uploadsDir);

                foreach (var file in req.Images.Where(f => f.Length > 0))
                {
                    var ext = Path.GetExtension(file.FileName);
                    var name = $"{Guid.NewGuid():N}{ext}";
                    var fullPath = Path.Combine(uploadsDir, name);

                    await using var stream = System.IO.File.Create(fullPath);
                    await file.CopyToAsync(stream);

                    post.Images.Add(new LostPetImage
                    {
                        Url = $"/uploads/lostpets/{name}",
                        ModerationStatus = ModerationStatus.Pending
                    });
                }
            }

            _db.LostPetPosts.Add(post);
            await _db.SaveChangesAsync();

            await _db.Entry(post).Reference(p => p.User).LoadAsync();
            return Ok(new
            {
                message = post.Images.Count == 0
                    ? "Post created successfully."
                    : "Post created successfully. Uploaded images are pending admin approval.",
                post = MapPost(post)
            });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var currentUser = await GetCurrentUserAsync();
            if (currentUser == null)
            {
                return Unauthorized(new { message = "Please log in first." });
            }

            var post = await _db.LostPetPosts
                .Include(p => p.Images)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (post == null) return NotFound(new { message = "Post not found." });

            var canDelete = currentUser.Role == Roles.Admin || (post.UserId.HasValue && post.UserId == currentUser.Id);
            if (!canDelete)
                return StatusCode(StatusCodes.Status403Forbidden, new { message = "You can only delete your own post." });

            var uploadsRoot = Path.Combine(_env.WebRootPath ?? "wwwroot");
            foreach (var image in post.Images)
            {
                if (string.IsNullOrWhiteSpace(image.Url)) continue;
                var relative = image.Url.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                var filePath = Path.Combine(uploadsRoot, relative);
                if (System.IO.File.Exists(filePath))
                {
                    System.IO.File.Delete(filePath);
                }
            }

            _db.LostPetPosts.Remove(post);
            await _db.SaveChangesAsync();
            return Ok(new { message = "Post deleted successfully." });
        }

        private async Task<User?> GetCurrentUserAsync()
        {
            if (!Request.Headers.TryGetValue("X-User-Id", out var userIdValues)) return null;
            if (!int.TryParse(userIdValues.FirstOrDefault(), out var userId)) return null;
            return await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
        }

        private static object MapPost(LostPetPost post)
        {
            var approvedImages = post.Images
                .Where(i => i.ModerationStatus == ModerationStatus.Approved)
                .Select(i => i.Url)
                .ToList();

            var moderationSummary = new
            {
                approved = post.Images.Count(i => i.ModerationStatus == ModerationStatus.Approved),
                pending = post.Images.Count(i => i.ModerationStatus == ModerationStatus.Pending),
                rejected = post.Images.Count(i => i.ModerationStatus == ModerationStatus.Rejected)
            };

            return new
            {
                post.Id,
                post.PostType,
                post.TagId,
                post.AgeMonths,
                post.LastSeen,
                post.PetType,
                post.PetName,
                post.Gender,
                post.Color,
                post.Description,
                post.City,
                post.Area,
                post.ContactPhone,
                post.Reward,
                post.LostDate,
                post.CreatedAt,
                post.UserId,
                ownerName = post.User?.FullName,
                imageUrls = approvedImages,
                moderationSummary,
                allImages = post.Images.Select(i => new
                {
                    i.Id,
                    i.Url,
                    i.ModerationStatus,
                    i.UploadedAt,
                    i.ReviewedAt,
                    i.ReviewNotes
                }).ToList()
            };
        }
    }
}
