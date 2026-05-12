using Lib_CarrosDB.DTOs;
using Lib_CarrosDB.Repositories;
using Lib_CarrosDB.Repositories.Interfaces;
using Lib_CarrosDB.Services;
using Lib_DAL;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);

//Swagger<
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

DALPro.connectionString = @"Server=PC013576;Database=CarrosDB;Trusted_Connection=True;TrustServerCertificate=True;";

// Repositories
builder.Services.AddScoped<I_CarroRepository, CarroRepository>();
builder.Services.AddScoped<I_MarcaRepository, MarcaRepository>();
builder.Services.AddScoped<I_ModeloRepository, ModeloRepository>();

// Service
builder.Services.AddScoped<CarroService>();

builder.Services.AddCors(options => {
    options.AddDefaultPolicy(policy => {
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader();
    });
});

builder.Services.ConfigureHttpJsonOptions(options => {
    options.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
});


var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();
app.UseHttpsRedirection();

// --- ENDPOINTS ---
app.MapGet("/", () => "A API do Stand de Carros está a correr!");

app.MapGet("/carros", (I_CarroRepository repo) =>
{
    return Results.Ok(repo.GetAll());
});

app.MapPost("/carros", (CarroDTO carroDto, CarroService service) =>
{
    service.SalvarCarro(carroDto);
    return Results.Ok(new { mensagem = "Carro registado com sucesso!" });
});

app.MapPut("/carros/{id}", (int id, CarroDTO dto, CarroService service) =>
{
    dto.Id = id;
    service.AtualizarCarro(dto);
    return Results.Ok(new { mensagem = "Veículo atualizado com sucesso!" });
});

app.MapDelete("/carros/{id}", (int id, I_CarroRepository repo) =>
{
    try
    {
        repo.Delete(id);
        return Results.Ok(new { mensagem = "Veículo removido com sucesso!" });
    }
    catch (Exception ex)
    {
        Console.WriteLine($"ERRO AO REMOVER: {ex.Message}");

        return Results.BadRequest(new
        {
            erro = "Não foi possível eliminar o veículo. Verifique se ele não está associado a outros registos."
        });
    }
});

app.Run();