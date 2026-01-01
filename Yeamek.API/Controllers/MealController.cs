using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yeamek.Core.DTOs;
using Yeamek.Core.Interfaces;

namespace Yeamek.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class MealController : ControllerBase
    {
        private readonly IMealService _mealService;

        public MealController(IMealService mealService)
        {
            _mealService = mealService;
        }

        [HttpGet]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> GetAll()
        {
            var meals = await _mealService.GetAllAsync();
            return Ok(meals);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var meal = await _mealService.GetByIdAsync(id);

            if (meal == null)
            {
                return NotFound(new { message = "Öğün bulunamadı." });
            }

            return Ok(meal);
        }

        [HttpGet("dietplan/{dietPlanId}")]
        public async Task<IActionResult> GetByDietPlanId(int dietPlanId)
        {
            var meals = await _mealService.GetByDietPlanIdAsync(dietPlanId);
            return Ok(meals);
        }

        [HttpPost]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> Create([FromBody] MealDto mealDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _mealService.CreateAsync(mealDto);

            if (result == null)
            {
                return NotFound(new { message = "Diyet planı bulunamadı." });
            }

            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> Update(int id, [FromBody] MealDto mealDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _mealService.UpdateAsync(id, mealDto);

            if (!result)
            {
                return NotFound(new { message = "Öğün bulunamadı." });
            }

            return Ok(new { message = "Öğün başarıyla güncellendi." });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _mealService.DeleteAsync(id);

            if (!result)
            {
                return NotFound(new { message = "Öğün bulunamadı." });
            }

            return Ok(new { message = "Öğün başarıyla silindi." });
        }

        [HttpPost("{mealId}/items")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> AddMealItem(int mealId, [FromBody] MealItemDto mealItemDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _mealService.AddMealItemAsync(mealId, mealItemDto);

            if (!result)
            {
                return NotFound(new { message = "Öğün veya besin bulunamadı." });
            }

            return Ok(new { message = "Besin öğüne başarıyla eklendi." });
        }

        [HttpDelete("items/{mealItemId}")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> RemoveMealItem(int mealItemId)
        {
            var result = await _mealService.RemoveMealItemAsync(mealItemId);

            if (!result)
            {
                return NotFound(new { message = "Öğün besini bulunamadı." });
            }

            return Ok(new { message = "Besin öğünden başarıyla kaldırıldı." });
        }

        [HttpPut("items/{mealItemId}")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> UpdateMealItem(int mealItemId, [FromBody] MealItemDto mealItemDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _mealService.UpdateMealItemAsync(mealItemId, mealItemDto);

            if (!result)
            {
                return NotFound(new { message = "Öğün besini bulunamadı." });
            }

            return Ok(new { message = "Öğün besini başarıyla güncellendi." });
        }
    }
}
