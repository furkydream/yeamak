using Microsoft.EntityFrameworkCore;
using Yeamek.Core.DTOs;
using Yeamek.Core.Interfaces;
using Yeamek.Data.Context;

namespace Yeamek.Service.Services
{
    public class DietitianService : IDietitianService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly YeamakDbContext _context;

        public DietitianService(IUnitOfWork unitOfWork, YeamakDbContext context)
        {
            _unitOfWork = unitOfWork;
            _context = context;
        }

        public async Task<DietitianDto?> GetByIdAsync(int id)
        {
            var dietitian = await _context.Dietitians
                .Include(d => d.User)
                .FirstOrDefaultAsync(d => d.Id == id && !d.IsDeleted);

            if (dietitian == null) return null;

            return new DietitianDto
            {
                Id = dietitian.Id,
                UserId = dietitian.UserId,
                FirstName = dietitian.User.FirstName,
                LastName = dietitian.User.LastName,
                Email = dietitian.User.Email,
                PhoneNumber = dietitian.User.PhoneNumber,
                LicenseNumber = dietitian.LicenseNumber,
                Specialization = dietitian.Specialization,
                YearsOfExperience = dietitian.YearsOfExperience,
                Biography = dietitian.Biography
            };
        }

        public async Task<DietitianDto?> GetByUserIdAsync(int userId)
        {
            var dietitian = await _context.Dietitians
                .Include(d => d.User)
                .FirstOrDefaultAsync(d => d.UserId == userId && !d.IsDeleted);

            if (dietitian == null) return null;

            return new DietitianDto
            {
                Id = dietitian.Id,
                UserId = dietitian.UserId,
                FirstName = dietitian.User.FirstName,
                LastName = dietitian.User.LastName,
                Email = dietitian.User.Email,
                PhoneNumber = dietitian.User.PhoneNumber,
                LicenseNumber = dietitian.LicenseNumber,
                Specialization = dietitian.Specialization,
                YearsOfExperience = dietitian.YearsOfExperience,
                Biography = dietitian.Biography
            };
        }

        public async Task<IEnumerable<DietitianDto>> GetAllAsync()
        {
            var dietitians = await _context.Dietitians
                .Include(d => d.User)
                .Where(d => !d.IsDeleted)
                .ToListAsync();

            return dietitians.Select(d => new DietitianDto
            {
                Id = d.Id,
                UserId = d.UserId,
                FirstName = d.User.FirstName,
                LastName = d.User.LastName,
                Email = d.User.Email,
                PhoneNumber = d.User.PhoneNumber,
                LicenseNumber = d.LicenseNumber,
                Specialization = d.Specialization,
                YearsOfExperience = d.YearsOfExperience,
                Biography = d.Biography
            });
        }

        public async Task<bool> UpdateAsync(int id, DietitianDto dietitianDto)
        {
            var dietitian = await _unitOfWork.Dietitians.GetByIdAsync(id);
            if (dietitian == null) return false;

            dietitian.LicenseNumber = dietitianDto.LicenseNumber;
            dietitian.Specialization = dietitianDto.Specialization;
            dietitian.YearsOfExperience = dietitianDto.YearsOfExperience;
            dietitian.Biography = dietitianDto.Biography;

            _unitOfWork.Dietitians.Update(dietitian);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<IEnumerable<ClientDto>> GetClientsAsync(int dietitianId)
        {
            var clients = await _context.Clients
                .Include(c => c.User)
                .Where(c => c.DietitianId == dietitianId && !c.IsDeleted)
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
    }
}
