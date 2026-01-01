using Hangfire;
using Microsoft.Extensions.Logging;
using Yeamek.Core.Interfaces;

namespace Yeamek.Service.Services
{
    public class BackgroundJobService : IBackgroundJobService
    {
        private readonly ILogger<BackgroundJobService> _logger;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IEmailService _emailService;

        public BackgroundJobService(
            ILogger<BackgroundJobService> logger,
            IUnitOfWork unitOfWork,
            IEmailService emailService)
        {
            _logger = logger;
            _unitOfWork = unitOfWork;
            _emailService = emailService;
        }

        public void ScheduleAppointmentReminder(int appointmentId, DateTime appointmentDate)
        {
            // Schedule reminder 1 day before appointment
            var reminderTime = appointmentDate.AddDays(-1);

            if (reminderTime > DateTime.Now)
            {
                BackgroundJob.Schedule(
                    () => SendAppointmentReminderInternal(appointmentId),
                    reminderTime
                );

                _logger.LogInformation("Scheduled appointment reminder for appointment {AppointmentId} at {ReminderTime}",
                    appointmentId, reminderTime);
            }
        }

        public void SendDailyReports()
        {
            RecurringJob.AddOrUpdate(
                "send-daily-reports",
                () => SendDailyReportsInternal(),
                Cron.Daily(8) // Every day at 8:00 AM
            );

            _logger.LogInformation("Scheduled daily reports job");
        }

        public async Task SendAppointmentReminderInternal(int appointmentId)
        {
            try
            {
                var appointment = await _unitOfWork.Appointments.GetByIdAsync(appointmentId);

                if (appointment == null || appointment.IsDeleted)
                {
                    _logger.LogWarning("Appointment {AppointmentId} not found or deleted", appointmentId);
                    return;
                }

                var client = await _unitOfWork.Clients.GetByIdAsync(appointment.ClientId);

                if (client == null || client.IsDeleted)
                {
                    _logger.LogWarning("Client not found for appointment {AppointmentId}", appointmentId);
                    return;
                }

                var user = await _unitOfWork.Users.GetByIdAsync(client.UserId);

                if (user != null && !user.IsDeleted)
                {
                    await _emailService.SendAppointmentReminderAsync(
                        user.Email,
                        $"{user.FirstName} {user.LastName}",
                        appointment.AppointmentDate
                    );

                    _logger.LogInformation("Sent appointment reminder for appointment {AppointmentId}", appointmentId);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error sending appointment reminder for appointment {AppointmentId}", appointmentId);
                throw;
            }
        }

        public async Task SendDailyReportsInternal()
        {
            try
            {
                _logger.LogInformation("Sending daily reports...");

                // Get all active dietitians
                var dietitians = (await _unitOfWork.Dietitians.GetAllAsync())
                    .Where(d => !d.IsDeleted)
                    .ToList();

                foreach (var dietitian in dietitians)
                {
                    var user = await _unitOfWork.Users.GetByIdAsync(dietitian.UserId);

                    if (user != null && !user.IsDeleted)
                    {
                        // Send daily report email
                        await _emailService.SendEmailAsync(
                            user.Email,
                            "Günlük Rapor - Yeamak",
                            $"<h2>Günlük Rapor</h2><p>Bugünün özeti burada...</p>"
                        );
                    }
                }

                _logger.LogInformation("Daily reports sent successfully");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error sending daily reports");
                throw;
            }
        }
    }
}
