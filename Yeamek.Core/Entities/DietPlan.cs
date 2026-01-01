namespace Yeamek.Core.Entities
{
    public class DietPlan : BaseEntity
    {
        public int ClientId { get; set; }
        public Client Client { get; set; } = null!;
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public decimal TargetCalories { get; set; }
        public decimal TargetProtein { get; set; } // grams
        public decimal TargetCarbs { get; set; } // grams
        public decimal TargetFat { get; set; } // grams
        public bool IsActive { get; set; } = true;

        // Navigation properties
        public ICollection<Meal> Meals { get; set; } = new List<Meal>();
    }
}
