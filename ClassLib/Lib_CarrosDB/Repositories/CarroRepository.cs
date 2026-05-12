using Lib_CarrosDB.DTOs;
using Lib_CarrosDB.Repositories.Interfaces;
using Lib_DAL;
using System;
using System.Collections.Generic;
using System.Text;

namespace Lib_CarrosDB.Repositories
{
    public class CarroRepository : I_CarroRepository
    {
        public List<CarroDTO> GetAll()
        {
            string sql = @"SELECT 
            c.CarroID AS Id, 
            ma.Nome AS Marca, 
            mo.Nome AS Modelo, 
            c.Ano, 
            d.Descrição AS Disponibilidade,
            i.DataInspecao AS UltimaInspecao
        FROM Carro c
        INNER JOIN Modelo mo ON c.ModeloID = mo.ModeloID
        INNER JOIN Marca ma ON mo.MarcaID = ma.MarcaID
        INNER JOIN Disponibilidade d ON c.DisponibilidadeID = d.DisponibilidadeID
        LEFT JOIN UltimaInspecao i ON c.CarroID = i.CarroID";

            return DALPro.Query<CarroDTO>(sql);
        }

        public int Add(int modeloId, int ano)
        {
            string sql = "INSERT INTO Carro (ModeloID, Ano, DisponibilidadeID) VALUES (@mod, @ano, 1); SELECT CAST(SCOPE_IDENTITY() as int);";
            var parametros = new Dictionary<string, object> { { "@mod", modeloId }, { "@ano", ano } };
            return Convert.ToInt32(DALPro.ExecuteScalar(sql, parametros));
        }

        public void AddInspecao(int carroId, DateTime data)
        {
            string sql = "INSERT INTO UltimaInspecao (CarroID, DataInspecao, EstadoID) VALUES (@carroId, @data, 1)";
            var parametros = new Dictionary<string, object> {
        { "@carroId", carroId },
        { "@data", data }
    };
            DALPro.Execute(sql, parametros);
        }

        public void Delete(int id)
        {
            string sqlInspecao = "DELETE FROM UltimaInspecao WHERE CarroID = @id";
            DALPro.Execute(sqlInspecao, new Dictionary<string, object> { { "@id", id } });

            string sqlCarro = "DELETE FROM Carro WHERE CarroID = @id";
            DALPro.Execute(sqlCarro, new Dictionary<string, object> { { "@id", id } });
        }

        public void Add(CarroDTO carro) => throw new NotImplementedException();

        public void Update(CarroDTO carro, int novoModeloId)
        {
            string sqlCarro = @"UPDATE Carro 
                        SET ModeloID = @modeloId, 
                            Ano = @ano, 
                            DisponibilidadeID = (SELECT DisponibilidadeID FROM Disponibilidade WHERE Descrição = @disp)
                        WHERE CarroID = @id";

            var parametros = new Dictionary<string, object> {
        { "@modeloId", novoModeloId },
        { "@ano", carro.Ano },
        { "@disp", carro.Disponibilidade },
        { "@id", carro.Id }
    };
            DALPro.Execute(sqlCarro, parametros);

            if (carro.UltimaInspecao.HasValue)
            {
                string sqlInspecao = @"
            IF EXISTS (SELECT 1 FROM UltimaInspecao WHERE CarroID = @id)
                UPDATE UltimaInspecao SET DataInspecao = @data WHERE CarroID = @id
            ELSE
                INSERT INTO UltimaInspecao (CarroID, DataInspecao, EstadoID) VALUES (@id, @data, 1)";

                DALPro.Execute(sqlInspecao, new Dictionary<string, object> {
            { "@id", carro.Id },
            { "@data", carro.UltimaInspecao.Value }
        });
            }
        }
    }
}
