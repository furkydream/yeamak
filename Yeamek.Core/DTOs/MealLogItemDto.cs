namespace Yeamek.Core.DTOs
{
    public class MealLogItemDto
    {
        public int Id { get; set; }
        public int MealLogId { get; set; }
        public int FoodId { get; set; }
        public string FoodName { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
        public string Unit { get; set; } = string.Empty;

        // Calculated nutritional values
        public decimal TotalCalories { get; set; }
        public decimal TotalProtein { get; set; }
        public decimal TotalCarbs { get; set; }
        public decimal TotalFat { get; set; }
    }
}
