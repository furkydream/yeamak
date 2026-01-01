using FluentValidation;
using Yeamek.Core.DTOs;

namespace Yeamek.Core.Validators
{
    public class ClientDtoValidator : AbstractValidator<ClientDto>
    {
        public ClientDtoValidator()
        {
            RuleFor(x => x.Height)
                .GreaterThan(0).WithMessage("Boy 0'dan büyük olmalıdır.")
                .LessThanOrEqualTo(300).WithMessage("Boy 300 cm'den küçük olmalıdır.")
                .When(x => x.Height > 0);

            RuleFor(x => x.Weight)
                .GreaterThan(0).WithMessage("Kilo 0'dan büyük olmalıdır.")
                .LessThanOrEqualTo(500).WithMessage("Kilo 500 kg'dan küçük olmalıdır.")
                .When(x => x.Weight > 0);

            RuleFor(x => x.MedicalConditions)
                .MaximumLength(1000).WithMessage("Sağlık durumu en fazla 1000 karakter olabilir.")
                .When(x => !string.IsNullOrEmpty(x.MedicalConditions));

            RuleFor(x => x.Allergies)
                .MaximumLength(500).WithMessage("Alerjiler en fazla 500 karakter olabilir.")
                .When(x => !string.IsNullOrEmpty(x.Allergies));

            RuleFor(x => x.DietaryPreferences)
                .MaximumLength(500).WithMessage("Diyet tercihleri en fazla 500 karakter olabilir.")
                .When(x => !string.IsNullOrEmpty(x.DietaryPreferences));

            RuleFor(x => x.HealthGoals)
                .MaximumLength(500).WithMessage("Sağlık hedefleri en fazla 500 karakter olabilir.")
                .When(x => !string.IsNullOrEmpty(x.HealthGoals));
        }
    }
}
