using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yeamek.Core.DTOs;
using Yeamek.Core.Interfaces;

namespace Yeamek.API.Controllers
{
    /// <summary>
    /// Meal logging and tracking endpoints for clients and dietitians
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class MealLogController : ControllerBase
    {
        private readonly IMealLogService _mealLogService;

        public MealLogController(IMealLogService mealLogService)
        {
            _mealLogService = mealLogService;
        }

        /// <summary>
        /// Get all meal logs (Dietitian only)
        /// </summary>
        /// <returns>List of all meal logs</returns>
        /// <response code="200">Returns the list of meal logs</response>
        /// <response code="401">Unauthorized access</response>
        [HttpGet]
        [Authorize(Roles = "Dietitian")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<IActionResult> GetAll()
        {
            var mealLogs = await _mealLogService.GetAllAsync();
            return Ok(mealLogs);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var mealLog = await _mealLogService.GetByIdAsync(id);

            if (mealLog == null)
            {
                return NotFound(new { message = "Öğün kaydı bulunamadı." });
            }

            return Ok(mealLog);
        }

        [HttpGet("client/{clientId}")]
        public async Task<IActionResult> GetByClientId(int clientId)
        {
            var mealLogs = await _mealLogService.GetByClientIdAsync(clientId);
            return Ok(mealLogs);
        }

        [HttpGet("client/{clientId}/daterange")]
        public async Task<IActionResult> GetByClientIdAndDateRange(
            int clientId,
            [FromQuery] DateTime startDate,
            [FromQuery] DateTime endDate)
        {
            var mealLogs = await _mealLogService.GetByClientIdAndDateRangeAsync(clientId, startDate, endDate);
            return Ok(mealLogs);
        }

        /// <summary>
        /// Create a new meal log entry
        /// </summary>
        /// <param name="mealLogDto">Meal log information</param>
        /// <returns>Created meal log</returns>
        /// <response code="201">Meal log created successfully</response>
        /// <response code="400">Invalid request</response>
        /// <response code="404">Client not found</response>
        [HttpPost]
        [Authorize(Roles = "Client,Dietitian")]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Create([FromBody] MealLogDto mealLogDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _mealLogService.CreateAsync(mealLogDto);

            if (result == null)
            {
                return NotFound(new { message = "Danışan bulunamadı." });
            }

            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Client,Dietitian")]
        public async Task<IActionResult> Update(int id, [FromBody] MealLogDto mealLogDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _mealLogService.UpdateAsync(id, mealLogDto);

            if (!result)
            {
                return NotFound(new { message = "Öğün kaydı bulunamadı." });
            }

            return Ok(new { message = "Öğün kaydı başarıyla güncellendi." });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Client,Dietitian")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _mealLogService.DeleteAsync(id);

            if (!result)
            {
                return NotFound(new { message = "Öğün kaydı bulunamadı." });
            }

            return Ok(new { message = "Öğün kaydı başarıyla silindi." });
        }

        [HttpPost("{mealLogId}/items")]
        [Authorize(Roles = "Client,Dietitian")]
        public async Task<IActionResult> AddMealLogItem(int mealLogId, [FromBody] MealLogItemDto mealLogItemDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _mealLogService.AddMealLogItemAsync(mealLogId, mealLogItemDto);

            if (!result)
            {
                return NotFound(new { message = "Öğün kaydı veya besin bulunamadı." });
            }

            return Ok(new { message = "Besin öğün kaydına başarıyla eklendi." });
        }

        [HttpDelete("items/{mealLogItemId}")]
        [Authorize(Roles = "Client,Dietitian")]
        public async Task<IActionResult> RemoveMealLogItem(int mealLogItemId)
        {
            var result = await _mealLogService.RemoveMealLogItemAsync(mealLogItemId);

            if (!result)
            {
                return NotFound(new { message = "Öğün kaydı besini bulunamadı." });
            }

            return Ok(new { message = "Besin öğün kaydından başarıyla kaldırıldı." });
        }

        [HttpPut("items/{mealLogItemId}")]
        [Authorize(Roles = "Client,Dietitian")]
        public async Task<IActionResult> UpdateMealLogItem(int mealLogItemId, [FromBody] MealLogItemDto mealLogItemDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _mealLogService.UpdateMealLogItemAsync(mealLogItemId, mealLogItemDto);

            if (!result)
            {
                return NotFound(new { message = "Öğün kaydı besini bulunamadı." });
            }

            return Ok(new { message = "Öğün kaydı besini başarıyla güncellendi." });
        }
    }
}
