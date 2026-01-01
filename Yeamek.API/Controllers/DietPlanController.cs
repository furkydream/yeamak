using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yeamek.Core.DTOs;
using Yeamek.Core.Interfaces;

namespace Yeamek.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DietPlanController : ControllerBase
    {
        private readonly IDietPlanService _dietPlanService;

        public DietPlanController(IDietPlanService dietPlanService)
        {
            _dietPlanService = dietPlanService;
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var dietPlan = await _dietPlanService.GetByIdAsync(id);

            if (dietPlan == null)
            {
                return NotFound(new { message = "Diyet planı bulunamadı." });
            }

            return Ok(dietPlan);
        }

        [HttpGet("client/{clientId}")]
        public async Task<IActionResult> GetByClientId(int clientId)
        {
            var dietPlans = await _dietPlanService.GetByClientIdAsync(clientId);
            return Ok(dietPlans);
        }

        [HttpPost]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> Create([FromBody] DietPlanDto dietPlanDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _dietPlanService.CreateAsync(dietPlanDto);

            if (result == null)
            {
                return NotFound(new { message = "Danışan bulunamadı." });
            }

            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> Update(int id, [FromBody] DietPlanDto dietPlanDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _dietPlanService.UpdateAsync(id, dietPlanDto);

            if (!result)
            {
                return NotFound(new { message = "Diyet planı bulunamadı." });
            }

            return Ok(new { message = "Diyet planı başarıyla güncellendi." });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _dietPlanService.DeleteAsync(id);

            if (!result)
            {
                return NotFound(new { message = "Diyet planı bulunamadı." });
            }

            return Ok(new { message = "Diyet planı başarıyla silindi." });
        }

        [HttpPatch("{id}/active")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> SetActive(int id, [FromBody] bool isActive)
        {
            var result = await _dietPlanService.SetActiveAsync(id, isActive);

            if (!result)
            {
                return NotFound(new { message = "Diyet planı bulunamadı." });
            }

            return Ok(new { message = "Diyet planı durumu güncellendi." });
        }
    }
}
