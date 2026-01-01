namespace Yeamek.Core.DTOs
{
    public class WeightLogDto
    {
        public int Id { get; set; }
        public int ClientId { get; set; }
        public string ClientName { get; set; } = string.Empty;
        public DateTime LogDate { get; set; }
        public decimal Weight { get; set; }
        public string? Notes { get; set; }
    }

    public class CreateWeightLogDto
    {
        public int ClientId { get; set; }
        public DateTime LogDate { get; set; }
        public decimal Weight { get; set; }
        public string? Notes { get; set; }
    }
}
