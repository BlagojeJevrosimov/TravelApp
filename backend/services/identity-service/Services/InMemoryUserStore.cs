using Microsoft.AspNetCore.Identity;
using TravelApp.IdentityService.Models;

namespace TravelApp.IdentityService.Services;

public interface IUserStore
{
    UserRecord? FindByEmail(string email);
    UserRecord Add(UserRecord user);
}

public sealed class InMemoryUserStore : IUserStore
{
    private readonly Dictionary<string, UserRecord> _usersByEmail;

    public InMemoryUserStore(PasswordHasher<UserRecord> passwordHasher)
    {
        var admin = new UserRecord(
            Guid.Parse("4eb70f84-0d79-4608-9753-2ec6ce88b6bf"),
            "Travel Admin",
            "admin@travelapp.local",
            string.Empty,
            "admin",
            "LOCAL",
            DateTimeOffset.UtcNow);

        admin = admin with { PasswordHash = passwordHasher.HashPassword(admin, "Admin123!") };
        _usersByEmail = new Dictionary<string, UserRecord>(StringComparer.OrdinalIgnoreCase)
        {
            [admin.Email] = admin
        };
    }

    public UserRecord? FindByEmail(string email)
    {
        _usersByEmail.TryGetValue(email.Trim().ToLowerInvariant(), out var user);
        return user;
    }

    public UserRecord Add(UserRecord user)
    {
        _usersByEmail[user.Email] = user;
        return user;
    }
}