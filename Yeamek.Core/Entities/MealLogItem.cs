namespace Yeamek.Core.Entities
{
    public class MealLogItem : BaseEntity
    {
        public int MealLogId { get; set; }
        public MealLog MealLog { get; set; } = null!;
        public int FoodId { get; set; }
        public Food Food { get; set; } = null!;
        public decimal Quantity { get; set; }
        public string Unit { get; set; } = string.Empty;
    }
}
