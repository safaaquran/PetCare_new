using Microsoft.EntityFrameworkCore;
using PetCare.API.Models;

namespace PetCare.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users => Set<User>();
        public DbSet<LostPetPost> LostPetPosts => Set<LostPetPost>();
        public DbSet<LostPetImage> LostPetImages => Set<LostPetImage>();
        public DbSet<Pet> Pets => Set<Pet>();
        public DbSet<PetVaccination> PetVaccinations => Set<PetVaccination>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<LostPetPost>()
                .HasOne(p => p.User)
                .WithMany(u => u.LostPetPosts)
                .HasForeignKey(p => p.UserId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<LostPetImage>()
                .Property(i => i.ModerationStatus)
                .HasDefaultValue(ModerationStatus.Pending);

            modelBuilder.Entity<Pet>()
                .HasIndex(p => p.Code)
                .IsUnique();

            modelBuilder.Entity<PetVaccination>()
                .HasOne(v => v.Pet)
                .WithMany(p => p.Vaccinations)
                .HasForeignKey(v => v.PetId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
