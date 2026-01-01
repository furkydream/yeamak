using Yeamek.Core.DTOs;

namespace Yeamek.Core.Interfaces
{
    public interface IAuthService
    {
        Task<(bool Success, string Message, UserDto? User, string? Token)> RegisterAsync(RegisterDto registerDto);
        Task<(bool Success, string Message, UserDto? User, string? Token)> LoginAsync(LoginDto loginDto);
        string GenerateJwtToken(UserDto user);
    }
}
