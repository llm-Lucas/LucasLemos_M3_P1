using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Lib_CarrosDB.Models
{
    public class UltimaInspecao
    {
        [Key] public int CarroId { get; set; }
        public virtual Carro Carro { get; set; }
        public DateOnly DataInspecao { get; set; }
        public int EstadoId { get; set; }
        public virtual EstadoInspecao EstadoInspecao { get; set; }
    }

}
