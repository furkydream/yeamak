using Yeamek.Core.Entities;

namespace Yeamek.Core.Interfaces
{
    public interface IUnitOfWork : IDisposable
    {
        IRepository<User> Users { get; }
        IRepository<Dietitian> Dietitians { get; }
        IRepository<Client> Clients { get; }
        IRepository<DietPlan> DietPlans { get; }
        IRepository<Meal> Meals { get; }
        IRepository<MealItem> MealItems { get; }
        IRepository<Food> Foods { get; }
        IRepository<Appointment> Appointments { get; }
        IRepository<MealLog> MealLogs { get; }
        IRepository<MealLogItem> MealLogItems { get; }

        Task<int> SaveChangesAsync();
    }
}
