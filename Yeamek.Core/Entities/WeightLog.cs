namespace Yeamek.Core.Entities
{
    public class WeightLog : BaseEntity
    {
        public int ClientId { get; set; }
        public Client Client { get; set; } = null!;
        public DateTime LogDate { get; set; }
        public decimal Weight { get; set; }
        public string? Notes { get; set; }
    }
}
