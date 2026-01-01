using FluentValidation;
using Yeamek.Core.DTOs;

namespace Yeamek.Core.Validators
{
    public class DietPlanDtoValidator : AbstractValidator<DietPlanDto>
    {
        public DietPlanDtoValidator()
        {
            RuleFor(x => x.ClientId)
                .GreaterThan(0).WithMessage("Geçerli bir danışan seçiniz.");

            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Plan adı gereklidir.")
                .MinimumLength(3).WithMessage("Plan adı en az 3 karakter olmalıdır.")
                .MaximumLength(200).WithMessage("Plan adı en fazla 200 karakter olabilir.");

            RuleFor(x => x.StartDate)
                .NotEmpty().WithMessage("Başlangıç tarihi gereklidir.");

            RuleFor(x => x.EndDate)
                .NotEmpty().WithMessage("Bitiş tarihi gereklidir.")
                .GreaterThan(x => x.StartDate).WithMessage("Bitiş tarihi başlangıç tarihinden sonra olmalıdır.");

            RuleFor(x => x.TargetCalories)
                .GreaterThan(0).WithMessage("Hedef kalori 0'dan büyük olmalıdır.")
                .LessThanOrEqualTo(10000).WithMessage("Hedef kalori 10000'den küçük olmalıdır.")
                .When(x => x.TargetCalories > 0);

            RuleFor(x => x.TargetProtein)
                .GreaterThan(0).WithMessage("Hedef protein 0'dan büyük olmalıdır.")
                .LessThanOrEqualTo(1000).WithMessage("Hedef protein 1000g'dan küçük olmalıdır.")
                .When(x => x.TargetProtein > 0);

            RuleFor(x => x.TargetCarbs)
                .GreaterThan(0).WithMessage("Hedef karbonhidrat 0'dan büyük olmalıdır.")
                .LessThanOrEqualTo(2000).WithMessage("Hedef karbonhidrat 2000g'dan küçük olmalıdır.")
                .When(x => x.TargetCarbs > 0);

            RuleFor(x => x.TargetFat)
                .GreaterThan(0).WithMessage("Hedef yağ 0'dan büyük olmalıdır.")
                .LessThanOrEqualTo(500).WithMessage("Hedef yağ 500g'dan küçük olmalıdır.")
                .When(x => x.TargetFat > 0);

            RuleFor(x => x.Description)
                .MaximumLength(1000).WithMessage("Açıklama en fazla 1000 karakter olabilir.")
                .When(x => !string.IsNullOrEmpty(x.Description));
        }
    }
}
