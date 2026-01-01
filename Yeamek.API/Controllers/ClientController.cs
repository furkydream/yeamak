using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yeamek.Core.DTOs;
using Yeamek.Core.Interfaces;

namespace Yeamek.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ClientController : ControllerBase
    {
        private readonly IClientService _clientService;

        public ClientController(IClientService clientService)
        {
            _clientService = clientService;
        }

        [HttpGet]
        [Authorize(Roles = "Dietitian")]
        public async Task<IActionResult> GetAll()
        {
            var clients = await _clientService.GetAllAsync();
            return Ok(clients);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var client = await _clientService.GetByIdAsync(id);

            if (client == null)
            {
                return NotFound(new { message = "Danışan bulunamadı." });
            }

            return Ok(client);
        }

        [HttpGet("user/{userId}")]
        public async Task<IActionResult> GetByUserId(int userId)
        {
            var client = await _clientService.GetByUserIdAsync(userId);

            if (client == null)
            {
                return NotFound(new { message = "Danışan bulunamadı." });
            }

            return Ok(client);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Client")]
        public async Task<IActionResult> Update(int id, [FromBody] ClientDto clientDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var result = await _clientService.UpdateAsync(id, clientDto);

            if (!result)
            {
                return NotFound(new { message = "Danışan bulunamadı." });
            }

            return Ok(new { message = "Profil başarıyla güncellendi." });
        }

        [HttpPost("{clientId}/assign-dietitian/{dietitianId}")]
        [Authorize(Roles = "Dietitian,Client")]
        public async Task<IActionResult> AssignDietitian(int clientId, int dietitianId)
        {
            var result = await _clientService.AssignDietitianAsync(clientId, dietitianId);

            if (!result)
            {
                return NotFound(new { message = "Danışan veya diyetisyen bulunamadı." });
            }

            return Ok(new { message = "Diyetisyen başarıyla atandı." });
        }
    }
}
