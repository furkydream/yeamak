using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yeamek.Core.DTOs;
using Yeamek.Core.Interfaces;

namespace Yeamek.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class FoodController : ControllerBase
    {
        private readonly IFoodService _foodService;

        public FoodController(IFoodService foodService)
        {
            _foodService = foodService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var foods = await _foodService.GetAllAsync();
            return Ok(foods);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var food = await _foodService.GetByIdAsync(id);

            if (food == null)
            {
                return NotFound(new { message = "Besin bulunamadı." });
            }

            return Ok(food);
        }

        [HttpGet("category/{category}")]
        public async Task<IActionResult> GetByCategory(string category)
        {
            var foods = await _foodService.GetByCategoryAsync(category);
            return Ok(foods);
        }

        [HttpGet("search/{searchTerm}")]
        public async Task<IActionResult> SearchByName(string searchTerm)
        {
            var foods = await _foodService.SearchByNameAsync(searchTerm);
            return Ok(foods);
        }

        [HttpPost]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> Create([FromBody] FoodDto foodDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _foodService.CreateAsync(foodDto);

            return CreatedAtAction(nameof(GetById), new { id = result!.Id }, result);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> Update(int id, [FromBody] FoodDto foodDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _foodService.UpdateAsync(id, foodDto);

            if (!result)
            {
                return NotFound(new { message = "Besin bulunamadı." });
            }

            return Ok(new { message = "Besin başarıyla güncellendi." });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _foodService.DeleteAsync(id);

            if (!result)
            {
                return NotFound(new { message = "Besin bulunamadı." });
            }

            return Ok(new { message = "Besin başarıyla silindi." });
        }
    }
}
