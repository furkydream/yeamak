using Yeamek.Core.DTOs;

namespace Yeamek.Core.Interfaces
{
    public interface IMealService
    {
        Task<IEnumerable<MealDto>> GetAllAsync();
        Task<MealDto?> GetByIdAsync(int id);
        Task<IEnumerable<MealDto>> GetByDietPlanIdAsync(int dietPlanId);
        Task<MealDto?> CreateAsync(MealDto mealDto);
        Task<bool> UpdateAsync(int id, MealDto mealDto);
        Task<bool> DeleteAsync(int id);
        Task<bool> AddMealItemAsync(int mealId, MealItemDto mealItemDto);
        Task<bool> RemoveMealItemAsync(int mealItemId);
        Task<bool> UpdateMealItemAsync(int mealItemId, MealItemDto mealItemDto);
    }
}
