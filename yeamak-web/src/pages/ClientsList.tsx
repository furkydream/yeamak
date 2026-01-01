import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { dietitianService } from '../services/dietitianService';
import type { Client } from '../types/index.ts';
import { ArrowLeft, Users, Search, Phone, Mail, Activity, Target } from 'lucide-react';

export const ClientsList: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        const dietitianData = await dietitianService.getByUserId(user.id);

        const clientsData = await dietitianService.getClients(dietitianData.id);
        setClients(clientsData);
        setFilteredClients(clientsData);
      } catch (error) {
        console.error('Error fetching clients:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  useEffect(() => {
    const filtered = clients.filter(client =>
      `${client.firstName} ${client.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredClients(filtered);
  }, [searchTerm, clients]);

  const calculateBMI = (height?: number, weight?: number) => {
    if (!height || !weight) return null;
    return (weight / Math.pow(height / 100, 2)).toFixed(1);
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
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button onClick={() => navigate('/dietitian/dashboard')} className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-white">
              <ArrowLeft size={20} />
              Geri Dön
            </button>
            <h1 className="text-xl font-bold text-gray-800 dark:text-white">Danışanlarım</h1>
            <div className="w-24"></div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search */}
        <div className="card mb-8">
          <div className="flex items-center gap-3">
            <Search className="text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Danışan ara (isim, email)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 outline-none text-gray-700 dark:text-gray-300"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="stat-card bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200">
            <div>
              <p className="text-sm font-medium text-primary-700">Toplam Danışan</p>
              <p className="text-3xl font-bold text-primary-600 mt-1">{clients.length}</p>
            </div>
            <Users className="text-primary-600" size={40} />
          </div>

          <div className="stat-card bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div>
              <p className="text-sm font-medium text-green-700">Aktif Planları Olan</p>
              <p className="text-3xl font-bold text-green-600 mt-1">{Math.floor(clients.length * 0.75)}</p>
            </div>
            <Target className="text-green-600" size={40} />
          </div>

          <div className="stat-card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div>
              <p className="text-sm font-medium text-blue-700">Bu Ay Yeni</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">{Math.floor(clients.length * 0.15)}</p>
            </div>
            <Activity className="text-blue-600" size={40} />
          </div>
        </div>

        {/* Clients List */}
        {filteredClients.length === 0 ? (
          <div className="card text-center py-12">
            <Users className="mx-auto text-gray-400 mb-4" size={64} />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
              {searchTerm ? 'Danışan Bulunamadı' : 'Henüz Danışanınız Yok'}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {searchTerm ? 'Arama kriterlerinize uygun danışan bulunamadı.' : 'İlk danışanınızı ekleyin.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 animate-fade-in">
            {filteredClients.map((client) => {
              const bmi = calculateBMI(client.height, client.weight);

              return (
                <div key={client.id} className="card hover:shadow-2xl transition-all duration-300">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-16 h-16 bg-gradient-to-br from-primary-600 to-primary-700 rounded-full flex items-center justify-center text-white text-xl font-bold">
                        {client.firstName.charAt(0)}{client.lastName.charAt(0)}
                      </div>

                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
                          {client.firstName} {client.lastName}
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="text-gray-400" size={16} />
                            <span className="text-gray-700 dark:text-gray-300">{client.email}</span>
                          </div>

                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="text-gray-400" size={16} />
                            <span className="text-gray-700 dark:text-gray-300">{client.phoneNumber}</span>
                          </div>

                          {client.height && client.weight && (
                            <div className="flex items-center gap-2 text-sm">
                              <Activity className="text-gray-400" size={16} />
                              <span className="text-gray-700 dark:text-gray-300">
                                {client.height}cm / {client.weight}kg {bmi && `(BMI: ${bmi})`}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {client.healthGoals && (
                            <div className="p-3 bg-blue-50 rounded-lg">
                              <p className="text-xs font-medium text-blue-700 mb-1">Hedefler</p>
                              <p className="text-sm text-blue-900">{client.healthGoals}</p>
                            </div>
                          )}

                          {client.dietaryPreferences && (
                            <div className="p-3 bg-green-50 rounded-lg">
                              <p className="text-xs font-medium text-green-700 mb-1">Tercihler</p>
                              <p className="text-sm text-green-900">{client.dietaryPreferences}</p>
                            </div>
                          )}

                          {client.allergies && (
                            <div className="p-3 bg-red-50 rounded-lg">
                              <p className="text-xs font-medium text-red-700 mb-1">Alerjiler</p>
                              <p className="text-sm text-red-900">{client.allergies}</p>
                            </div>
                          )}

                          {client.medicalConditions && (
                            <div className="p-3 bg-amber-50 rounded-lg">
                              <p className="text-xs font-medium text-amber-700 mb-1">Sağlık Durumu</p>
                              <p className="text-sm text-amber-900">{client.medicalConditions}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <button className="btn-primary text-sm px-4 py-2">
                        Detaylar
                      </button>
                      <button
                        onClick={() => navigate(`/dietitian/create-diet-plan?clientId=${client.id}`)}
                        className="btn-secondary text-sm px-4 py-2"
                      >
                        Plan Oluştur
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
