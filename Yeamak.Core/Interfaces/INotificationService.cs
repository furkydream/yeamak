using Yeamak.Core.DTOs;

namespace Yeamak.Core.Interfaces;

public interface INotificationService
{
    Task<List<NotificationDto>> GetByUserIdAsync(int userId);
    Task<List<NotificationDto>> GetUnreadByUserIdAsync(int userId);
    Task<NotificationDto> CreateAsync(CreateNotificationDto dto);
    Task MarkAsReadAsync(int notificationId);
    Task MarkAllAsReadAsync(int userId);
    Task DeleteAsync(int notificationId);
}
