import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogOut, Apple, Calendar, User, BarChart3, MessageCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { NotificationDropdown } from '../components/NotificationDropdown';
import { ThemeToggle } from '../components/ThemeToggle';
import { dietPlanService } from '../services/dietPlanService';
import { appointmentService } from '../services/appointmentService';
import { mealLogService } from '../services/mealLogService';
import { weightLogService } from '../services/weightLogService';
import { clientService } from '../services/clientService';
import type { DietPlan, Appointment, MealLog } from '../types/index.ts';
import type { WeightLog } from '../services/weightLogService';

export const ClientDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activePlan, setActivePlan] = useState<DietPlan | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [recentMeals, setRecentMeals] = useState<MealLog[]>([]);
  const [todayCalories, setTodayCalories] = useState(0);
  const [latestWeight, setLatestWeight] = useState<number | null>(null);
  const [weeklyCalories, setWeeklyCalories] = useState<{date: string, calories: number}[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        const clientData = await clientService.getByUserId(user.id);

        // Fetch diet plan
        try {
          const plans = await dietPlanService.getByClientId(clientData.id);
          const active = plans.find(p => p.isActive);
          setActivePlan(active || null);
        } catch (error) {
          console.error('Error fetching diet plan:', error);
        }

        // Fetch appointments
        try {
          const appts = await appointmentService.getByClientId(clientData.id);
          const upcoming = appts.filter(a => new Date(a.appointmentDate) >= new Date());
          setAppointments(upcoming.slice(0, 3));
        } catch (error) {
          console.error('Error fetching appointments:', error);
        }

        // Fetch today's meals and weekly calories
        try {
          const today = new Date();
          const todayStr = today.toISOString().split('T')[0];
          const startDate = todayStr + 'T00:00:00';
          const endDate = todayStr + 'T23:59:59';
          const meals = await mealLogService.getByDateRange(clientData.id, startDate, endDate);
          setRecentMeals(meals.slice(0, 5));

          // Calculate today's calories
          const totalCal = meals.reduce((sum, meal) => sum + meal.totalCalories, 0);
          setTodayCalories(totalCal);

          // Fetch last 7 days calories
          const weeklyData: {date: string, calories: number}[] = [];
          for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dayStart = dateStr + 'T00:00:00';
            const dayEnd = dateStr + 'T23:59:59';

            try {
              const dayMeals = await mealLogService.getByDateRange(clientData.id, dayStart, dayEnd);
              const dayCal = dayMeals.reduce((sum, meal) => sum + meal.totalCalories, 0);
              weeklyData.push({
                date: date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
                calories: dayCal
              });
            } catch (error) {
              weeklyData.push({
                date: date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
                calories: 0
              });
            }
          }
          setWeeklyCalories(weeklyData);
        } catch (error) {
          console.error('Error fetching meals:', error);
        }

        // Fetch latest weight
        try {
          const weightLogs = await weightLogService.getByClientId(clientData.id);
          if (weightLogs.length > 0) {
            const latest = weightLogs.sort((a, b) =>
              new Date(b.logDate).getTime() - new Date(a.logDate).getTime()
            )[0];
            setLatestWeight(latest.weight);
          }
        } catch (error) {
          console.error('Error fetching weight:', error);
        }
      } catch (error) {
        console.error('Error fetching client data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-lg text-gray-600 dark:text-gray-400">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-primary-600">Yeamak</h1>
            <div className="flex items-center gap-4">
              <span className="text-gray-700 dark:text-gray-300">
                Hoş geldin, <strong>{user?.firstName}</strong>
              </span>
              <ThemeToggle />
              <NotificationDropdown />
              <button onClick={handleLogout} className="btn-secondary flex items-center gap-2">
                <LogOut size={18} />
                Çıkış
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-fade-in">
          {/* Stats Cards */}
          <div className="stat-card bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200">
            <div>
              <p className="text-sm font-medium text-primary-700">Bugün</p>
              <p className="text-3xl font-bold text-primary-600 mt-1">{todayCalories}</p>
              <p className="text-xs text-primary-500 mt-1">
                {activePlan ? `${activePlan.targetCalories - todayCalories > 0 ? '-' : '+'}${Math.abs(activePlan.targetCalories - todayCalories)} hedeften` : 'kalori'}
              </p>
            </div>
            <Apple className="text-primary-600" size={40} />
          </div>

          <div className="stat-card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div>
              <p className="text-sm font-medium text-blue-700">Hedef</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">
                {activePlan?.targetCalories || '-'}
              </p>
              <p className="text-xs text-blue-500 mt-1">günlük kalori</p>
            </div>
            <BarChart3 className="text-blue-600" size={40} />
          </div>

          <div className="stat-card bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
            <div>
              <p className="text-sm font-medium text-amber-700">Randevular</p>
              <p className="text-3xl font-bold text-amber-600 mt-1">{appointments.length}</p>
              <p className="text-xs text-amber-500 mt-1">yaklaşan</p>
            </div>
            <Calendar className="text-amber-600" size={40} />
          </div>

          <div className="stat-card bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div>
              <p className="text-sm font-medium text-purple-700">Kilom</p>
              <p className="text-3xl font-bold text-purple-600 mt-1">
                {latestWeight ? `${latestWeight}` : '-'}
              </p>
              <p className="text-xs text-purple-500 mt-1">kg</p>
            </div>
            <User className="text-purple-600" size={40} />
          </div>
        </div>

        {/* Quick Actions */}
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Hızlı Erişim</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div
            onClick={() => navigate('/client/meal-logs')}
            className="action-card bg-gradient-to-br from-green-50 to-green-100"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-green-700 mb-2">Öğün Kaydet</h3>
                <p className="text-green-600 text-sm">Bugünkü öğünlerinizi kaydedin ve besin değerlerini takip edin</p>
              </div>
              <Apple className="text-green-600" size={32} />
            </div>
          </div>

          <div
            onClick={() => navigate('/client/diet-plan')}
            className="action-card bg-gradient-to-br from-blue-50 to-blue-100"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-blue-700 mb-2">Diyet Planım</h3>
                <p className="text-blue-600 text-sm">Aktif diyet planınızı görüntüleyin ve ilerlemenizi izleyin</p>
              </div>
              <BarChart3 className="text-blue-600" size={32} />
            </div>
          </div>

          <div
            onClick={() => navigate('/client/appointments')}
            className="action-card bg-gradient-to-br from-purple-50 to-purple-100"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-purple-700 mb-2">Randevular</h3>
                <p className="text-purple-600 text-sm">Randevularınızı görüntüleyin ve yeni randevu oluşturun</p>
              </div>
              <Calendar className="text-purple-600" size={32} />
            </div>
          </div>
        </div>

        {/* Additional Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div
            onClick={() => navigate('/client/profile')}
            className="action-card bg-gradient-to-br from-indigo-50 to-indigo-100"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-indigo-700 mb-2">Profilim</h3>
                <p className="text-indigo-600 text-sm">Profil bilgilerinizi görüntüleyin ve düzenleyin</p>
              </div>
              <User className="text-indigo-600" size={32} />
            </div>
          </div>

          <div
            onClick={() => navigate('/client/progress')}
            className="action-card bg-gradient-to-br from-pink-50 to-pink-100"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-pink-700 mb-2">İlerleme</h3>
                <p className="text-pink-600 text-sm">Kilo takibi ve istatistiklerinizi inceleyin</p>
              </div>
              <BarChart3 className="text-pink-600" size={32} />
            </div>
          </div>

          <div
            onClick={() => navigate('/client/messages')}
            className="action-card bg-gradient-to-br from-teal-50 to-teal-100"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-teal-700 mb-2">Mesajlar</h3>
                <p className="text-teal-600 text-sm">Diyetisyeninizle mesajlaşın</p>
              </div>
              <MessageCircle className="text-teal-600" size={32} />
            </div>
          </div>
        </div>

        {/* Weekly Calorie Chart */}
        {weeklyCalories.length > 0 && (
          <div className="card mt-8">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <BarChart3 className="text-primary-600" size={24} />
              Haftalık Kalori Takibi
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyCalories}>
                  <defs>
                    <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="date"
                    stroke="#6b7280"
                    style={{ fontSize: '0.875rem' }}
                  />
                  <YAxis
                    stroke="#6b7280"
                    style={{ fontSize: '0.875rem' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    }}
                    formatter={(value: number) => [`${value} kcal`, 'Kalori']}
                  />
                  <Area
                    type="monotone"
                    dataKey="calories"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorCalories)"
                  />
                  {activePlan && (
                    <Area
                      type="monotone"
                      dataKey={() => activePlan.targetCalories}
                      stroke="#10b981"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      fillOpacity={0}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
            {activePlan && (
              <p className="text-sm text-gray-500 mt-4 text-center">
                <span className="inline-block w-3 h-3 bg-purple-600 rounded-full mr-2"></span>
                Günlük Alınan Kalori
                <span className="inline-block w-8 h-0.5 bg-green-500 mx-2" style={{verticalAlign: 'middle'}}></span>
                Hedef ({activePlan.targetCalories} kcal)
              </p>
            )}
          </div>
        )}

        {/* Recent Meals */}
        <div className="card mt-8">
          <h2 className="text-xl font-semibold mb-4">Bugünün Öğünleri</h2>
          {recentMeals.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400">Henüz bugün için öğün kaydı bulunmuyor.</p>
          ) : (
            <div className="space-y-3">
              {recentMeals.map(meal => (
                <div key={meal.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-white">{meal.mealType}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(meal.mealDate).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-primary-600">{meal.totalCalories} kcal</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      P: {meal.totalProtein}g | K: {meal.totalCarbs}g | Y: {meal.totalFat}g
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
