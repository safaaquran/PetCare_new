using Microsoft.EntityFrameworkCore;
using PetCare.API.Models;
using PetCare.API.Data;

namespace PetCare.API.Infrastructure
{
    public static class SeedData
    {
        public static async Task InitializeAsync(AppDbContext db)
        {
            if (!await db.Users.AnyAsync())
            {
                db.Users.AddRange(
                    new User
                    {
                        FullName = "PetCare Admin",
                        Email = "admin@petcare.local",
                        PasswordHash = HashPassword("Admin123!"),
                        Role = Roles.Admin,
                        IsApproved = true,
                        CreatedAt = DateTime.UtcNow
                    },
                    new User
                    {
                        FullName = "Demo User",
                        Email = "user@petcare.local",
                        PasswordHash = HashPassword("User123!"),
                        Role = Roles.User,
                        IsApproved = true,
                        CreatedAt = DateTime.UtcNow
                    }
                );

                await db.SaveChangesAsync();
            }

            var demoUser = await db.Users.FirstOrDefaultAsync(u => u.Email == "user@petcare.local");

            if (demoUser == null)
                return;

            if (!await db.Pets.AnyAsync())
            {
                db.Pets.AddRange(
                    new Pet
                    {
                        Code = "PET001",
                        Name = "Luna",
                        Category = "Cat",
                        Breed = "Persian",
                        AgeMonths = 18,
                        Gender = "Female",
                        City = "Amman",
                        WeightKg = 3.5m,
                        Color = "White",
                        Status = "ForAdoption",
                        HealthStatus = "Healthy",
                        IsUnderTreatment = false,
                        Description = "Friendly Persian cat looking for adoption.",
                        FoodType = "Dry Food",
                        MealsPerDay = 2,
                        LastCheckupAt = DateTime.UtcNow.AddDays(-10),
                        IsReadyForAdoption = true,
                        ImageUrl = "/images/cat1.jpg",
                        CreatedAt = DateTime.UtcNow
                    },
                    new Pet
                    {
                        Code = "PET002",
                        Name = "Rocky",
                        Category = "Dog",
                        Breed = "Golden Retriever",
                        AgeMonths = 24,
                        Gender = "Male",
                        City = "Irbid",
                        WeightKg = 25m,
                        Color = "Golden",
                        Status = "ForAdoption",
                        HealthStatus = "UnderTreatment",
                        IsUnderTreatment = true,
                        Disease = "Skin Infection",
                        Description = "Recovering from minor skin infection.",
                        FoodType = "Wet Food",
                        MealsPerDay = 3,
                        LastCheckupAt = DateTime.UtcNow.AddDays(-3),
                        NextCheckupAt = DateTime.UtcNow.AddDays(7),
                        IsReadyForAdoption = false,
                        ImageUrl = "/images/dog1.jpg",
                        CreatedAt = DateTime.UtcNow
                    }
                );

                await db.SaveChangesAsync();
            }
        }

        private static string HashPassword(string password)
        {
            return BCrypt.Net.BCrypt.HashPassword(password);
        }
    }
}