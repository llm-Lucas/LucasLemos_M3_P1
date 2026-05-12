using System;
using System.Collections.Generic;
using System.Text;

namespace Lib_CarrosDB.Repositories.Interfaces
{
    public interface I_ModeloRepository
    {
        int? GetIdByName(string nome, int marcaId);
        int Add(string nome, int marcaId);
    }
}
