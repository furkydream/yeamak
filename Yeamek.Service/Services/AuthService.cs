using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Yeamek.Core.DTOs;
using Yeamek.Core.Entities;
using Yeamek.Core.Interfaces;
using BCrypt.Net;

namespace Yeamek.Service.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IConfiguration _configuration;

        public AuthService(IUnitOfWork unitOfWork, IConfiguration configuration)
        {
            _unitOfWork = unitOfWork;
            _configuration = configuration;
        }

        public async Task<(bool Success, string Message, UserDto? User, string? Token)> RegisterAsync(RegisterDto registerDto)
        {
            // Email kontrolü
            var existingUser = await _unitOfWork.Users.FirstOrDefaultAsync(u => u.Email == registerDto.Email);
            if (existingUser != null)
            {
                return (false, "Bu email adresi zaten kullanılıyor.", null, null);
            }

            // Password hash
            var passwordHash = BCrypt.Net.BCrypt.HashPassword(registerDto.Password);

            // Yeni user oluştur
            var user = new User
            {
                FirstName = registerDto.FirstName,
                LastName = registerDto.LastName,
                Email = registerDto.Email,
                PasswordHash = passwordHash,
                PhoneNumber = registerDto.PhoneNumber,
                DateOfBirth = registerDto.DateOfBirth,
                Gender = registerDto.Gender,
                Role = registerDto.Role
            };

            await _unitOfWork.Users.AddAsync(user);
            await _unitOfWork.SaveChangesAsync();

            // Eğer Dietitian ise Dietitian entity oluştur
            if (registerDto.Role == "Dietitian")
            {
                var dietitian = new Dietitian
                {
                    UserId = user.Id
                };
                await _unitOfWork.Dietitians.AddAsync(dietitian);
                await _unitOfWork.SaveChangesAsync();
            }
            // Eğer Client ise Client entity oluştur
            else if (registerDto.Role == "Client")
            {
                var client = new Client
                {
                    UserId = user.Id
                };
                await _unitOfWork.Clients.AddAsync(client);
                await _unitOfWork.SaveChangesAsync();
            }

            var userDto = new UserDto
            {
                Id = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                DateOfBirth = user.DateOfBirth,
                Gender = user.Gender,
                Role = user.Role
            };

            var token = GenerateJwtToken(userDto);

            return (true, "Kayıt başarılı.", userDto, token);
        }

        public async Task<(bool Success, string Message, UserDto? User, string? Token)> LoginAsync(LoginDto loginDto)
        {
            var user = await _unitOfWork.Users.FirstOrDefaultAsync(u => u.Email == loginDto.Email);

            if (user == null)
            {
                return (false, "Email veya şifre hatalı.", null, null);
            }

            // Password doğrulama
            if (!BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash))
            {
                return (false, "Email veya şifre hatalı.", null, null);
            }

            var userDto = new UserDto
            {
                Id = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                DateOfBirth = user.DateOfBirth,
                Gender = user.Gender,
                Role = user.Role
            };

            var token = GenerateJwtToken(userDto);

            return (true, "Giriş başarılı.", userDto, token);
        }

        public string GenerateJwtToken(UserDto user)
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"] ?? throw new InvalidOperationException("JWT key not configured")));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Name, $"{user.FirstName} {user.LastName}"),
                new Claim(ClaimTypes.Role, user.Role)
            };

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddDays(7),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
