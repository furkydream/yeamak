using Yeamek.Core.DTOs;

namespace Yeamek.Core.Interfaces
{
    public interface IDietPlanService
    {
        Task<DietPlanDto?> GetByIdAsync(int id);
        Task<IEnumerable<DietPlanDto>> GetByClientIdAsync(int clientId);
        Task<DietPlanDto?> CreateAsync(DietPlanDto dietPlanDto);
        Task<bool> UpdateAsync(int id, DietPlanDto dietPlanDto);
        Task<bool> DeleteAsync(int id);
        Task<bool> SetActiveAsync(int id, bool isActive);
    }
}
