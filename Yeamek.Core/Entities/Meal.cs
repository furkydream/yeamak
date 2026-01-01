namespace Yeamek.Core.Entities
{
    public class Meal : BaseEntity
    {
        public int DietPlanId { get; set; }
        public DietPlan DietPlan { get; set; } = null!;
        public string Name { get; set; } = string.Empty; // "Kahvaltı", "Öğle Yemeği", "Akşam Yemeği", "Ara Öğün"
        public TimeSpan MealTime { get; set; }
        public string? Notes { get; set; }

        // Navigation properties
        public ICollection<MealItem> MealItems { get; set; } = new List<MealItem>();
    }
}
