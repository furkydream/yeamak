using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yeamek.Core.DTOs;
using Yeamek.Core.Interfaces;

namespace Yeamek.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class WeightLogController : ControllerBase
    {
        private readonly IWeightLogService _weightLogService;

        public WeightLogController(IWeightLogService weightLogService)
        {
            _weightLogService = weightLogService;
        }

        [HttpGet("client/{clientId}")]
        public async Task<IActionResult> GetByClientId(int clientId)
        {
            var weightLogs = await _weightLogService.GetByClientIdAsync(clientId);
            return Ok(weightLogs);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var weightLog = await _weightLogService.GetByIdAsync(id);

            if (weightLog == null)
            {
                return NotFound(new { message = "Kilo kaydı bulunamadı." });
            }

            return Ok(weightLog);
        }

        [HttpGet("client/{clientId}/latest")]
        public async Task<IActionResult> GetLatestByClientId(int clientId)
        {
            var weightLog = await _weightLogService.GetLatestByClientIdAsync(clientId);

            if (weightLog == null)
            {
                return NotFound(new { message = "Kilo kaydı bulunamadı." });
            }

            return Ok(weightLog);
        }

        [HttpPost]
        [Authorize(Roles = "Client,Dietitian")]
        public async Task<IActionResult> Create([FromBody] CreateWeightLogDto weightLogDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _weightLogService.CreateAsync(weightLogDto);

            if (result == null)
            {
                return NotFound(new { message = "Danışan bulunamadı." });
            }

            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Client,Dietitian")]
        public async Task<IActionResult> Update(int id, [FromBody] CreateWeightLogDto weightLogDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _weightLogService.UpdateAsync(id, weightLogDto);

            if (!result)
            {
                return NotFound(new { message = "Kilo kaydı bulunamadı." });
            }

            return Ok(new { message = "Kilo kaydı başarıyla güncellendi." });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Client,Dietitian")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _weightLogService.DeleteAsync(id);

            if (!result)
            {
                return NotFound(new { message = "Kilo kaydı bulunamadı." });
            }

            return Ok(new { message = "Kilo kaydı başarıyla silindi." });
        }
    }
}
