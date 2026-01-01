using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Yeamek.Core.Interfaces;

namespace Yeamek.API.Controllers
{
    /// <summary>
    /// File upload endpoints for profile and meal photos
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class FileController : ControllerBase
    {
        private readonly IFileService _fileService;

        public FileController(IFileService fileService)
        {
            _fileService = fileService;
        }

        /// <summary>
        /// Upload profile photo
        /// </summary>
        /// <param name="file">Image file</param>
        /// <returns>File URL</returns>
        /// <response code="200">File uploaded successfully</response>
        /// <response code="400">Invalid file</response>
        [HttpPost("profile")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> UploadProfilePhoto(IFormFile file)
        {
            try
            {
                var fileUrl = await _fileService.UploadFileAsync(file, "profiles");
                return Ok(new { url = fileUrl });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Upload meal photo
        /// </summary>
        /// <param name="file">Image file</param>
        /// <returns>File URL</returns>
        /// <response code="200">File uploaded successfully</response>
        /// <response code="400">Invalid file</response>
        [HttpPost("meal")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> UploadMealPhoto(IFormFile file)
        {
            try
            {
                var fileUrl = await _fileService.UploadFileAsync(file, "meals");
                return Ok(new { url = fileUrl });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Delete a file
        /// </summary>
        /// <param name="filePath">File path to delete</param>
        /// <returns>Success status</returns>
        /// <response code="200">File deleted successfully</response>
        /// <response code="404">File not found</response>
        [HttpDelete]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> DeleteFile([FromQuery] string filePath)
        {
            var result = await _fileService.DeleteFileAsync(filePath);

            if (!result)
            {
                return NotFound(new { message = "Dosya bulunamadı." });
            }

            return Ok(new { message = "Dosya başarıyla silindi." });
        }
    }
}
