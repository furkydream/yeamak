import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { mealLogService } from '../services/mealLogService';
import { foodService } from '../services/foodService';
import { clientService } from '../services/clientService';
import { fileService } from '../services/fileService';
import type { Food } from '../types/index.ts';
import { ArrowLeft, Plus, Search, X, Camera, Image as ImageIcon } from 'lucide-react';

interface SelectedFood {
  food: Food;
  quantity: number;
}

export const AddMealLog: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [clientId, setClientId] = useState<number | null>(null);
  const [mealType, setMealType] = useState('Kahvaltı');
  const [mealDate, setMealDate] = useState(
    new Date().toISOString().slice(0, 16)
  );
  const [description, setDescription] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [foods, setFoods] = useState<Food[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFoods, setSelectedFoods] = useState<SelectedFood[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadClient();
    loadFoods();
  }, []);

  const loadClient = async () => {
    if (!user) return;
    try {
      const client = await clientService.getByUserId(user.id);
      setClientId(client.id);
    } catch (error) {
      console.error('Error loading client:', error);
    }
  };

  const loadFoods = async () => {
    try {
      const allFoods = await foodService.getAll();
      setFoods(allFoods);
    } catch (error) {
      console.error('Error loading foods:', error);
    }
  };

  const filteredFoods = foods.filter((food) =>
    food.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addFood = (food: Food) => {
    if (!selectedFoods.find((sf) => sf.food.id === food.id)) {
      setSelectedFoods([...selectedFoods, { food, quantity: 100 }]);
      setSearchTerm('');
    }
  };

  const removeFood = (foodId: number) => {
    setSelectedFoods(selectedFoods.filter((sf) => sf.food.id !== foodId));
  };

  const updateQuantity = (foodId: number, quantity: number) => {
    setSelectedFoods(
      selectedFoods.map((sf) =>
        sf.food.id === foodId ? { ...sf, quantity } : sf
      )
    );
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  const calculateTotals = () => {
    return selectedFoods.reduce(
      (totals, { food, quantity }) => {
        const multiplier = quantity / 100;
        return {
          calories: totals.calories + food.calories * multiplier,
          protein: totals.protein + food.protein * multiplier,
          carbs: totals.carbs + food.carbohydrates * multiplier,
          fat: totals.fat + food.fat * multiplier,
        };
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!clientId) {
      alert('Client bilgisi yüklenemedi.');
      return;
    }

    if (selectedFoods.length === 0) {
      alert('Lütfen en az bir besin ekleyin.');
      return;
    }

    try {
      setLoading(true);

      // Upload photo if selected
      let photoUrl: string | undefined;
      if (photoFile) {
        try {
          const uploadResult = await fileService.upload(photoFile);
          photoUrl = uploadResult.url;
        } catch (error) {
          console.error('Error uploading photo:', error);
          // Continue without photo
        }
      }

      // Create meal log
      const mealLog = await mealLogService.create({
        clientId,
        mealType,
        mealDate: new Date(mealDate).toISOString(),
        description: description || undefined,
        photoUrl,
      });

      // Add food items
      for (const { food, quantity } of selectedFoods) {
        await mealLogService.addItem(mealLog.id, {
          foodId: food.id,
          quantity,
        });
      }

      alert('Öğün kaydı başarıyla oluşturuldu!');
      navigate('/client/meal-logs');
    } catch (error: any) {
      console.error('Error creating meal log:', error);
      alert('Öğün kaydı oluşturulurken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const totals = calculateTotals();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/client/meal-logs')}
              className="btn-secondary flex items-center gap-2"
            >
              <ArrowLeft size={18} />
              Geri
            </button>
            <h1 className="text-2xl font-bold text-primary-600">Yeni Öğün Ekle</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Öğün Bilgileri</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-1">
                  Öğün Türü
                </label>
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value)}
                  className="input-field"
                  required
                >
                  <option>Kahvaltı</option>
                  <option>Ara Öğün</option>
                  <option>Öğle</option>
                  <option>İkindi</option>
                  <option>Akşam</option>
                  <option>Gece</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-1">
                  Tarih ve Saat
                </label>
                <input
                  type="datetime-local"
                  value={mealDate}
                  onChange={(e) => setMealDate(e.target.value)}
                  className="input-field"
                  required
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-1">
                Not (Opsiyonel)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input-field"
                rows={3}
                placeholder="Öğün hakkında notlar..."
              />
            </div>

            {/* Photo Upload */}
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                <Camera className="inline mr-2" size={18} />
                Öğün Fotoğrafı (Opsiyonel)
              </label>

              {photoPreview ? (
                <div className="relative">
                  <img
                    src={photoPreview}
                    alt="Öğün önizleme"
                    className="w-full max-w-md h-64 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={removePhoto}
                    className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full hover:bg-red-700"
                  >
                    <X size={20} />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full max-w-md h-64 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-primary-500 hover:bg-gray-50 dark:bg-gray-900 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <ImageIcon className="w-12 h-12 mb-3 text-gray-400" />
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">Tıklayın</span> veya sürükleyin
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">PNG, JPG (MAX. 5MB)</p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                  />
                </label>
              )}
            </div>
          </div>

          {/* Food Search */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Besin Ekle</h2>

            <div className="relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={20} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
                placeholder="Besin ara..."
              />
            </div>

            {searchTerm && (
              <div className="mt-2 max-h-60 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                {filteredFoods.length === 0 ? (
                  <p className="p-4 text-gray-600 dark:text-gray-400 text-center">Besin bulunamadı.</p>
                ) : (
                  filteredFoods.map((food) => (
                    <button
                      key={food.id}
                      type="button"
                      onClick={() => addFood(food)}
                      className="w-full text-left p-3 hover:bg-gray-50 dark:bg-gray-900 border-b border-gray-100 last:border-0"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium text-gray-800">{food.name}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {food.category} • {food.calories} kcal/100g
                          </p>
                        </div>
                        <Plus size={20} className="text-primary-600" />
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Selected Foods */}
          {selectedFoods.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Eklenen Besinler</h2>

              <div className="space-y-3">
                {selectedFoods.map(({ food, quantity }) => {
                  const multiplier = quantity / 100;
                  return (
                    <div
                      key={food.id}
                      className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg flex items-center gap-4"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{food.name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {(food.calories * multiplier).toFixed(0)} kcal •{' '}
                          {(food.protein * multiplier).toFixed(1)}g protein
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={quantity}
                          onChange={(e) =>
                            updateQuantity(food.id, parseInt(e.target.value) || 0)
                          }
                          className="w-24 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
                          min="1"
                          step="1"
                        />
                        <span className="text-sm text-gray-600 dark:text-gray-400">gram</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFood(food.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Nutrition Summary */}
          {selectedFoods.length > 0 && (
            <div className="card bg-primary-50 border-2 border-primary-200">
              <h2 className="text-lg font-semibold mb-4">Toplam Besin Değeri</h2>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Kalori</p>
                  <p className="text-2xl font-bold text-primary-600">
                    {totals.calories.toFixed(0)}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">kcal</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Protein</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white">
                    {totals.protein.toFixed(1)}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">gram</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Karbonhidrat</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white">
                    {totals.carbs.toFixed(1)}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">gram</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Yağ</p>
                  <p className="text-2xl font-bold text-gray-800 dark:text-white">
                    {totals.fat.toFixed(1)}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">gram</p>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => navigate('/client/meal-logs')}
              className="btn-secondary"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={loading || selectedFoods.length === 0}
              className="btn-primary"
            >
              {loading ? 'Kaydediliyor...' : 'Öğünü Kaydet'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};
