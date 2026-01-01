import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { dietPlanService } from '../services/dietPlanService';
import { clientService } from '../services/clientService';
import type { DietPlan } from '../types/index.ts';
import { ArrowLeft, Calendar, Target, TrendingUp, Flame, Beef, Wheat, Droplet } from 'lucide-react';

export const DietPlanPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        // Get client ID
        const clientData = await clientService.getByUserId(user.id);

        // Get diet plans
        const plans = await dietPlanService.getByClientId(clientData.id);
        const activePlan = plans.find(p => p.isActive);
        setDietPlan(activePlan || null);
      } catch (error) {
        console.error('Error fetching diet plan:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-lg text-gray-600 dark:text-gray-400">Yükleniyor...</div>
      </div>
    );
  }

  if (!dietPlan) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <header className="bg-white dark:bg-gray-800 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <button onClick={() => navigate('/client/dashboard')} className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-white">
              <ArrowLeft size={20} />
              Geri Dön
            </button>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="card text-center py-12">
            <TrendingUp className="mx-auto text-gray-400 mb-4" size={64} />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Henüz Aktif Diyet Planınız Yok</h2>
            <p className="text-gray-600 dark:text-gray-400">Diyetisyeniniz sizin için bir diyet planı oluşturduğunda burada görünecektir.</p>
          </div>
        </main>
      </div>
    );
  }

  // Calculate days remaining
  const startDate = new Date(dietPlan.startDate);
  const endDate = new Date(dietPlan.endDate);
  const today = new Date();
  const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  const daysRemaining = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const progressPercentage = Math.max(0, Math.min(100, ((totalDays - daysRemaining) / totalDays) * 100));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button onClick={() => navigate('/client/dashboard')} className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-white">
              <ArrowLeft size={20} />
              Geri Dön
            </button>
            <h1 className="text-xl font-bold text-gray-800 dark:text-white">Diyet Planım</h1>
            <div></div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Plan Header */}
        <div className="card mb-8 bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-3xl font-bold text-primary-800 mb-2">{dietPlan.name}</h2>
              <p className="text-primary-700">{dietPlan.description}</p>
            </div>
            <Target className="text-primary-600" size={48} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="flex items-center gap-3">
              <Calendar className="text-primary-600" size={24} />
              <div>
                <p className="text-sm text-primary-700">Başlangıç</p>
                <p className="font-semibold text-primary-900">{new Date(dietPlan.startDate).toLocaleDateString('tr-TR')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="text-primary-600" size={24} />
              <div>
                <p className="text-sm text-primary-700">Bitiş</p>
                <p className="font-semibold text-primary-900">{new Date(dietPlan.endDate).toLocaleDateString('tr-TR')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <TrendingUp className="text-primary-600" size={24} />
              <div>
                <p className="text-sm text-primary-700">Kalan Gün</p>
                <p className="font-semibold text-primary-900">{daysRemaining} gün</p>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-primary-700">İlerleme</span>
              <span className="text-sm font-semibold text-primary-900">{progressPercentage.toFixed(0)}%</span>
            </div>
            <div className="w-full bg-primary-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-primary-600 to-primary-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Nutrition Targets */}
        <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Günlük Hedefler</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Calories */}
          <div className="stat-card bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <div>
              <p className="text-sm font-medium text-orange-700">Kalori</p>
              <p className="text-3xl font-bold text-orange-600 mt-1">{dietPlan.targetCalories}</p>
              <p className="text-xs text-orange-500 mt-1">kcal/gün</p>
            </div>
            <Flame className="text-orange-600" size={40} />
          </div>

          {/* Protein */}
          <div className="stat-card bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <div>
              <p className="text-sm font-medium text-red-700">Protein</p>
              <p className="text-3xl font-bold text-red-600 mt-1">{dietPlan.targetProtein}g</p>
              <p className="text-xs text-red-500 mt-1">günlük</p>
            </div>
            <Beef className="text-red-600" size={40} />
          </div>

          {/* Carbs */}
          <div className="stat-card bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
            <div>
              <p className="text-sm font-medium text-amber-700">Karbonhidrat</p>
              <p className="text-3xl font-bold text-amber-600 mt-1">{dietPlan.targetCarbs}g</p>
              <p className="text-xs text-amber-500 mt-1">günlük</p>
            </div>
            <Wheat className="text-amber-600" size={40} />
          </div>

          {/* Fat */}
          <div className="stat-card bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
            <div>
              <p className="text-sm font-medium text-yellow-700">Yağ</p>
              <p className="text-3xl font-bold text-yellow-600 mt-1">{dietPlan.targetFat}g</p>
              <p className="text-xs text-yellow-500 mt-1">günlük</p>
            </div>
            <Droplet className="text-yellow-600" size={40} />
          </div>
        </div>

        {/* Recommendations */}
        <div className="card mt-8">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Öneriler</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-primary-600 mt-2"></div>
              <p className="text-gray-700 dark:text-gray-300">Günlük su tüketiminizi en az 2-3 litre olacak şekilde artırın.</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-primary-600 mt-2"></div>
              <p className="text-gray-700 dark:text-gray-300">Öğünlerinizi düzenli aralıklarla ve atlamadan tüketin.</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-primary-600 mt-2"></div>
              <p className="text-gray-700 dark:text-gray-300">Her öğün sonrası besin değerlerinizi kaydetmeyi unutmayın.</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-primary-600 mt-2"></div>
              <p className="text-gray-700 dark:text-gray-300">Diyetisyeninizle düzenli görüşmelerinizi aksatmayın.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
