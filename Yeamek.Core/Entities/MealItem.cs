namespace Yeamek.Core.Entities
{
    public class MealItem : BaseEntity
    {
        public int MealId { get; set; }
        public Meal Meal { get; set; } = null!;
        public int FoodId { get; set; }
        public Food Food { get; set; } = null!;
        public decimal Quantity { get; set; }
        public string Unit { get; set; } = string.Empty; // "gram", "porsiyon", "bardak", etc.
    }
}
