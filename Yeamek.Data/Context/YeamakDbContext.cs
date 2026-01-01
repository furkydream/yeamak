using Microsoft.EntityFrameworkCore;
using Yeamek.Core.Entities;

namespace Yeamek.Data.Context
{
    public class YeamakDbContext : DbContext
    {
        public YeamakDbContext(DbContextOptions<YeamakDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Dietitian> Dietitians { get; set; }
        public DbSet<Client> Clients { get; set; }
        public DbSet<DietPlan> DietPlans { get; set; }
        public DbSet<Meal> Meals { get; set; }
        public DbSet<MealItem> MealItems { get; set; }
        public DbSet<Food> Foods { get; set; }
        public DbSet<Appointment> Appointments { get; set; }
        public DbSet<MealLog> MealLogs { get; set; }
        public DbSet<MealLogItem> MealLogItems { get; set; }
        public DbSet<WeightLog> WeightLogs { get; set; }
        public DbSet<Notification> Notifications { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User configurations
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Email).IsRequired().HasMaxLength(100);
                entity.HasIndex(e => e.Email).IsUnique();
                entity.Property(e => e.FirstName).IsRequired().HasMaxLength(50);
                entity.Property(e => e.LastName).IsRequired().HasMaxLength(50);
                entity.Property(e => e.PasswordHash).IsRequired();
                entity.Property(e => e.Role).IsRequired().HasMaxLength(20);
            });

            // Dietitian configurations
            modelBuilder.Entity<Dietitian>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(e => e.User)
                      .WithMany()
                      .HasForeignKey(e => e.UserId)
                      .OnDelete(DeleteBehavior.Cascade);
                entity.Property(e => e.LicenseNumber).IsRequired().HasMaxLength(50);
            });

            // Client configurations
            modelBuilder.Entity<Client>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(e => e.User)
                      .WithMany()
                      .HasForeignKey(e => e.UserId)
                      .OnDelete(DeleteBehavior.NoAction);
                entity.HasOne(e => e.Dietitian)
                      .WithMany(d => d.Clients)
                      .HasForeignKey(e => e.DietitianId)
                      .OnDelete(DeleteBehavior.SetNull);
                entity.Property(e => e.Height).HasPrecision(5, 2);
                entity.Property(e => e.Weight).HasPrecision(5, 2);
            });

            // DietPlan configurations
            modelBuilder.Entity<DietPlan>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(e => e.Client)
                      .WithMany(c => c.DietPlans)
                      .HasForeignKey(e => e.ClientId)
                      .OnDelete(DeleteBehavior.Cascade);
                entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
                entity.Property(e => e.TargetCalories).HasPrecision(7, 2);
                entity.Property(e => e.TargetProtein).HasPrecision(6, 2);
                entity.Property(e => e.TargetCarbs).HasPrecision(6, 2);
                entity.Property(e => e.TargetFat).HasPrecision(6, 2);
            });

            // Meal configurations
            modelBuilder.Entity<Meal>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(e => e.DietPlan)
                      .WithMany(d => d.Meals)
                      .HasForeignKey(e => e.DietPlanId)
                      .OnDelete(DeleteBehavior.Cascade);
                entity.Property(e => e.Name).IsRequired().HasMaxLength(50);
            });

            // MealItem configurations
            modelBuilder.Entity<MealItem>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(e => e.Meal)
                      .WithMany(m => m.MealItems)
                      .HasForeignKey(e => e.MealId)
                      .OnDelete(DeleteBehavior.Cascade);
                entity.HasOne(e => e.Food)
                      .WithMany(f => f.MealItems)
                      .HasForeignKey(e => e.FoodId)
                      .OnDelete(DeleteBehavior.Restrict);
                entity.Property(e => e.Quantity).HasPrecision(6, 2);
                entity.Property(e => e.Unit).IsRequired().HasMaxLength(20);
            });

            // Food configurations
            modelBuilder.Entity<Food>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
                entity.Property(e => e.Category).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Calories).HasPrecision(6, 2);
                entity.Property(e => e.Protein).HasPrecision(5, 2);
                entity.Property(e => e.Carbohydrates).HasPrecision(5, 2);
                entity.Property(e => e.Fat).HasPrecision(5, 2);
                entity.Property(e => e.Fiber).HasPrecision(5, 2);
                entity.Property(e => e.Sugar).HasPrecision(5, 2);
            });

            // Appointment configurations
            modelBuilder.Entity<Appointment>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(e => e.Dietitian)
                      .WithMany(d => d.Appointments)
                      .HasForeignKey(e => e.DietitianId)
                      .OnDelete(DeleteBehavior.Restrict);
                entity.HasOne(e => e.Client)
                      .WithMany(c => c.Appointments)
                      .HasForeignKey(e => e.ClientId)
                      .OnDelete(DeleteBehavior.Restrict);
                entity.Property(e => e.Status).IsRequired().HasMaxLength(20);
            });

            // MealLog configurations
            modelBuilder.Entity<MealLog>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(e => e.Client)
                      .WithMany(c => c.MealLogs)
                      .HasForeignKey(e => e.ClientId)
                      .OnDelete(DeleteBehavior.Cascade);
                entity.Property(e => e.MealType).IsRequired().HasMaxLength(50);
                entity.Property(e => e.EstimatedCalories).HasPrecision(6, 2);
            });

            // MealLogItem configurations
            modelBuilder.Entity<MealLogItem>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(e => e.MealLog)
                      .WithMany(m => m.MealLogItems)
                      .HasForeignKey(e => e.MealLogId)
                      .OnDelete(DeleteBehavior.Cascade);
                entity.HasOne(e => e.Food)
                      .WithMany()
                      .HasForeignKey(e => e.FoodId)
                      .OnDelete(DeleteBehavior.Restrict);
                entity.Property(e => e.Quantity).HasPrecision(6, 2);
                entity.Property(e => e.Unit).IsRequired().HasMaxLength(20);
            });

            // WeightLog configurations
            modelBuilder.Entity<WeightLog>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(e => e.Client)
                      .WithMany(c => c.WeightLogs)
                      .HasForeignKey(e => e.ClientId)
                      .OnDelete(DeleteBehavior.Cascade);
                entity.Property(e => e.Weight).HasPrecision(5, 2);
            });

            // Notification configurations
            modelBuilder.Entity<Notification>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(e => e.User)
                      .WithMany()
                      .HasForeignKey(e => e.UserId)
                      .OnDelete(DeleteBehavior.Cascade);
                entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Message).IsRequired().HasMaxLength(1000);
                entity.Property(e => e.Type).IsRequired().HasMaxLength(50);
                entity.Property(e => e.IsRead).HasDefaultValue(false);
                entity.Property(e => e.CreatedAt).HasDefaultValueSql("GETDATE()");
            });
        }
    }
}
