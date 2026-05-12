using Lib_CarrosDB.DTOs;
using System;
using System.Collections.Generic;
using System.Text;

namespace Lib_CarrosDB.Repositories.Interfaces
{
    public interface I_CarroRepository
    {
        List<CarroDTO> GetAll();
        int Add(int modeloId, int ano);
        void Add(CarroDTO carro);
        void AddInspecao(int carroId, DateTime data);
        void Update(CarroDTO carro, int novoModeloId); 
        void Delete(int id);
    }
}
