using Microsoft.AspNetCore.Http;

namespace Yeamek.Core.Interfaces
{
    public interface IFileService
    {
        Task<string> UploadFileAsync(IFormFile file, string folder);
        Task<bool> DeleteFileAsync(string filePath);
        bool FileExists(string filePath);
        string GetFileUrl(string fileName, string folder);
    }
}
