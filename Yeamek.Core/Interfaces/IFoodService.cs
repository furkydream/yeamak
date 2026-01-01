using Yeamek.Core.DTOs;

namespace Yeamek.Core.Interfaces
{
    public interface IFoodService
    {
        Task<IEnumerable<FoodDto>> GetAllAsync();
        Task<FoodDto?> GetByIdAsync(int id);
        Task<IEnumerable<FoodDto>> GetByCategoryAsync(string category);
        Task<IEnumerable<FoodDto>> SearchByNameAsync(string searchTerm);
        Task<FoodDto?> CreateAsync(FoodDto foodDto);
        Task<bool> UpdateAsync(int id, FoodDto foodDto);
        Task<bool> DeleteAsync(int id);
    }
}
