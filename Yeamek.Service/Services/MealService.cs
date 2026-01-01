using Yeamek.Core.DTOs;
using Yeamek.Core.Entities;
using Yeamek.Core.Interfaces;

namespace Yeamek.Service.Services
{
    public class MealService : IMealService
    {
        private readonly IUnitOfWork _unitOfWork;

        public MealService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IEnumerable<MealDto>> GetAllAsync()
        {
            var meals = await _unitOfWork.Meals.GetAllAsync();
            var mealDtos = new List<MealDto>();

            foreach (var meal in meals.Where(m => !m.IsDeleted))
            {
                var mealDto = await GetMealWithDetailsAsync(meal.Id);
                if (mealDto != null)
                {
                    mealDtos.Add(mealDto);
                }
            }

            return mealDtos;
        }

        public async Task<MealDto?> GetByIdAsync(int id)
        {
            return await GetMealWithDetailsAsync(id);
        }

        public async Task<IEnumerable<MealDto>> GetByDietPlanIdAsync(int dietPlanId)
        {
            var meals = await _unitOfWork.Meals.FindAsync(m => m.DietPlanId == dietPlanId && !m.IsDeleted);
            var mealDtos = new List<MealDto>();

            foreach (var meal in meals)
            {
                var mealDto = await GetMealWithDetailsAsync(meal.Id);
                if (mealDto != null)
                {
                    mealDtos.Add(mealDto);
                }
            }

            return mealDtos;
        }

        public async Task<MealDto?> CreateAsync(MealDto mealDto)
        {
            // Verify diet plan exists
            var dietPlan = await _unitOfWork.DietPlans.GetByIdAsync(mealDto.DietPlanId);
            if (dietPlan == null || dietPlan.IsDeleted)
            {
                return null;
            }

            var meal = new Meal
            {
                DietPlanId = mealDto.DietPlanId,
                Name = mealDto.Name,
                MealTime = mealDto.MealTime,
                Notes = mealDto.Notes
            };

            await _unitOfWork.Meals.AddAsync(meal);
            await _unitOfWork.SaveChangesAsync();

            return await GetByIdAsync(meal.Id);
        }

        public async Task<bool> UpdateAsync(int id, MealDto mealDto)
        {
            var meal = await _unitOfWork.Meals.GetByIdAsync(id);
            if (meal == null || meal.IsDeleted)
            {
                return false;
            }

            meal.Name = mealDto.Name;
            meal.MealTime = mealDto.MealTime;
            meal.Notes = mealDto.Notes;
            meal.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Meals.Update(meal);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var meal = await _unitOfWork.Meals.GetByIdAsync(id);
            if (meal == null || meal.IsDeleted)
            {
                return false;
            }

            meal.IsDeleted = true;
            meal.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Meals.Update(meal);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> AddMealItemAsync(int mealId, MealItemDto mealItemDto)
        {
            var meal = await _unitOfWork.Meals.GetByIdAsync(mealId);
            if (meal == null || meal.IsDeleted)
            {
                return false;
            }

            var food = await _unitOfWork.Foods.GetByIdAsync(mealItemDto.FoodId);
            if (food == null || food.IsDeleted)
            {
                return false;
            }

            var mealItem = new MealItem
            {
                MealId = mealId,
                FoodId = mealItemDto.FoodId,
                Quantity = mealItemDto.Quantity,
                Unit = mealItemDto.Unit
            };

            await _unitOfWork.MealItems.AddAsync(mealItem);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> RemoveMealItemAsync(int mealItemId)
        {
            var mealItem = await _unitOfWork.MealItems.GetByIdAsync(mealItemId);
            if (mealItem == null || mealItem.IsDeleted)
            {
                return false;
            }

            mealItem.IsDeleted = true;
            mealItem.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.MealItems.Update(mealItem);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> UpdateMealItemAsync(int mealItemId, MealItemDto mealItemDto)
        {
            var mealItem = await _unitOfWork.MealItems.GetByIdAsync(mealItemId);
            if (mealItem == null || mealItem.IsDeleted)
            {
                return false;
            }

            mealItem.Quantity = mealItemDto.Quantity;
            mealItem.Unit = mealItemDto.Unit;
            mealItem.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.MealItems.Update(mealItem);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        private async Task<MealDto?> GetMealWithDetailsAsync(int mealId)
        {
            var meal = await _unitOfWork.Meals.GetByIdAsync(mealId);
            if (meal == null || meal.IsDeleted)
            {
                return null;
            }

            var dietPlan = await _unitOfWork.DietPlans.GetByIdAsync(meal.DietPlanId);
            var mealItems = await _unitOfWork.MealItems.FindAsync(mi => mi.MealId == mealId && !mi.IsDeleted);

            var mealItemDtos = new List<MealItemDto>();
            decimal totalCalories = 0;
            decimal totalProtein = 0;
            decimal totalCarbs = 0;
            decimal totalFat = 0;

            foreach (var mealItem in mealItems)
            {
                var food = await _unitOfWork.Foods.GetByIdAsync(mealItem.FoodId);
                if (food != null && !food.IsDeleted)
                {
                    // Calculate nutrition based on quantity (assuming food values are per 100g)
                    decimal multiplier = mealItem.Quantity / 100m;

                    var itemCalories = food.Calories * multiplier;
                    var itemProtein = food.Protein * multiplier;
                    var itemCarbs = food.Carbohydrates * multiplier;
                    var itemFat = food.Fat * multiplier;

                    mealItemDtos.Add(new MealItemDto
                    {
                        Id = mealItem.Id,
                        MealId = mealItem.MealId,
                        FoodId = mealItem.FoodId,
                        FoodName = food.Name,
                        Quantity = mealItem.Quantity,
                        Unit = mealItem.Unit,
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

            return new MealDto
            {
                Id = meal.Id,
                DietPlanId = meal.DietPlanId,
                DietPlanName = dietPlan?.Name ?? string.Empty,
                Name = meal.Name,
                MealTime = meal.MealTime,
                Notes = meal.Notes,
                MealItems = mealItemDtos,
                TotalCalories = totalCalories,
                TotalProtein = totalProtein,
                TotalCarbs = totalCarbs,
                TotalFat = totalFat
            };
        }
    }
}
