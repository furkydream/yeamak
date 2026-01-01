using Yeamek.Core.DTOs;

namespace Yeamek.Core.Interfaces
{
    public interface IAppointmentService
    {
        Task<IEnumerable<AppointmentDto>> GetAllAsync();
        Task<AppointmentDto?> GetByIdAsync(int id);
        Task<IEnumerable<AppointmentDto>> GetByDietitianIdAsync(int dietitianId);
        Task<IEnumerable<AppointmentDto>> GetByClientIdAsync(int clientId);
        Task<AppointmentDto?> CreateAsync(AppointmentDto appointmentDto);
        Task<bool> UpdateAsync(int id, AppointmentDto appointmentDto);
        Task<bool> DeleteAsync(int id);
        Task<bool> UpdateStatusAsync(int id, string status);
    }
}
