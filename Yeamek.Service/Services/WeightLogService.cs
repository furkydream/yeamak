using Microsoft.EntityFrameworkCore;
using Yeamek.Core.DTOs;
using Yeamek.Core.Entities;
using Yeamek.Core.Interfaces;
using Yeamek.Data.Context;

namespace Yeamek.Service.Services
{
    public class WeightLogService : IWeightLogService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly YeamakDbContext _context;

        public WeightLogService(IUnitOfWork unitOfWork, YeamakDbContext context)
        {
            _unitOfWork = unitOfWork;
            _context = context;
        }

        public async Task<IEnumerable<WeightLogDto>> GetByClientIdAsync(int clientId)
        {
            var weightLogs = await _context.WeightLogs
                .Include(w => w.Client)
                    .ThenInclude(c => c.User)
                .Where(w => w.ClientId == clientId && !w.IsDeleted)
                .OrderByDescending(w => w.LogDate)
                .ToListAsync();

            return weightLogs.Select(w => new WeightLogDto
            {
                Id = w.Id,
                ClientId = w.ClientId,
                ClientName = $"{w.Client.User.FirstName} {w.Client.User.LastName}",
                LogDate = w.LogDate,
                Weight = w.Weight,
                Notes = w.Notes
            });
        }

        public async Task<WeightLogDto?> GetByIdAsync(int id)
        {
            var weightLog = await _context.WeightLogs
                .Include(w => w.Client)
                    .ThenInclude(c => c.User)
                .FirstOrDefaultAsync(w => w.Id == id && !w.IsDeleted);

            if (weightLog == null) return null;

            return new WeightLogDto
            {
                Id = weightLog.Id,
                ClientId = weightLog.ClientId,
                ClientName = $"{weightLog.Client.User.FirstName} {weightLog.Client.User.LastName}",
                LogDate = weightLog.LogDate,
                Weight = weightLog.Weight,
                Notes = weightLog.Notes
            };
        }

        public async Task<WeightLogDto?> CreateAsync(CreateWeightLogDto weightLogDto)
        {
            var client = await _context.Clients.FindAsync(weightLogDto.ClientId);
            if (client == null) return null;

            var weightLog = new WeightLog
            {
                ClientId = weightLogDto.ClientId,
                LogDate = weightLogDto.LogDate,
                Weight = weightLogDto.Weight,
                Notes = weightLogDto.Notes,
                CreatedAt = DateTime.UtcNow
            };

            await _context.WeightLogs.AddAsync(weightLog);
            await _unitOfWork.SaveChangesAsync();

            // Update client's current weight
            client.Weight = weightLogDto.Weight;
            client.UpdatedAt = DateTime.UtcNow;
            await _unitOfWork.SaveChangesAsync();

            return await GetByIdAsync(weightLog.Id);
        }

        public async Task<bool> UpdateAsync(int id, CreateWeightLogDto weightLogDto)
        {
            var weightLog = await _context.WeightLogs.FindAsync(id);
            if (weightLog == null || weightLog.IsDeleted) return false;

            weightLog.LogDate = weightLogDto.LogDate;
            weightLog.Weight = weightLogDto.Weight;
            weightLog.Notes = weightLogDto.Notes;
            weightLog.UpdatedAt = DateTime.UtcNow;

            await _unitOfWork.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var weightLog = await _context.WeightLogs.FindAsync(id);
            if (weightLog == null || weightLog.IsDeleted) return false;

            weightLog.IsDeleted = true;
            weightLog.UpdatedAt = DateTime.UtcNow;

            await _unitOfWork.SaveChangesAsync();
            return true;
        }

        public async Task<WeightLogDto?> GetLatestByClientIdAsync(int clientId)
        {
            var weightLog = await _context.WeightLogs
                .Include(w => w.Client)
                    .ThenInclude(c => c.User)
                .Where(w => w.ClientId == clientId && !w.IsDeleted)
                .OrderByDescending(w => w.LogDate)
                .FirstOrDefaultAsync();

            if (weightLog == null) return null;

            return new WeightLogDto
            {
                Id = weightLog.Id,
                ClientId = weightLog.ClientId,
                ClientName = $"{weightLog.Client.User.FirstName} {weightLog.Client.User.LastName}",
                LogDate = weightLog.LogDate,
                Weight = weightLog.Weight,
                Notes = weightLog.Notes
            };
        }
    }
}
