using Yeamek.Core.DTOs;
using Yeamek.Core.Entities;
using Yeamek.Core.Interfaces;

namespace Yeamek.Service.Services
{
    public class MealLogService : IMealLogService
    {
        private readonly IUnitOfWork _unitOfWork;

        public MealLogService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<MealLogDto>> GetAllAsync()
        {
            var mealLogs = await _unitOfWork.MealLogs.GetAllAsync();
            var mealLogDtos = new List<MealLogDto>();

            foreach (var mealLog in mealLogs.Where(ml => !ml.IsDeleted))
            {
                var mealLogDto = await GetMealLogWithDetailsAsync(mealLog.Id);
                if (mealLogDto != null)
                {
                    mealLogDtos.Add(mealLogDto);
                }
            }

            return mealLogDtos;
        }

        public async Task<MealLogDto?> GetByIdAsync(int id)
        {
            return await GetMealLogWithDetailsAsync(id);
        }

        public async Task<IEnumerable<MealLogDto>> GetByClientIdAsync(int clientId)
        {
            var mealLogs = await _unitOfWork.MealLogs.FindAsync(ml => ml.ClientId == clientId && !ml.IsDeleted);
            var mealLogDtos = new List<MealLogDto>();

            foreach (var mealLog in mealLogs)
            {
                var mealLogDto = await GetMealLogWithDetailsAsync(mealLog.Id);
                if (mealLogDto != null)
                {
                    mealLogDtos.Add(mealLogDto);
                }
            }

            return mealLogDtos;
        }

        public async Task<IEnumerable<MealLogDto>> GetByClientIdAndDateRangeAsync(int clientId, DateTime startDate, DateTime endDate)
        {
            var mealLogs = await _unitOfWork.MealLogs.FindAsync(ml =>
                ml.ClientId == clientId &&
                ml.MealDate >= startDate &&
                ml.MealDate <= endDate &&
                !ml.IsDeleted);

            var mealLogDtos = new List<MealLogDto>();

            foreach (var mealLog in mealLogs)
            {
                var mealLogDto = await GetMealLogWithDetailsAsync(mealLog.Id);
                if (mealLogDto != null)
                {
                    mealLogDtos.Add(mealLogDto);
                }
            }

            return mealLogDtos;
        }

        public async Task<MealLogDto?> CreateAsync(MealLogDto mealLogDto)
        {
            // Verify client exists
            var client = await _unitOfWork.Clients.GetByIdAsync(mealLogDto.ClientId);
            if (client == null || client.IsDeleted)
            {
                return null;
            }

            var mealLog = new MealLog
            {
                ClientId = mealLogDto.ClientId,
                MealDate = mealLogDto.MealDate,
                MealType = mealLogDto.MealType,
                Description = mealLogDto.Description,
                PhotoUrl = mealLogDto.PhotoUrl,
                EstimatedCalories = mealLogDto.EstimatedCalories
            };

            await _unitOfWork.MealLogs.AddAsync(mealLog);
            await _unitOfWork.SaveChangesAsync();

            return await GetByIdAsync(mealLog.Id);
        }

        public async Task<bool> UpdateAsync(int id, MealLogDto mealLogDto)
        {
            var mealLog = await _unitOfWork.MealLogs.GetByIdAsync(id);
            if (mealLog == null || mealLog.IsDeleted)
            {
                return false;
            }

            mealLog.MealDate = mealLogDto.MealDate;
            mealLog.MealType = mealLogDto.MealType;
            mealLog.Description = mealLogDto.Description;
            mealLog.PhotoUrl = mealLogDto.PhotoUrl;
            mealLog.EstimatedCalories = mealLogDto.EstimatedCalories;
            mealLog.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.MealLogs.Update(mealLog);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var mealLog = await _unitOfWork.MealLogs.GetByIdAsync(id);
            if (mealLog == null || mealLog.IsDeleted)
            {
                return false;
            }

            mealLog.IsDeleted = true;
            mealLog.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.MealLogs.Update(mealLog);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> AddMealLogItemAsync(int mealLogId, MealLogItemDto mealLogItemDto)
        {
            var mealLog = await _unitOfWork.MealLogs.GetByIdAsync(mealLogId);
            if (mealLog == null || mealLog.IsDeleted)
            {
                return false;
            }

            var food = await _unitOfWork.Foods.GetByIdAsync(mealLogItemDto.FoodId);
            if (food == null || food.IsDeleted)
            {
                return false;
            }

            var mealLogItem = new MealLogItem
            {
                MealLogId = mealLogId,
                FoodId = mealLogItemDto.FoodId,
                Quantity = mealLogItemDto.Quantity,
                Unit = mealLogItemDto.Unit
            };

            await _unitOfWork.MealLogItems.AddAsync(mealLogItem);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> RemoveMealLogItemAsync(int mealLogItemId)
        {
            var mealLogItem = await _unitOfWork.MealLogItems.GetByIdAsync(mealLogItemId);
            if (mealLogItem == null || mealLogItem.IsDeleted)
            {
                return false;
            }

            mealLogItem.IsDeleted = true;
            mealLogItem.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.MealLogItems.Update(mealLogItem);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> UpdateMealLogItemAsync(int mealLogItemId, MealLogItemDto mealLogItemDto)
        {
            var mealLogItem = await _unitOfWork.MealLogItems.GetByIdAsync(mealLogItemId);
            if (mealLogItem == null || mealLogItem.IsDeleted)
            {
                return false;
            }

            mealLogItem.Quantity = mealLogItemDto.Quantity;
            mealLogItem.Unit = mealLogItemDto.Unit;
            mealLogItem.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.MealLogItems.Update(mealLogItem);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        private async Task<MealLogDto?> GetMealLogWithDetailsAsync(int mealLogId)
        {
            var mealLog = await _unitOfWork.MealLogs.GetByIdAsync(mealLogId);
            if (mealLog == null || mealLog.IsDeleted)
            {
                return null;
            }

            var client = await _unitOfWork.Clients.GetByIdAsync(mealLog.ClientId);
            var mealLogItems = await _unitOfWork.MealLogItems.FindAsync(mli => mli.MealLogId == mealLogId && !mli.IsDeleted);

            var mealLogItemDtos = new List<MealLogItemDto>();
            decimal totalCalories = 0;
            decimal totalProtein = 0;
            decimal totalCarbs = 0;
            decimal totalFat = 0;

            foreach (var mealLogItem in mealLogItems)
            {
                var food = await _unitOfWork.Foods.GetByIdAsync(mealLogItem.FoodId);
                if (food != null && !food.IsDeleted)
                {
                    // Calculate nutrition based on quantity (assuming food values are per 100g)
                    decimal multiplier = mealLogItem.Quantity / 100m;

                    var itemCalories = food.Calories * multiplier;
                    var itemProtein = food.Protein * multiplier;
                    var itemCarbs = food.Carbohydrates * multiplier;
                    var itemFat = food.Fat * multiplier;

                    mealLogItemDtos.Add(new MealLogItemDto
                    {
                        Id = mealLogItem.Id,
                        MealLogId = mealLogItem.MealLogId,
                        FoodId = mealLogItem.FoodId,
                        FoodName = food.Name,
                        Quantity = mealLogItem.Quantity,
                        Unit = mealLogItem.Unit,
                        TotalCalories = itemCalories,
                        TotalProtein = itemProtein,
                        TotalCarbs = itemCarbs,
                        TotalFat = itemFat
                    });

                    totalCalories += itemCalories;
                    totalProtein += itemProtein;
                    totalCarbs += itemCarbs;
                    totalFat += itemFat;
                }
            }

            var clientUser = client != null ? await _unitOfWork.Users.GetByIdAsync(client.UserId) : null;

            return new MealLogDto
            {
                Id = mealLog.Id,
                ClientId = mealLog.ClientId,
                ClientName = clientUser != null ? $"{clientUser.FirstName} {clientUser.LastName}" : string.Empty,
                MealDate = mealLog.MealDate,
                MealType = mealLog.MealType,
                Description = mealLog.Description,
                PhotoUrl = mealLog.PhotoUrl,
                EstimatedCalories = mealLog.EstimatedCalories,
                MealLogItems = mealLogItemDtos,
                TotalCalories = totalCalories,
                TotalProtein = totalProtein,
                TotalCarbs = totalCarbs,
                TotalFat = totalFat
            };
        }
    }
}
