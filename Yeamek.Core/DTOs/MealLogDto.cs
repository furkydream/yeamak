namespace Yeamek.Core.DTOs
{
    public class MealLogDto
    {
        public int Id { get; set; }
        public int ClientId { get; set; }
        public string ClientName { get; set; } = string.Empty;
        public DateTime MealDate { get; set; }
        public string MealType { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? PhotoUrl { get; set; }
        public decimal? EstimatedCalories { get; set; }
        public List<MealLogItemDto> MealLogItems { get; set; } = new List<MealLogItemDto>();

        // Calculated total nutrition
        public decimal TotalCalories { get; set; }
        public decimal TotalProtein { get; set; }
        public decimal TotalCarbs { get; set; }
        public decimal TotalFat { get; set; }
    }
}
