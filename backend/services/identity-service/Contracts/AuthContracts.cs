namespace TravelApp.IdentityService.Contracts;

public sealed record RegisterRequest(string FullName, string Email, string Password);

public sealed record LoginRequest(string Email, string Password);

public sealed record ErrorResponse(
    string Code,
    string Message,
    Dictionary<string, string[]>? Details = null);

public sealed record UserResponse(
    Guid Id,
    string FullName,
    string Email,
    string Role,
    string AuthProvider)
{
    public static UserResponse From(Models.UserRecord user) =>
        new(user.Id, user.FullName, user.Email, user.Role, user.AuthProvider);
}

public sealed record TokenUserResponse(
    Guid Id,
    string FullName,
    string Email,
    string Role,
    string AuthProvider);

public sealed record TokenResponse(
    string AccessToken,
    DateTimeOffset ExpiresAt,
    TokenUserResponse User);