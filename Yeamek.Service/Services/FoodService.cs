using Yeamek.Core.DTOs;
using Yeamek.Core.Entities;
using Yeamek.Core.Interfaces;

namespace Yeamek.Service.Services
{
    public class FoodService : IFoodService
    {
        private readonly IUnitOfWork _unitOfWork;

        public FoodService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<FoodDto>> GetAllAsync()
        {
            var foods = await _unitOfWork.Foods.GetAllAsync();
            return foods.Select(MapToDto);
        }

        public async Task<FoodDto?> GetByIdAsync(int id)
        {
            var food = await _unitOfWork.Foods.GetByIdAsync(id);
            return food != null && !food.IsDeleted ? MapToDto(food) : null;
        }

        public async Task<IEnumerable<FoodDto>> GetByCategoryAsync(string category)
        {
            var foods = await _unitOfWork.Foods.FindAsync(f => f.Category == category && !f.IsDeleted);
            return foods.Select(MapToDto);
        }

        public async Task<IEnumerable<FoodDto>> SearchByNameAsync(string searchTerm)
        {
            var foods = await _unitOfWork.Foods.FindAsync(f => f.Name.Contains(searchTerm) && !f.IsDeleted);
            return foods.Select(MapToDto);
        }

        public async Task<FoodDto?> CreateAsync(FoodDto foodDto)
        {
            var food = new Food
            {
                Name = foodDto.Name,
                Description = foodDto.Description,
                Category = foodDto.Category,
                Calories = foodDto.Calories,
                Protein = foodDto.Protein,
                Carbohydrates = foodDto.Carbohydrates,
                Fat = foodDto.Fat,
                Fiber = foodDto.Fiber,
                Sugar = foodDto.Sugar
            };

            await _unitOfWork.Foods.AddAsync(food);
            await _unitOfWork.SaveChangesAsync();

            return MapToDto(food);
        }

        public async Task<bool> UpdateAsync(int id, FoodDto foodDto)
        {
            var food = await _unitOfWork.Foods.GetByIdAsync(id);
            if (food == null || food.IsDeleted)
            {
                return false;
            }

            food.Name = foodDto.Name;
            food.Description = foodDto.Description;
            food.Category = foodDto.Category;
            food.Calories = foodDto.Calories;
            food.Protein = foodDto.Protein;
            food.Carbohydrates = foodDto.Carbohydrates;
            food.Fat = foodDto.Fat;
            food.Fiber = foodDto.Fiber;
            food.Sugar = foodDto.Sugar;
            food.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Foods.Update(food);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var food = await _unitOfWork.Foods.GetByIdAsync(id);
            if (food == null || food.IsDeleted)
            {
                return false;
            }

            food.IsDeleted = true;
            food.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Foods.Update(food);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        private static FoodDto MapToDto(Food food)
        {
            return new FoodDto
            {
                Id = food.Id,
                Name = food.Name,
                Description = food.Description,
                Category = food.Category,
                Calories = food.Calories,
                Protein = food.Protein,
                Carbohydrates = food.Carbohydrates,
                Fat = food.Fat,
                Fiber = food.Fiber,
                Sugar = food.Sugar
            };
        }
    }
}
