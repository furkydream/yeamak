namespace Yeamek.Core.Interfaces
{
    public interface IEmailService
    {
        Task SendEmailAsync(string toEmail, string subject, string body);
        Task SendAppointmentReminderAsync(string toEmail, string clientName, DateTime appointmentDate);
        Task SendWelcomeEmailAsync(string toEmail, string userName);
    }
}
