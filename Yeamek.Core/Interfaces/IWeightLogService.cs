using Yeamek.Core.DTOs;

namespace Yeamek.Core.Interfaces
{
    public interface IWeightLogService
    {
        Task<IEnumerable<WeightLogDto>> GetByClientIdAsync(int clientId);
        Task<WeightLogDto?> GetByIdAsync(int id);
        Task<WeightLogDto?> CreateAsync(CreateWeightLogDto weightLogDto);
        Task<bool> UpdateAsync(int id, CreateWeightLogDto weightLogDto);
        Task<bool> DeleteAsync(int id);
        Task<WeightLogDto?> GetLatestByClientIdAsync(int clientId);
    }
}
