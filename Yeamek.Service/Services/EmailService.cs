using MailKit.Net.Smtp;
using Microsoft.Extensions.Configuration;
using MimeKit;
using Yeamek.Core.Interfaces;

namespace Yeamek.Service.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;

        public EmailService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task SendEmailAsync(string toEmail, string subject, string body)
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(
                _configuration["Email:FromName"],
                _configuration["Email:FromAddress"]
            ));
            message.To.Add(MailboxAddress.Parse(toEmail));
            message.Subject = subject;

            var bodyBuilder = new BodyBuilder
            {
                HtmlBody = body
            };
            message.Body = bodyBuilder.ToMessageBody();

            using var client = new SmtpClient();

            // Only connect if SMTP is configured
            var smtpServer = _configuration["Email:SmtpServer"];
            if (string.IsNullOrEmpty(smtpServer))
            {
                // Log that email is not configured but don't throw
                Console.WriteLine($"[Email] Would send to {toEmail}: {subject}");
                return;
            }

            await client.ConnectAsync(
                smtpServer,
                int.Parse(_configuration["Email:SmtpPort"] ?? "587"),
                MailKit.Security.SecureSocketOptions.StartTls
            );

            await client.AuthenticateAsync(
                _configuration["Email:Username"],
                _configuration["Email:Password"]
            );

            await client.SendAsync(message);
            await client.DisconnectAsync(true);
        }

        public async Task SendAppointmentReminderAsync(string toEmail, string clientName, DateTime appointmentDate)
        {
            var subject = "Randevu Hatırlatma - Yeamak";
            var body = $@"
                <html>
                <body>
                    <h2>Merhaba {clientName},</h2>
                    <p>Bu bir randevu hatırlatmasıdır.</p>
                    <p><strong>Randevu Tarihi:</strong> {appointmentDate:dd MMMM yyyy HH:mm}</p>
                    <p>Görüşmek üzere!</p>
                    <br/>
                    <p>Yeamak Ekibi</p>
                </body>
                </html>
            ";

            await SendEmailAsync(toEmail, subject, body);
        }

        public async Task SendWelcomeEmailAsync(string toEmail, string userName)
        {
            var subject = "Hoş Geldiniz - Yeamak";
            var body = $@"
                <html>
                <body>
                    <h2>Merhaba {userName},</h2>
                    <p>Yeamak ailesine hoş geldiniz!</p>
                    <p>Sağlıklı beslenme yolculuğunuzda size rehberlik etmekten mutluluk duyacağız.</p>
                    <br/>
                    <p>İyi günler dileriz,</p>
                    <p>Yeamak Ekibi</p>
                </body>
                </html>
            ";

            await SendEmailAsync(toEmail, subject, body);
        }
    }
}
