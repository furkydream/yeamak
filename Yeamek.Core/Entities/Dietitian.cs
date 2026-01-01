namespace Yeamek.Core.Entities
{
    public class Dietitian : BaseEntity
    {
        public int UserId { get; set; }
        public User User { get; set; } = null!;
        public string LicenseNumber { get; set; } = string.Empty;
        public string Specialization { get; set; } = string.Empty;
        public int YearsOfExperience { get; set; }
        public string Biography { get; set; } = string.Empty;

        // Navigation properties
        public ICollection<Client> Clients { get; set; } = new List<Client>();
        public ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
    }
}
