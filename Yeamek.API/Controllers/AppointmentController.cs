using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yeamek.Core.DTOs;
using Yeamek.Core.Interfaces;

namespace Yeamek.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AppointmentController : ControllerBase
    {
        private readonly IAppointmentService _appointmentService;

        public AppointmentController(IAppointmentService appointmentService)
        {
            _appointmentService = appointmentService;
        }

        [HttpGet]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> GetAll()
        {
            var appointments = await _appointmentService.GetAllAsync();
            return Ok(appointments);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var appointment = await _appointmentService.GetByIdAsync(id);

            if (appointment == null)
            {
                return NotFound(new { message = "Randevu bulunamadı." });
            }

            return Ok(appointment);
        }

        [HttpGet("dietitian/{dietitianId}")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> GetByDietitianId(int dietitianId)
        {
            var appointments = await _appointmentService.GetByDietitianIdAsync(dietitianId);
            return Ok(appointments);
        }

        [HttpGet("client/{clientId}")]
        public async Task<IActionResult> GetByClientId(int clientId)
        {
            var appointments = await _appointmentService.GetByClientIdAsync(clientId);
            return Ok(appointments);
        }

        [HttpPost]
        [Authorize(Roles = "Dietitian,Client")]
        public async Task<IActionResult> Create([FromBody] AppointmentDto appointmentDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _appointmentService.CreateAsync(appointmentDto);

            if (result == null)
            {
                return NotFound(new { message = "Diyetisyen veya danışan bulunamadı." });
            }

            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Dietitian,Client")]
        public async Task<IActionResult> Update(int id, [FromBody] AppointmentDto appointmentDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _appointmentService.UpdateAsync(id, appointmentDto);

            if (!result)
            {
                return NotFound(new { message = "Randevu bulunamadı." });
            }

            return Ok(new { message = "Randevu başarıyla güncellendi." });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _appointmentService.DeleteAsync(id);

            if (!result)
            {
                return NotFound(new { message = "Randevu bulunamadı." });
            }

            return Ok(new { message = "Randevu başarıyla silindi." });
        }

        [HttpPatch("{id}/status")]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
        {
            var result = await _appointmentService.UpdateStatusAsync(id, status);

            if (!result)
            {
                return NotFound(new { message = "Randevu bulunamadı." });
            }

            return Ok(new { message = "Randevu durumu güncellendi." });
        }
    }
}
