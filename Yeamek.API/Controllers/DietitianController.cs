using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yeamek.Core.DTOs;
using Yeamek.Core.Interfaces;

namespace Yeamek.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DietitianController : ControllerBase
    {
        private readonly IDietitianService _dietitianService;

        public DietitianController(IDietitianService dietitianService)
        {
            _dietitianService = dietitianService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var dietitians = await _dietitianService.GetAllAsync();
            return Ok(dietitians);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var dietitian = await _dietitianService.GetByIdAsync(id);

            if (dietitian == null)
            {
                return NotFound(new { message = "Diyetisyen bulunamadı." });
            }

            return Ok(dietitian);
        }

        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetByUserId(int userId)
        {
            var dietitian = await _dietitianService.GetByUserIdAsync(userId);

            if (dietitian == null)
            {
                return NotFound(new { message = "Diyetisyen bulunamadı." });
            }

            return Ok(dietitian);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> Update(int id, [FromBody] DietitianDto dietitianDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _dietitianService.UpdateAsync(id, dietitianDto);

            if (!result)
            {
                return NotFound(new { message = "Diyetisyen bulunamadı." });
            }

            return Ok(new { message = "Profil başarıyla güncellendi." });
        }

        [HttpGet("{id}/clients")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> GetClients(int id)
        {
            var clients = await _dietitianService.GetClientsAsync(id);
            return Ok(clients);
        }
    }
}
