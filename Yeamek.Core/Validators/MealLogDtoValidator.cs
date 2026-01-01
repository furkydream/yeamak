using FluentValidation;
using Yeamek.Core.DTOs;

namespace Yeamek.Core.Validators
{
    public class MealLogDtoValidator : AbstractValidator<MealLogDto>
    {
        public MealLogDtoValidator()
        {
            RuleFor(x => x.ClientId)
                .GreaterThan(0).WithMessage("Geçerli bir danışan seçiniz.");

            RuleFor(x => x.MealType)
                .NotEmpty().WithMessage("Öğün tipi gereklidir.")
                .MinimumLength(2).WithMessage("Öğün tipi en az 2 karakter olmalıdır.")
                .MaximumLength(100).WithMessage("Öğün tipi en fazla 100 karakter olabilir.");

            RuleFor(x => x.MealDate)
                .NotEmpty().WithMessage("Öğün tarihi gereklidir.")
                .LessThanOrEqualTo(DateTime.Now.AddHours(1)).WithMessage("Öğün tarihi gelecekte olamaz.");

            RuleFor(x => x.Description)
                .MaximumLength(1000).WithMessage("Açıklama en fazla 1000 karakter olabilir.")
                .When(x => !string.IsNullOrEmpty(x.Description));
        }
    }
}
