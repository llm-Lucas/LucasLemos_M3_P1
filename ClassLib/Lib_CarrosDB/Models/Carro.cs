using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace Lib_CarrosDB.Models
{
    public class Carro
    {
        public int Id { get; set; }
        public int ModeloId { get; set; }
        public virtual Modelo Modelo { get; set; }
        public int Ano { get; set; }
        public int DisponibilidadeId { get; set; }
        public virtual Disponibilidade Disponibilidade { get; set; }
    }
}
