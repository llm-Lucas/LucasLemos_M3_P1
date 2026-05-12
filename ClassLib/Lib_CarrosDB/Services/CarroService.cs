using Lib_CarrosDB.DTOs;
using Lib_CarrosDB.Repositories.Interfaces;
using System;
using System.Collections.Generic;
using System.Text;

namespace Lib_CarrosDB.Services
{
    public class CarroService
    {
        private readonly I_CarroRepository _carroRepo;
        private readonly I_MarcaRepository _marcaRepo;
        private readonly I_ModeloRepository _modeloRepo;

        public CarroService(I_CarroRepository carroRepo, I_MarcaRepository marcaRepo, I_ModeloRepository modeloRepo)
        {
            _carroRepo = carroRepo;
            _marcaRepo = marcaRepo;
            _modeloRepo = modeloRepo;
        }

        public void SalvarCarro(CarroDTO dto)
        {
            int? marcaId = _marcaRepo.GetIdByName(dto.Marca);
            if (marcaId == null)
            {
                marcaId = _marcaRepo.Add(dto.Marca);
            }

            int? modeloId = _modeloRepo.GetIdByName(dto.Modelo, marcaId.Value);
            if (modeloId == null)
            {
                modeloId = _modeloRepo.Add(dto.Modelo, marcaId.Value);
            }

            int novoCarroId = _carroRepo.Add(modeloId.Value, dto.Ano);

            if (dto.UltimaInspecao.HasValue)
            {
                _carroRepo.AddInspecao(novoCarroId, dto.UltimaInspecao.Value);
            }
        }

        public void AtualizarCarro(CarroDTO dto)
        {
            int? marcaId = _marcaRepo.GetIdByName(dto.Marca) ?? _marcaRepo.Add(dto.Marca);

            int? modeloId = _modeloRepo.GetIdByName(dto.Modelo, marcaId.Value) ?? _modeloRepo.Add(dto.Modelo, marcaId.Value);

            _carroRepo.Update(dto, modeloId.Value);
        }
    }
}
