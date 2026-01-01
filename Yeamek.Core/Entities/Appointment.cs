namespace Yeamek.Core.Entities
{
    public class Appointment : BaseEntity
    {
        public int DietitianId { get; set; }
        public Dietitian Dietitian { get; set; } = null!;
        public int ClientId { get; set; }
        public Client Client { get; set; } = null!;
        public DateTime AppointmentDate { get; set; }
        public TimeSpan Duration { get; set; }
        public string? Notes { get; set; }
        public string Status { get; set; } = "Scheduled"; // "Scheduled", "Completed", "Cancelled"
        public string? MeetingLink { get; set; }
    }
}
