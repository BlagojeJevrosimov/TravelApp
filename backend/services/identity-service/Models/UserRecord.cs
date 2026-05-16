namespace TravelApp.IdentityService.Models;

public sealed record UserRecord(
    Guid Id,
    string FullName,
    string Email,
    string PasswordHash,
    string Role,
    string AuthProvider,
    DateTimeOffset CreatedAt);

public sealed record JwtOptions(string Issuer, string Audience, string SigningKey);