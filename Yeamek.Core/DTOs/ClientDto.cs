namespace Yeamek.Core.DTOs
{
    public class ClientDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public int? DietitianId { get; set; }
        public decimal Height { get; set; }
        public decimal Weight { get; set; }
        public string? MedicalConditions { get; set; }
        public string? Allergies { get; set; }
        public string? DietaryPreferences { get; set; }
        public string? HealthGoals { get; set; }
    }
}
