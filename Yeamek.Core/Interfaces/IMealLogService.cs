using Yeamek.Core.DTOs;

namespace Yeamek.Core.Interfaces
{
    public interface IMealLogService
    {
        Task<IEnumerable<MealLogDto>> GetAllAsync();
        Task<MealLogDto?> GetByIdAsync(int id);
        Task<IEnumerable<MealLogDto>> GetByClientIdAsync(int clientId);
        Task<IEnumerable<MealLogDto>> GetByClientIdAndDateRangeAsync(int clientId, DateTime startDate, DateTime endDate);
        Task<MealLogDto?> CreateAsync(MealLogDto mealLogDto);
        Task<bool> UpdateAsync(int id, MealLogDto mealLogDto);
        Task<bool> DeleteAsync(int id);
        Task<bool> AddMealLogItemAsync(int mealLogId, MealLogItemDto mealLogItemDto);
        Task<bool> RemoveMealLogItemAsync(int mealLogItemId);
        Task<bool> UpdateMealLogItemAsync(int mealLogItemId, MealLogItemDto mealLogItemDto);
    }
}
