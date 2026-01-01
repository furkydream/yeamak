namespace Yeamek.Core.Entities
{
    public class Client : BaseEntity
    {
        public int UserId { get; set; }
        public User User { get; set; } = null!;
        public int? DietitianId { get; set; }
        public Dietitian? Dietitian { get; set; }

        // Health Information
        public decimal Height { get; set; } // cm
        public decimal Weight { get; set; } // kg
        public string? MedicalConditions { get; set; }
        public string? Allergies { get; set; }
        public string? DietaryPreferences { get; set; }
        public string? HealthGoals { get; set; }

        // Navigation properties
        public ICollection<DietPlan> DietPlans { get; set; } = new List<DietPlan>();
        public ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
        public ICollection<MealLog> MealLogs { get; set; } = new List<MealLog>();
        public ICollection<WeightLog> WeightLogs { get; set; } = new List<WeightLog>();
    }
}
