using Microsoft.EntityFrameworkCore;
using Yeamek.Core.DTOs;
using Yeamek.Core.Interfaces;
using Yeamek.Data.Context;

namespace Yeamek.Service.Services
{
    public class ClientService : IClientService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly YeamakDbContext _context;

        public ClientService(IUnitOfWork unitOfWork, YeamakDbContext context)
        {
            _unitOfWork = unitOfWork;
            _context = context;
        }

        public async Task<ClientDto?> GetByIdAsync(int id)
        {
            var client = await _context.Clients
                .Include(c => c.User)
                .FirstOrDefaultAsync(c => c.Id == id && !c.IsDeleted);

            if (client == null) return null;

            return new ClientDto
            {
                Id = client.Id,
                UserId = client.UserId,
                FirstName = client.User.FirstName,
                LastName = client.User.LastName,
                Email = client.User.Email,
                PhoneNumber = client.User.PhoneNumber,
                DietitianId = client.DietitianId,
                Height = client.Height,
                Weight = client.Weight,
                MedicalConditions = client.MedicalConditions,
                Allergies = client.Allergies,
                DietaryPreferences = client.DietaryPreferences,
                HealthGoals = client.HealthGoals
            };
        }

        public async Task<ClientDto?> GetByUserIdAsync(int userId)
        {
            var client = await _context.Clients
                .Include(c => c.User)
                .FirstOrDefaultAsync(c => c.UserId == userId && !c.IsDeleted);

            if (client == null) return null;

            return new ClientDto
            {
                Id = client.Id,
                UserId = client.UserId,
                FirstName = client.User.FirstName,
                LastName = client.User.LastName,
                Email = client.User.Email,
                PhoneNumber = client.User.PhoneNumber,
                DietitianId = client.DietitianId,
                Height = client.Height,
                Weight = client.Weight,
                MedicalConditions = client.MedicalConditions,
                Allergies = client.Allergies,
                DietaryPreferences = client.DietaryPreferences,
                HealthGoals = client.HealthGoals
            };
        }

        public async Task<IEnumerable<ClientDto>> GetAllAsync()
        {
            var clients = await _context.Clients
                .Include(c => c.User)
                .Where(c => !c.IsDeleted)
                .ToListAsync();

            return clients.Select(c => new ClientDto
            {
                Id = c.Id,
                UserId = c.UserId,
                FirstName = c.User.FirstName,
                LastName = c.User.LastName,
                Email = c.User.Email,
                PhoneNumber = c.User.PhoneNumber,
                DietitianId = c.DietitianId,
                Height = c.Height,
                Weight = c.Weight,
                MedicalConditions = c.MedicalConditions,
                Allergies = c.Allergies,
                DietaryPreferences = c.DietaryPreferences,
                HealthGoals = c.HealthGoals
            });
        }

        public async Task<bool> UpdateAsync(int id, ClientDto clientDto)
        {
            var client = await _unitOfWork.Clients.GetByIdAsync(id);
            if (client == null) return false;

            client.Height = clientDto.Height;
            client.Weight = clientDto.Weight;
            client.MedicalConditions = clientDto.MedicalConditions;
            client.Allergies = clientDto.Allergies;
            client.DietaryPreferences = clientDto.DietaryPreferences;
            client.HealthGoals = clientDto.HealthGoals;

            _unitOfWork.Clients.Update(client);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> AssignDietitianAsync(int clientId, int dietitianId)
        {
            var client = await _unitOfWork.Clients.GetByIdAsync(clientId);
            if (client == null) return false;

            var dietitian = await _unitOfWork.Dietitians.GetByIdAsync(dietitianId);
            if (dietitian == null) return false;

            client.DietitianId = dietitianId;
            _unitOfWork.Clients.Update(client);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}
