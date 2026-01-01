namespace Yeamek.Core.Entities
{
    public class MealLog : BaseEntity
    {
        public int ClientId { get; set; }
        public Client Client { get; set; } = null!;
        public DateTime MealDate { get; set; }
        public string MealType { get; set; } = string.Empty; // "Kahvaltı", "Öğle Yemeği", etc.
        public string? Description { get; set; }
        public string? PhotoUrl { get; set; }
        public decimal? EstimatedCalories { get; set; }

        // Navigation properties
        public ICollection<MealLogItem> MealLogItems { get; set; } = new List<MealLogItem>();
    }
}
