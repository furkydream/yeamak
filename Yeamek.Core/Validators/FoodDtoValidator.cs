using FluentValidation;
using Yeamek.Core.DTOs;

namespace Yeamek.Core.Validators
{
    public class FoodDtoValidator : AbstractValidator<FoodDto>
    {
        public FoodDtoValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Besin adı gereklidir.")
                .MinimumLength(2).WithMessage("Besin adı en az 2 karakter olmalıdır.")
                .MaximumLength(200).WithMessage("Besin adı en fazla 200 karakter olabilir.");

            RuleFor(x => x.Category)
                .NotEmpty().WithMessage("Kategori gereklidir.")
                .MaximumLength(100).WithMessage("Kategori en fazla 100 karakter olabilir.");

            RuleFor(x => x.Calories)
                .GreaterThanOrEqualTo(0).WithMessage("Kalori negatif olamaz.")
                .LessThanOrEqualTo(1000).WithMessage("Kalori 1000'den küçük olmalıdır (100g için).");

            RuleFor(x => x.Protein)
                .GreaterThanOrEqualTo(0).WithMessage("Protein negatif olamaz.")
                .LessThanOrEqualTo(100).WithMessage("Protein 100g'dan küçük olmalıdır.");

            RuleFor(x => x.Carbohydrates)
                .GreaterThanOrEqualTo(0).WithMessage("Karbonhidrat negatif olamaz.")
                .LessThanOrEqualTo(100).WithMessage("Karbonhidrat 100g'dan küçük olmalıdır.");

            RuleFor(x => x.Fat)
                .GreaterThanOrEqualTo(0).WithMessage("Yağ negatif olamaz.")
                .LessThanOrEqualTo(100).WithMessage("Yağ 100g'dan küçük olmalıdır.");

            RuleFor(x => x.Fiber)
                .GreaterThanOrEqualTo(0).WithMessage("Lif negatif olamaz.")
                .LessThanOrEqualTo(100).WithMessage("Lif 100g'dan küçük olmalıdır.");

            RuleFor(x => x.Sugar)
                .GreaterThanOrEqualTo(0).WithMessage("Şeker negatif olamaz.")
                .LessThanOrEqualTo(100).WithMessage("Şeker 100g'dan küçük olmalıdır.");

            RuleFor(x => x.Description)
                .MaximumLength(500).WithMessage("Açıklama en fazla 500 karakter olabilir.")
                .When(x => !string.IsNullOrEmpty(x.Description));
        }
    }
}
