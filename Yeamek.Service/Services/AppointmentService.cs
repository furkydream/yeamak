using Microsoft.EntityFrameworkCore;
using Yeamek.Core.DTOs;
using Yeamek.Core.Entities;
using Yeamek.Core.Interfaces;

namespace Yeamek.Service.Services
{
    public class AppointmentService : IAppointmentService
    {
        private readonly IUnitOfWork _unitOfWork;

        public AppointmentService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<AppointmentDto>> GetAllAsync()
        {
            var appointments = await _unitOfWork.Appointments.GetAllAsync();
            var appointmentsList = new List<AppointmentDto>();

            foreach (var appointment in appointments)
            {
                var appointmentWithDetails = await GetAppointmentWithDetails(appointment.Id);
                if (appointmentWithDetails != null)
                {
                    appointmentsList.Add(appointmentWithDetails);
                }
            }

            return appointmentsList;
        }

        public async Task<AppointmentDto?> GetByIdAsync(int id)
        {
            return await GetAppointmentWithDetails(id);
        }

        public async Task<IEnumerable<AppointmentDto>> GetByDietitianIdAsync(int dietitianId)
        {
            var appointments = await _unitOfWork.Appointments.FindAsync(a => a.DietitianId == dietitianId && !a.IsDeleted);
            var appointmentsList = new List<AppointmentDto>();

            foreach (var appointment in appointments)
            {
                var appointmentWithDetails = await GetAppointmentWithDetails(appointment.Id);
                if (appointmentWithDetails != null)
                {
                    appointmentsList.Add(appointmentWithDetails);
                }
            }

            return appointmentsList;
        }

        public async Task<IEnumerable<AppointmentDto>> GetByClientIdAsync(int clientId)
        {
            var appointments = await _unitOfWork.Appointments.FindAsync(a => a.ClientId == clientId && !a.IsDeleted);
            var appointmentsList = new List<AppointmentDto>();

            foreach (var appointment in appointments)
            {
                var appointmentWithDetails = await GetAppointmentWithDetails(appointment.Id);
                if (appointmentWithDetails != null)
                {
                    appointmentsList.Add(appointmentWithDetails);
                }
            }

            return appointmentsList;
        }

        private async Task<AppointmentDto?> GetAppointmentWithDetails(int id)
        {
            var appointment = await _unitOfWork.Appointments.GetByIdAsync(id);
            if (appointment == null || appointment.IsDeleted)
            {
                return null;
            }

            var dietitian = await _unitOfWork.Dietitians.GetByIdAsync(appointment.DietitianId);
            var client = await _unitOfWork.Clients.GetByIdAsync(appointment.ClientId);

            User? dietitianUser = null;
            User? clientUser = null;

            if (dietitian != null)
            {
                dietitianUser = await _unitOfWork.Users.GetByIdAsync(dietitian.UserId);
            }

            if (client != null)
            {
                clientUser = await _unitOfWork.Users.GetByIdAsync(client.UserId);
            }

            return new AppointmentDto
            {
                Id = appointment.Id,
                DietitianId = appointment.DietitianId,
                DietitianName = dietitianUser != null ? $"{dietitianUser.FirstName} {dietitianUser.LastName}" : string.Empty,
                ClientId = appointment.ClientId,
                ClientName = clientUser != null ? $"{clientUser.FirstName} {clientUser.LastName}" : string.Empty,
                AppointmentDate = appointment.AppointmentDate,
                Duration = appointment.Duration,
                Notes = appointment.Notes,
                Status = appointment.Status,
                MeetingLink = appointment.MeetingLink
            };
        }

        public async Task<AppointmentDto?> CreateAsync(AppointmentDto appointmentDto)
        {
            // Verify dietitian exists
            var dietitian = await _unitOfWork.Dietitians.GetByIdAsync(appointmentDto.DietitianId);
            if (dietitian == null)
            {
                return null;
            }

            // Verify client exists
            var client = await _unitOfWork.Clients.GetByIdAsync(appointmentDto.ClientId);
            if (client == null)
            {
                return null;
            }

            var appointment = new Appointment
            {
                DietitianId = appointmentDto.DietitianId,
                ClientId = appointmentDto.ClientId,
                AppointmentDate = appointmentDto.AppointmentDate,
                Duration = appointmentDto.Duration,
                Notes = appointmentDto.Notes,
                Status = appointmentDto.Status,
                MeetingLink = appointmentDto.MeetingLink
            };

            await _unitOfWork.Appointments.AddAsync(appointment);
            await _unitOfWork.SaveChangesAsync();

            return await GetByIdAsync(appointment.Id);
        }

        public async Task<bool> UpdateAsync(int id, AppointmentDto appointmentDto)
        {
            var appointment = await _unitOfWork.Appointments.GetByIdAsync(id);
            if (appointment == null)
            {
                return false;
            }

            appointment.AppointmentDate = appointmentDto.AppointmentDate;
            appointment.Duration = appointmentDto.Duration;
            appointment.Notes = appointmentDto.Notes;
            appointment.Status = appointmentDto.Status;
            appointment.MeetingLink = appointmentDto.MeetingLink;
            appointment.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Appointments.Update(appointment);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var appointment = await _unitOfWork.Appointments.GetByIdAsync(id);
            if (appointment == null)
            {
                return false;
            }

            appointment.IsDeleted = true;
            appointment.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Appointments.Update(appointment);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> UpdateStatusAsync(int id, string status)
        {
            var appointment = await _unitOfWork.Appointments.GetByIdAsync(id);
            if (appointment == null)
            {
                return false;
            }

            appointment.Status = status;
            appointment.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Appointments.Update(appointment);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}
