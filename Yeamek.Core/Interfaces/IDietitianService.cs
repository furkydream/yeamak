using Yeamek.Core.DTOs;

namespace Yeamek.Core.Interfaces
{
    public interface IDietitianService
    {
        Task<DietitianDto?> GetByIdAsync(int id);
        Task<DietitianDto?> GetByUserIdAsync(int userId);
        Task<IEnumerable<DietitianDto>> GetAllAsync();
        Task<bool> UpdateAsync(int id, DietitianDto dietitianDto);
        Task<IEnumerable<ClientDto>> GetClientsAsync(int dietitianId);
    }
}
