using System;
using System.Collections.Generic;
using System.Text;

namespace Lib_CarrosDB.Models
{
    public class Modelo
    {
        public int Id { get; set; }
        public string Nome { get; set; }
        public int MarcaId { get; set; }
        public virtual Marca Marca { get; set; }
    }
}
