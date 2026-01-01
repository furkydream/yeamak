namespace Yeamek.Core.DTOs
{
    public class AppointmentDto
    {
        public int Id { get; set; }
        public int DietitianId { get; set; }
        public string DietitianName { get; set; } = string.Empty;
        public int ClientId { get; set; }
        public string ClientName { get; set; } = string.Empty;
        public DateTime AppointmentDate { get; set; }
        public TimeSpan Duration { get; set; }
        public string? Notes { get; set; }
        public string Status { get; set; } = "Scheduled"; // "Scheduled", "Completed", "Cancelled"
        public string? MeetingLink { get; set; }
    }
}
