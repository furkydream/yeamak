using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace Yeamak.API.Hubs
{
    [Authorize]
    public class ChatHub : Hub
    {
        // Broadcast message to all clients (for demo purposes)
        public async Task SendMessage(string sender, string message)
        {
            // Broadcast to all connected clients
            await Clients.All.SendAsync("ReceiveMessage", sender, message, DateTime.UtcNow.ToString("o"));
        }

        // Send message to specific user
        public async Task SendPrivateMessage(string receiverId, string message)
        {
            var senderId = Context.UserIdentifier ?? Context.User?.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier")?.Value;
            var senderName = Context.User?.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name")?.Value ?? "Unknown";

            // Send to specific user
            await Clients.User(receiverId).SendAsync("ReceiveMessage", senderId, senderName, message, DateTime.UtcNow.ToString("o"));

            // Also send back to sender for confirmation
            await Clients.Caller.SendAsync("MessageSent", receiverId, message, DateTime.UtcNow.ToString("o"));
        }

        public async Task JoinRoom(string roomId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, roomId);
            await Clients.Group(roomId).SendAsync("UserJoined", Context.User?.Identity?.Name);
        }

        public async Task LeaveRoom(string roomId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, roomId);
            await Clients.Group(roomId).SendAsync("UserLeft", Context.User?.Identity?.Name);
        }

        public async Task SendMessageToRoom(string roomId, string message)
        {
            var senderName = Context.User?.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name")?.Value ?? "Unknown";
            await Clients.Group(roomId).SendAsync("ReceiveRoomMessage", senderName, message, DateTime.UtcNow.ToString("o"));
        }

        public override async Task OnConnectedAsync()
        {
            var userName = Context.User?.Identity?.Name ?? "Anonymous";
            Console.WriteLine($"[SignalR] User connected: {userName}");
            await base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(Exception? exception)
        {
            var userName = Context.User?.Identity?.Name ?? "Anonymous";
            Console.WriteLine($"[SignalR] User disconnected: {userName}");
            await base.OnDisconnectedAsync(exception);
        }
    }
}
