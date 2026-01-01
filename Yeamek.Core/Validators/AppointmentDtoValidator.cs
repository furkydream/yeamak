using FluentValidation;
using Yeamek.Core.DTOs;

namespace Yeamek.Core.Validators
{
    public class AppointmentDtoValidator : AbstractValidator<AppointmentDto>
    {
        public AppointmentDtoValidator()
        {
            RuleFor(x => x.DietitianId)
                .GreaterThan(0).WithMessage("Geçerli bir diyetisyen seçiniz.");

            RuleFor(x => x.ClientId)
                .GreaterThan(0).WithMessage("Geçerli bir danışan seçiniz.");

            RuleFor(x => x.AppointmentDate)
                .NotEmpty().WithMessage("Randevu tarihi gereklidir.")
                .GreaterThan(DateTime.Now.AddHours(-1)).WithMessage("Randevu tarihi geçmiş bir tarih olamaz.");

            RuleFor(x => x.Duration)
                .NotEmpty().WithMessage("Randevu süresi gereklidir.")
                .GreaterThan(TimeSpan.FromMinutes(15)).WithMessage("Randevu süresi en az 15 dakika olmalıdır.")
                .LessThanOrEqualTo(TimeSpan.FromHours(4)).WithMessage("Randevu süresi en fazla 4 saat olabilir.");

            RuleFor(x => x.Status)
                .NotEmpty().WithMessage("Durum gereklidir.")
                .Must(status => new[] { "Scheduled", "Completed", "Cancelled", "NoShow" }.Contains(status))
                .WithMessage("Durum 'Scheduled', 'Completed', 'Cancelled' veya 'NoShow' olmalıdır.");

            RuleFor(x => x.Notes)
                .MaximumLength(1000).WithMessage("Notlar en fazla 1000 karakter olabilir.")
                .When(x => !string.IsNullOrEmpty(x.Notes));

            RuleFor(x => x.MeetingLink)
                .MaximumLength(500).WithMessage("Toplantı linki en fazla 500 karakter olabilir.")
                .When(x => !string.IsNullOrEmpty(x.MeetingLink));
        }
    }
}
