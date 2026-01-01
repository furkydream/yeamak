using FluentValidation;
using Yeamek.Core.DTOs;

namespace Yeamek.Core.Validators
{
    public class MealItemDtoValidator : AbstractValidator<MealItemDto>
    {
        public MealItemDtoValidator()
        {
            RuleFor(x => x.FoodId)
                .GreaterThan(0).WithMessage("Geçerli bir besin seçiniz.");

            RuleFor(x => x.Quantity)
                .GreaterThan(0).WithMessage("Miktar 0'dan büyük olmalıdır.")
                .LessThanOrEqualTo(10000).WithMessage("Miktar 10000g'dan küçük olmalıdır.");
        }
    }
}
