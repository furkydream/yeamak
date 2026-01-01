import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { dietPlanService } from '../services/dietPlanService';
import { clientService } from '../services/clientService';
import type { Client } from '../types/index.ts';
import { ArrowLeft, Calendar, Target, TrendingUp, Apple } from 'lucide-react';

export const CreateDietPlan: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const clientIdParam = searchParams.get('clientId');

  const [clientId] = useState<number | null>(clientIdParam ? parseInt(clientIdParam) : null);
  const [client, setClient] = useState<Client | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [targetCalories, setTargetCalories] = useState('');
  const [targetProtein, setTargetProtein] = useState('');
  const [targetCarbs, setTargetCarbs] = useState('');
  const [targetFat, setTargetFat] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchClient = async () => {
      if (!clientId) return;
      try {
        const clientData = await clientService.getById(clientId);
        setClient(clientData);

        // Auto-calculate macros based on common ratios for weight loss
        if (clientData.weight && clientData.height) {
          const bmi = clientData.weight / Math.pow(clientData.height / 100, 2);
          let calories = 2000; // Default

          if (bmi > 25) {
            // Weight loss
            calories = Math.round(clientData.weight * 25);
          } else if (bmi < 18.5) {
            // Weight gain
            calories = Math.round(clientData.weight * 35);
          } else {
            // Maintenance
            calories = Math.round(clientData.weight * 30);
          }

          setTargetCalories(calories.toString());
          // 40% carbs, 30% protein, 30% fat
          setTargetProtein(Math.round((calories * 0.3) / 4).toString());
          setTargetCarbs(Math.round((calories * 0.4) / 4).toString());
          setTargetFat(Math.round((calories * 0.3) / 9).toString());
        }
      } catch (error) {
        console.error('Error fetching client:', error);
      }
    };

    fetchClient();
  }, [clientId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!clientId) {
      setError('Lütfen bir danışan seçin.');
      return;
    }

    setLoading(true);

    try {
      await dietPlanService.create({
        clientId,
        name,
        description,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        targetCalories: parseFloat(targetCalories),
        targetProtein: parseFloat(targetProtein),
        targetCarbs: parseFloat(targetCarbs),
        targetFat: parseFloat(targetFat),
      });

      navigate('/dietitian/clients');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Diyet planı oluşturulamadı.');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button onClick={() => navigate('/dietitian/clients')} className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-white">
            <ArrowLeft size={20} />
            Geri Dön
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card animate-scale-in">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full mb-4">
              <Apple className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Yeni Diyet Planı Oluştur</h1>
            {client && (
              <p className="text-gray-600 dark:text-gray-400">
                <strong>{client.firstName} {client.lastName}</strong> için plan hazırlayın
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Plan Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                  <Target className="inline mr-2" size={18} />
                  Plan Adı
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  placeholder="Örn: Kilo Verme Planı"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                  <Calendar className="inline mr-2" size={18} />
                  Başlangıç Tarihi
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  min={today}
                  className="input-field"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                  Açıklama
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-field min-h-[100px]"
                  placeholder="Planın genel açıklaması, hedefler ve önemli notlar"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                  <Calendar className="inline mr-2" size={18} />
                  Bitiş Tarihi
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate || today}
                  className="input-field"
                  required
                />
              </div>
            </div>

            {/* Macro Targets */}
            <div className="border-t pt-6">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <TrendingUp className="text-primary-600" size={24} />
                Günlük Hedefler
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                    Hedef Kalori (kcal)
                  </label>
                  <input
                    type="number"
                    value={targetCalories}
                    onChange={(e) => setTargetCalories(e.target.value)}
                    className="input-field"
                    placeholder="2000"
                    min="1000"
                    max="5000"
                    required
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Günlük kalori hedefi</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                    Protein (g)
                  </label>
                  <input
                    type="number"
                    value={targetProtein}
                    onChange={(e) => setTargetProtein(e.target.value)}
                    className="input-field"
                    placeholder="150"
                    min="0"
                    max="500"
                    required
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Günlük protein hedefi</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                    Karbonhidrat (g)
                  </label>
                  <input
                    type="number"
                    value={targetCarbs}
                    onChange={(e) => setTargetCarbs(e.target.value)}
                    className="input-field"
                    placeholder="200"
                    min="0"
                    max="800"
                    required
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Günlük karbonhidrat hedefi</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                    Yağ (g)
                  </label>
                  <input
                    type="number"
                    value={targetFat}
                    onChange={(e) => setTargetFat(e.target.value)}
                    className="input-field"
                    placeholder="67"
                    min="0"
                    max="300"
                    required
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Günlük yağ hedefi</p>
                </div>
              </div>

              {/* Macro Summary */}
              {targetCalories && targetProtein && targetCarbs && targetFat && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">Makro Dağılımı</h4>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-blue-700">Protein</p>
                      <p className="font-bold text-blue-900">
                        {Math.round((parseFloat(targetProtein) * 4 / parseFloat(targetCalories)) * 100)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-blue-700">Karbonhidrat</p>
                      <p className="font-bold text-blue-900">
                        {Math.round((parseFloat(targetCarbs) * 4 / parseFloat(targetCalories)) * 100)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-blue-700">Yağ</p>
                      <p className="font-bold text-blue-900">
                        {Math.round((parseFloat(targetFat) * 9 / parseFloat(targetCalories)) * 100)}%
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/dietitian/clients')}
                className="btn-secondary flex-1"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1"
              >
                {loading ? 'Oluşturuluyor...' : 'Planı Oluştur'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
