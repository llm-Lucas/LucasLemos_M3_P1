using Lib_CarrosDB.Repositories.Interfaces;
using Lib_DAL;
using System;
using System.Collections.Generic;
using System.Text;

namespace Lib_CarrosDB.Repositories
{
    public class ModeloRepository : I_ModeloRepository
    {
        public int? GetIdByName(string nome, int marcaId)
        {
            string sql = "SELECT ModeloID FROM Modelo WHERE Nome = @nome AND MarcaID = @marcaId";
            object resultado = DALPro.ExecuteScalar(sql, new Dictionary<string, object> {
        { "@nome", nome },
        { "@marcaId", marcaId }
    });

            if (resultado == null || resultado == DBNull.Value) return null;
            return Convert.ToInt32(resultado);
        }

        public int Add(string nome, int marcaId)
        {
            string sql = "INSERT INTO Modelo (Nome, MarcaId) VALUES (@nome, @marcaId); SELECT CAST(SCOPE_IDENTITY() as int);";
            object resultado = DALPro.ExecuteScalar(sql, new Dictionary<string, object> {
        { "@nome", nome },
        { "@marcaId", marcaId }
    });
            return Convert.ToInt32(resultado);
        }
    }
}
