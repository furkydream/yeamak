using Microsoft.EntityFrameworkCore;
using Yeamek.Core.DTOs;
using Yeamek.Core.Entities;
using Yeamek.Core.Interfaces;
using Yeamek.Data.Context;

namespace Yeamek.Service.Services
{
    public class DietPlanService : IDietPlanService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly YeamakDbContext _context;

        public DietPlanService(IUnitOfWork unitOfWork, YeamakDbContext context)
        {
            _unitOfWork = unitOfWork;
            _context = context;
        }

        public async Task<DietPlanDto?> GetByIdAsync(int id)
        {
            var dietPlan = await _context.DietPlans
                .Include(d => d.Client)
                .ThenInclude(c => c.User)
                .FirstOrDefaultAsync(d => d.Id == id && !d.IsDeleted);

            if (dietPlan == null) return null;

            return new DietPlanDto
            {
                Id = dietPlan.Id,
                ClientId = dietPlan.ClientId,
                ClientName = $"{dietPlan.Client.User.FirstName} {dietPlan.Client.User.LastName}",
                Name = dietPlan.Name,
                Description = dietPlan.Description,
                StartDate = dietPlan.StartDate,
                EndDate = dietPlan.EndDate,
                TargetCalories = dietPlan.TargetCalories,
                TargetProtein = dietPlan.TargetProtein,
                TargetCarbs = dietPlan.TargetCarbs,
                TargetFat = dietPlan.TargetFat,
                IsActive = dietPlan.IsActive
            };
        }

        public async Task<IEnumerable<DietPlanDto>> GetByClientIdAsync(int clientId)
        {
            var dietPlans = await _context.DietPlans
                .Include(d => d.Client)
                .ThenInclude(c => c.User)
                .Where(d => d.ClientId == clientId && !d.IsDeleted)
                .ToListAsync();

            return dietPlans.Select(d => new DietPlanDto
            {
                Id = d.Id,
                ClientId = d.ClientId,
                ClientName = $"{d.Client.User.FirstName} {d.Client.User.LastName}",
                Name = d.Name,
                Description = d.Description,
                StartDate = d.StartDate,
                EndDate = d.EndDate,
                TargetCalories = d.TargetCalories,
                TargetProtein = d.TargetProtein,
                TargetCarbs = d.TargetCarbs,
                TargetFat = d.TargetFat,
                IsActive = d.IsActive
            });
        }

        public async Task<DietPlanDto?> CreateAsync(DietPlanDto dietPlanDto)
        {
            var client = await _unitOfWork.Clients.GetByIdAsync(dietPlanDto.ClientId);
            if (client == null) return null;

            var dietPlan = new DietPlan
            {
                ClientId = dietPlanDto.ClientId,
                Name = dietPlanDto.Name,
                Description = dietPlanDto.Description,
                StartDate = dietPlanDto.StartDate,
                EndDate = dietPlanDto.EndDate,
                TargetCalories = dietPlanDto.TargetCalories,
                TargetProtein = dietPlanDto.TargetProtein,
                TargetCarbs = dietPlanDto.TargetCarbs,
                TargetFat = dietPlanDto.TargetFat,
                IsActive = dietPlanDto.IsActive
            };

            await _unitOfWork.DietPlans.AddAsync(dietPlan);
            await _unitOfWork.SaveChangesAsync();

            dietPlanDto.Id = dietPlan.Id;
            return dietPlanDto;
        }

        public async Task<bool> UpdateAsync(int id, DietPlanDto dietPlanDto)
        {
            var dietPlan = await _unitOfWork.DietPlans.GetByIdAsync(id);
            if (dietPlan == null) return false;

            dietPlan.Name = dietPlanDto.Name;
            dietPlan.Description = dietPlanDto.Description;
            dietPlan.StartDate = dietPlanDto.StartDate;
            dietPlan.EndDate = dietPlanDto.EndDate;
            dietPlan.TargetCalories = dietPlanDto.TargetCalories;
            dietPlan.TargetProtein = dietPlanDto.TargetProtein;
            dietPlan.TargetCarbs = dietPlanDto.TargetCarbs;
            dietPlan.TargetFat = dietPlanDto.TargetFat;
            dietPlan.IsActive = dietPlanDto.IsActive;

            _unitOfWork.DietPlans.Update(dietPlan);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var dietPlan = await _unitOfWork.DietPlans.GetByIdAsync(id);
            if (dietPlan == null) return false;

            _unitOfWork.DietPlans.Remove(dietPlan);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> SetActiveAsync(int id, bool isActive)
        {
            var dietPlan = await _unitOfWork.DietPlans.GetByIdAsync(id);
            if (dietPlan == null) return false;

            dietPlan.IsActive = isActive;
            _unitOfWork.DietPlans.Update(dietPlan);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }
    }
}
