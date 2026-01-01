import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { mealLogService } from '../services/mealLogService';
import { clientService } from '../services/clientService';
import type { MealLog } from '../types/index.ts';
import { Plus, Calendar, Trash2, Eye, ArrowLeft } from 'lucide-react';

export const MealLogs: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mealLogs, setMealLogs] = useState<MealLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  useEffect(() => {
    loadClientAndMealLogs();
  }, [selectedDate]);

  const loadClientAndMealLogs = async () => {
    if (!user) return;

    try {
      setLoading(true);
      // Get client info first
      const client = await clientService.getByUserId(user.id);

      // Load meal logs for today
      const startDate = selectedDate + 'T00:00:00';
      const endDate = selectedDate + 'T23:59:59';

      const logs = await mealLogService.getByDateRange(
        client.id,
        startDate,
        endDate
      );
      setMealLogs(logs);
    } catch (error) {
      console.error('Error loading meal logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bu öğün kaydını silmek istediğinizden emin misiniz?')) return;

    try {
      await mealLogService.delete(id);
      setMealLogs(mealLogs.filter((log) => log.id !== id));
    } catch (error) {
      console.error('Error deleting meal log:', error);
      alert('Öğün kaydı silinirken bir hata oluştu.');
    }
  };

  const getTotalNutrition = () => {
    return mealLogs.reduce(
      (total, log) => ({
        calories: total.calories + log.totalCalories,
        protein: total.protein + log.totalProtein,
        carbs: total.carbs + log.totalCarbs,
        fat: total.fat + log.totalFat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  };

  const totals = getTotalNutrition();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/client/dashboard')}
                className="btn-secondary flex items-center gap-2"
              >
                <ArrowLeft size={18} />
                Geri
              </button>
              <h1 className="text-2xl font-bold text-primary-600">Öğün Kayıtlarım</h1>
            </div>
            <button
              onClick={() => navigate('/client/meal-logs/add')}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={20} />
              Yeni Öğün Ekle
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Date Selector */}
        <div className="card mb-6">
          <div className="flex items-center gap-4">
            <Calendar className="text-primary-600" size={24} />
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                Tarih Seçin
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input-field max-w-xs"
              />
            </div>
          </div>
        </div>

        {/* Daily Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="card bg-primary-50 border-2 border-primary-200">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Toplam Kalori</p>
            <p className="text-2xl font-bold text-primary-600">
              {totals.calories.toFixed(0)} kcal
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Protein</p>
            <p className="text-xl font-bold text-gray-800 dark:text-white">
              {totals.protein.toFixed(1)}g
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Karbonhidrat</p>
            <p className="text-xl font-bold text-gray-800 dark:text-white">
              {totals.carbs.toFixed(1)}g
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Yağ</p>
            <p className="text-xl font-bold text-gray-800 dark:text-white">
              {totals.fat.toFixed(1)}g
            </p>
          </div>
        </div>

        {/* Meal Logs List */}
        {loading ? (
          <div className="card text-center py-12">
            <p className="text-gray-600 dark:text-gray-400">Yükleniyor...</p>
          </div>
        ) : mealLogs.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Bu tarih için henüz öğün kaydı bulunmuyor.
            </p>
            <button
              onClick={() => navigate('/client/meal-logs/add')}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus size={20} />
              İlk Öğünü Ekle
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {mealLogs.map((log) => (
              <div key={log.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      {log.mealType}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(log.mealDate).toLocaleTimeString('tr-TR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                    {log.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{log.description}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/client/meal-logs/${log.id}`)}
                      className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      title="Detayları Gör"
                    >
                      <Eye size={20} />
                    </button>
                    <button
                      onClick={() => handleDelete(log.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Sil"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>

                {/* Nutrition Info */}
                <div className="grid grid-cols-4 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Kalori</p>
                    <p className="font-semibold text-primary-600">
                      {log.totalCalories.toFixed(0)} kcal
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Protein</p>
                    <p className="font-semibold">{log.totalProtein.toFixed(1)}g</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Karbonhidrat</p>
                    <p className="font-semibold">{log.totalCarbs.toFixed(1)}g</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Yağ</p>
                    <p className="font-semibold">{log.totalFat.toFixed(1)}g</p>
                  </div>
                </div>

                {/* Food Items */}
                {log.mealLogItems.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Besinler:</p>
                    <ul className="space-y-1">
                      {log.mealLogItems.map((item) => (
                        <li key={item.id} className="text-sm text-gray-600 dark:text-gray-400">
                          • {item.foodName} ({item.quantity}g)
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Photos */}
                {log.photoUrls && log.photoUrls.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Fotoğraflar:</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {log.photoUrls.map((photoUrl, index) => (
                        <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 group">
                          <img
                            src={`http://localhost:5219${photoUrl}`}
                            alt={`Öğün fotoğrafı ${index + 1}`}
                            className="w-full h-full object-cover transition-transform group-hover:scale-110"
                            onError={(e) => {
                              e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2U1ZTdlYiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5Y2E4YjMiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5Gb3Rv8J+TtyDDh8Wfa7C8oy9zdmc+';
                            }}
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
