using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using TravelApp.IdentityService.Contracts;
using TravelApp.IdentityService.Models;

namespace TravelApp.IdentityService.Services;

public static class TokenResponseFactory
{
    public static TokenResponse Create(UserRecord user, JwtOptions options)
    {
        var expiresAt = DateTimeOffset.UtcNow.AddHours(2);
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new("email", user.Email),
            new("role", user.Role),
            new("authProvider", user.AuthProvider)
        };

        var credentials = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(options.SigningKey)),
            SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: options.Issuer,
            audience: options.Audience,
            claims: claims,
            expires: expiresAt.UtcDateTime,
            signingCredentials: credentials);

        var accessToken = new JwtSecurityTokenHandler().WriteToken(token);

        return new TokenResponse(
            accessToken,
            expiresAt,
            new TokenUserResponse(user.Id, user.FullName, user.Email, user.Role, user.AuthProvider));
    }
}