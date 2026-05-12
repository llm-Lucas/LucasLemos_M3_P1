using Lib_CarrosDB.Repositories.Interfaces;
using Lib_DAL;
using System;
using System.Collections.Generic;
using System.Text;

namespace Lib_CarrosDB.Repositories
{
    public class MarcaRepository : I_MarcaRepository
    {
        public int? GetIdByName(string nome)
        {
            string sql = "SELECT MarcaID FROM Marca WHERE Nome = @nome";
            object resultado = DALPro.ExecuteScalar(sql, new Dictionary<string, object> { { "@nome", nome } });

            if (resultado == null || resultado == DBNull.Value) return null;
            return Convert.ToInt32(resultado);
        }

        public int Add(string nome)
        {
            string sql = "INSERT INTO Marca (Nome) VALUES (@nome); SELECT CAST(SCOPE_IDENTITY() as int);";
            object resultado = DALPro.ExecuteScalar(sql, new Dictionary<string, object> { { "@nome", nome } });
            return Convert.ToInt32(resultado);
        }
    }
}
