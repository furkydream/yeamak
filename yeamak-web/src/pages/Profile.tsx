import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { clientService } from '../services/clientService';
import type { Client } from '../types/index.ts';
import { ArrowLeft, User, Mail, Phone, Activity, Target, Heart, AlertCircle, Save } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form fields
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [medicalConditions, setMedicalConditions] = useState('');
  const [allergies, setAllergies] = useState('');
  const [dietaryPreferences, setDietaryPreferences] = useState('');
  const [healthGoals, setHealthGoals] = useState('');

  useEffect(() => {
    const fetchClientData = async () => {
      if (!user) return;
      try {
        const clientData = await clientService.getByUserId(user.id);
        setClient(clientData);
        setHeight(clientData.height?.toString() || '');
        setWeight(clientData.weight?.toString() || '');
        setMedicalConditions(clientData.medicalConditions || '');
        setAllergies(clientData.allergies || '');
        setDietaryPreferences(clientData.dietaryPreferences || '');
        setHealthGoals(clientData.healthGoals || '');
      } catch (error) {
        console.error('Error fetching client data:', error);
        setError('Profil bilgileri yüklenemedi.');
      } finally {
        setLoading(false);
      }
    };

    fetchClientData();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!client) return;

    setSaving(true);

    try {
      await clientService.update(client.id, {
        height: parseFloat(height),
        weight: parseFloat(weight),
        medicalConditions,
        allergies,
        dietaryPreferences,
        healthGoals,
      });

      setSuccess('Profil başarıyla güncellendi!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Profil güncellenemedi.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-lg text-gray-600 dark:text-gray-400">Yükleniyor...</div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-lg text-red-600">Profil bilgileri bulunamadı.</div>
      </div>
    );
  }

  const bmi = height && weight ? (parseFloat(weight) / Math.pow(parseFloat(height) / 100, 2)).toFixed(1) : null;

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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <div className="card mb-8 bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200 animate-fade-in">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-gradient-to-br from-primary-600 to-primary-700 rounded-full flex items-center justify-center text-white text-3xl font-bold">
              {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-primary-800">{user?.firstName} {user?.lastName}</h1>
              <p className="text-primary-700 flex items-center gap-2 mt-1">
                <Mail size={16} />
                {user?.email}
              </p>
              <p className="text-primary-700 flex items-center gap-2 mt-1">
                <Phone size={16} />
                {user?.phoneNumber}
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        {height && weight && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="stat-card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <div>
                <p className="text-sm font-medium text-blue-700">Boy</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">{height}</p>
                <p className="text-xs text-blue-500 mt-1">cm</p>
              </div>
              <Activity className="text-blue-600" size={40} />
            </div>

            <div className="stat-card bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <div>
                <p className="text-sm font-medium text-green-700">Kilo</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{weight}</p>
                <p className="text-xs text-green-500 mt-1">kg</p>
              </div>
              <Activity className="text-green-600" size={40} />
            </div>

            <div className="stat-card bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
              <div>
                <p className="text-sm font-medium text-purple-700">BMI</p>
                <p className="text-3xl font-bold text-purple-600 mt-1">{bmi}</p>
                <p className="text-xs text-purple-500 mt-1">indeks</p>
              </div>
              <Activity className="text-purple-600" size={40} />
            </div>
          </div>
        )}

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="card animate-slide-up">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Profil Bilgilerini Düzenle</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                <Activity className="inline mr-2" size={18} />
                Boy (cm)
              </label>
              <input
                type="number"
                step="0.1"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="input-field"
                placeholder="170.5"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                <Activity className="inline mr-2" size={18} />
                Kilo (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="input-field"
                placeholder="70.5"
                required
              />
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                <AlertCircle className="inline mr-2" size={18} />
                Sağlık Durumu
              </label>
              <textarea
                value={medicalConditions}
                onChange={(e) => setMedicalConditions(e.target.value)}
                className="input-field min-h-[100px]"
                placeholder="Kronik hastalıklar, ilaç kullanımı vb."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                <Heart className="inline mr-2" size={18} />
                Alerjiler
              </label>
              <textarea
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                className="input-field min-h-[100px]"
                placeholder="Besin alerjileri, intoleranslar vb."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                <User className="inline mr-2" size={18} />
                Beslenme Tercihleri
              </label>
              <textarea
                value={dietaryPreferences}
                onChange={(e) => setDietaryPreferences(e.target.value)}
                className="input-field min-h-[100px]"
                placeholder="Vejetaryen, vegan, glutensiz vb."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                <Target className="inline mr-2" size={18} />
                Sağlık Hedefleri
              </label>
              <textarea
                value={healthGoals}
                onChange={(e) => setHealthGoals(e.target.value)}
                className="input-field min-h-[100px]"
                placeholder="Kilo vermek, kas kazanmak, sağlıklı yaşam vb."
              />
            </div>
          </div>

          {error && (
            <div className="mt-6 bg-red-50 text-red-600 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-6 bg-green-50 text-green-600 p-3 rounded-lg text-sm">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="btn-primary w-full mt-6 flex items-center justify-center gap-2"
          >
            <Save size={20} />
            {saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
          </button>
        </form>
      </main>
    </div>
  );
};
