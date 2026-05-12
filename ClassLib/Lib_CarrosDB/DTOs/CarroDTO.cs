using System;
using System.Collections.Generic;
using System.Text;

namespace Lib_CarrosDB.DTOs
{
    public class CarroDTO
    {
        public int Id { get; set; }
        public string Marca { get; set; }
        public string Modelo { get; set; }
        public int Ano { get; set; }
        public string Disponibilidade { get; set; }
        public DateTime? UltimaInspecao { get; set; }
    }
}
