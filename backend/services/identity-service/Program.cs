using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using TravelApp.IdentityService.Contracts;
using TravelApp.IdentityService.Models;
using TravelApp.IdentityService.Services;

var builder = WebApplication.CreateBuilder(args);

var port = int.TryParse(Environment.GetEnvironmentVariable("PORT"), out var parsedPort)
    ? parsedPort
    : 8081;
var frontendOrigin = Environment.GetEnvironmentVariable("FRONTEND_ORIGIN") ?? "http://localhost:5173";
var jwtIssuer = Environment.GetEnvironmentVariable("JWT_ISSUER") ?? "travelapp";
var jwtAudience = Environment.GetEnvironmentVariable("JWT_AUDIENCE") ?? "travelapp-client";
var jwtSigningKey = Environment.GetEnvironmentVariable("JWT_SIGNING_KEY") ?? "replace-this-with-a-long-random-secret";

builder.Services.AddSingleton(new JwtOptions(jwtIssuer, jwtAudience, jwtSigningKey));
builder.Services.AddSingleton<PasswordHasher<UserRecord>>();
builder.Services.AddSingleton<IUserStore, InMemoryUserStore>();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins(frontendOrigin)
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,
            ValidateAudience = true,
            ValidAudience = jwtAudience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSigningKey)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero,
            NameClaimType = "email",
            RoleClaimType = "role"
        };
    });

builder.Services.AddAuthorization();

var app = builder.Build();

app.Urls.Clear();
app.Urls.Add($"http://localhost:{port}");

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));

app.MapPost("/api/auth/register", (
    RegisterRequest request,
    IUserStore userStore,
    PasswordHasher<UserRecord> passwordHasher) =>
{
    var validationErrors = ValidationErrors.ForRegistration(request);
    if (validationErrors.Count > 0)
    {
        return Results.Json(new ErrorResponse(
            "VALIDATION_ERROR",
            "Registration request is invalid.",
            validationErrors), statusCode: StatusCodes.Status400BadRequest);
    }

    if (userStore.FindByEmail(request.Email) is not null)
    {
        return Results.Json(new ErrorResponse(
            "EMAIL_ALREADY_EXISTS",
            "A user with that email already exists."), statusCode: StatusCodes.Status409Conflict);
    }

    var user = new UserRecord(
        Guid.NewGuid(),
        request.FullName.Trim(),
        request.Email.Trim().ToLowerInvariant(),
        string.Empty,
        "user",
        "LOCAL",
        DateTimeOffset.UtcNow);

    var passwordHash = passwordHasher.HashPassword(user, request.Password);
    user = user with { PasswordHash = passwordHash };
    userStore.Add(user);

    return Results.Json(UserResponse.From(user), statusCode: StatusCodes.Status201Created);
});

app.MapPost("/api/auth/login", (
    LoginRequest request,
    IUserStore userStore,
    PasswordHasher<UserRecord> passwordHasher,
    JwtOptions jwtOptions) =>
{
    var validationErrors = ValidationErrors.ForLogin(request);
    if (validationErrors.Count > 0)
    {
        return Results.Json(new ErrorResponse(
            "VALIDATION_ERROR",
            "Login request is invalid.",
            validationErrors), statusCode: StatusCodes.Status400BadRequest);
    }

    var user = userStore.FindByEmail(request.Email);
    if (user is null)
    {
        return Results.Json(new ErrorResponse(
            "INVALID_CREDENTIALS",
            "Invalid email or password."), statusCode: StatusCodes.Status401Unauthorized);
    }

    var verification = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
    if (verification == PasswordVerificationResult.Failed)
    {
        return Results.Json(new ErrorResponse(
            "INVALID_CREDENTIALS",
            "Invalid email or password."), statusCode: StatusCodes.Status401Unauthorized);
    }

    return Results.Ok(TokenResponseFactory.Create(user, jwtOptions));
});

app.MapGet("/api/users/me", (ClaimsPrincipal principal) =>
{
    if (principal.Identity?.IsAuthenticated != true)
    {
        return Results.Json(new ErrorResponse(
            "MISSING_TOKEN",
            "A bearer token is required."), statusCode: StatusCodes.Status401Unauthorized);
    }

    return Results.Ok(new
    {
        id = principal.FindFirstValue(JwtRegisteredClaimNames.Sub) ?? principal.FindFirstValue(ClaimTypes.NameIdentifier),
        email = principal.FindFirstValue("email") ?? principal.FindFirstValue(ClaimTypes.Email) ?? string.Empty,
        role = principal.FindFirstValue("role") ?? principal.FindFirstValue(ClaimTypes.Role) ?? string.Empty,
        authProvider = principal.FindFirstValue("authProvider") ?? string.Empty
    });
}).RequireAuthorization();

app.Run();