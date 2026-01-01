namespace Yeamek.Core.DTOs
{
    public class MealDto
    {
        public int Id { get; set; }
        public int DietPlanId { get; set; }
        public string DietPlanName { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public TimeSpan MealTime { get; set; }
        public string? Notes { get; set; }
        public List<MealItemDto> MealItems { get; set; } = new List<MealItemDto>();

        // Calculated total nutrition
        public decimal TotalCalories { get; set; }
        public decimal TotalProtein { get; set; }
        public decimal TotalCarbs { get; set; }
        public decimal TotalFat { get; set; }
    }
}
