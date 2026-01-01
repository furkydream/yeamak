using Microsoft.Extensions.Caching.Memory;
using System.Text.Json;
using Yeamek.Core.Interfaces;

namespace Yeamek.Service.Services
{
    public class MemoryCacheService : ICacheService
    {
        private readonly IMemoryCache _memoryCache;

        public MemoryCacheService(IMemoryCache memoryCache)
        {
            _memoryCache = memoryCache;
        }

        public Task<T?> GetAsync<T>(string key)
        {
            if (_memoryCache.TryGetValue(key, out string? cachedValue) && cachedValue != null)
            {
                var value = JsonSerializer.Deserialize<T>(cachedValue);
                return Task.FromResult(value);
            }

            return Task.FromResult<T?>(default);
        }

        public Task SetAsync<T>(string key, T value, TimeSpan? expiration = null)
        {
            var serialized = JsonSerializer.Serialize(value);

            var cacheOptions = new MemoryCacheEntryOptions();

            if (expiration.HasValue)
            {
                cacheOptions.SetAbsoluteExpiration(expiration.Value);
            }
            else
            {
                // Default expiration: 5 minutes
                cacheOptions.SetAbsoluteExpiration(TimeSpan.FromMinutes(5));
            }

            _memoryCache.Set(key, serialized, cacheOptions);

            return Task.CompletedTask;
        }

        public Task RemoveAsync(string key)
        {
            _memoryCache.Remove(key);
            return Task.CompletedTask;
        }

        public Task<bool> ExistsAsync(string key)
        {
            var exists = _memoryCache.TryGetValue(key, out _);
            return Task.FromResult(exists);
        }
    }
}
