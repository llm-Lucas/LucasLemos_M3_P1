using System;
using System.Collections.Generic;
using System.Text;

namespace Lib_CarrosDB.Repositories.Interfaces
{
    public interface I_MarcaRepository
    {
        int? GetIdByName(string nome);
        int Add(string nome);
    }
}
