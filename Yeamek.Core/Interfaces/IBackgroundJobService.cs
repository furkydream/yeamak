namespace Yeamek.Core.Interfaces
{
    public interface IBackgroundJobService
    {
        void ScheduleAppointmentReminder(int appointmentId, DateTime appointmentDate);
        void SendDailyReports();
    }
}
