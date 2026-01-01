using Yeamek.Core.DTOs;

namespace Yeamek.Core.Interfaces
{
    public interface IClientService
    {
        Task<ClientDto?> GetByIdAsync(int id);
        Task<ClientDto?> GetByUserIdAsync(int userId);
        Task<IEnumerable<ClientDto>> GetAllAsync();
        Task<bool> UpdateAsync(int id, ClientDto clientDto);
        Task<bool> AssignDietitianAsync(int clientId, int dietitianId);
    }
}
