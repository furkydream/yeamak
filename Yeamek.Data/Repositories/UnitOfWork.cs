using Yeamek.Core.Entities;
using Yeamek.Core.Interfaces;
using Yeamek.Data.Context;

namespace Yeamek.Data.Repositories
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly YeamakDbContext _context;

        public IRepository<User> Users { get; private set; }
        public IRepository<Dietitian> Dietitians { get; private set; }
        public IRepository<Client> Clients { get; private set; }
        public IRepository<DietPlan> DietPlans { get; private set; }
        public IRepository<Meal> Meals { get; private set; }
        public IRepository<MealItem> MealItems { get; private set; }
        public IRepository<Food> Foods { get; private set; }
        public IRepository<Appointment> Appointments { get; private set; }
        public IRepository<MealLog> MealLogs { get; private set; }
        public IRepository<MealLogItem> MealLogItems { get; private set; }

        public UnitOfWork(YeamakDbContext context)
        {
            _context = context;
            Users = new Repository<User>(_context);
            Dietitians = new Repository<Dietitian>(_context);
            Clients = new Repository<Client>(_context);
            DietPlans = new Repository<DietPlan>(_context);
            Meals = new Repository<Meal>(_context);
            MealItems = new Repository<MealItem>(_context);
            Foods = new Repository<Food>(_context);
            Appointments = new Repository<Appointment>(_context);
            MealLogs = new Repository<MealLog>(_context);
            MealLogItems = new Repository<MealLogItem>(_context);
        }

        public async Task<int> SaveChangesAsync()
        {
            return await _context.SaveChangesAsync();
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}
