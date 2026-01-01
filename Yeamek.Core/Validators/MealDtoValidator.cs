using FluentValidation;
using Yeamek.Core.DTOs;

namespace Yeamek.Core.Validators
{
    public class MealDtoValidator : AbstractValidator<MealDto>
    {
        public MealDtoValidator()
        {
            RuleFor(x => x.DietPlanId)
                .GreaterThan(0).WithMessage("Geçerli bir diyet planı seçiniz.");

            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Öğün adı gereklidir.")
                .MinimumLength(2).WithMessage("Öğün adı en az 2 karakter olmalıdır.")
                .MaximumLength(200).WithMessage("Öğün adı en fazla 200 karakter olabilir.");

            RuleFor(x => x.MealTime)
                .NotEmpty().WithMessage("Öğün zamanı gereklidir.")
                .LessThan(TimeSpan.FromHours(24)).WithMessage("Öğün zamanı 24 saatten küçük olmalıdır.");

            RuleFor(x => x.Notes)
                .MaximumLength(1000).WithMessage("Notlar en fazla 1000 karakter olabilir.")
                .When(x => !string.IsNullOrEmpty(x.Notes));
        }
    }
}
