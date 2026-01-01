namespace Yeamek.Core.Entities
{
    public class Food : BaseEntity
    {
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string Category { get; set; } = string.Empty; // "Protein", "Karbonhidrat", "Sebze", "Meyve", etc.

        // Nutritional values per 100g
        public decimal Calories { get; set; }
        public decimal Protein { get; set; } // grams
        public decimal Carbohydrates { get; set; } // grams
        public decimal Fat { get; set; } // grams
        public decimal Fiber { get; set; } // grams
        public decimal Sugar { get; set; } // grams

        // Navigation properties
        public ICollection<MealItem> MealItems { get; set; } = new List<MealItem>();
    }
}
