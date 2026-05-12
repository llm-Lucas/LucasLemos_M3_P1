//DATABASE
let liveDb = [];
const API_URL = "https://localhost:44322/carros";

//__________________________________________________________________________________________________________________
//FUNÇÕES

//Estado da Inspeção

/**
 * Calcula o estado da inspeção e retorna uma etiqueta HTML formatada.
 * 
 * Com base na diferença entre a data atual e a data da última inspeção, esta função:
 * - Retorna "Expirada" (vermelho) se tiverem passado mais de 12 meses.
 * - Retorna "A expirar" (cor de laranja) se tiverem passado entre 10 a 12 meses.
 * - Retorna "Válida" (verde) se tiverem passado menos de 10 meses.
 * 
 * data - Objeto Date representando a data da última inspeção do veículo.
 */
function inspecaoEstado(data) {
    const agora = new Date();
    const diffMeses = (agora - data) / (1000 * 60 * 60 * 24 * 30);


    if (diffMeses > 12) return '<span class="vendido">Expirada</span>';
    if (diffMeses > 10) return '<span class="aviso">A expirar</span>';
    return '<span class="ok">Válida</span>';

}

//LocalStorage

/**
 * Inicializa a base de dados ativa (liveDb) a partir do armazenamento local.
 * 
 * Tenta recuperar os dados guardados no localStorage sob a chave "liveDb". 
 * Se os dados existirem, realiza o mapeamento para garantir que as datas (armazenadas como strings JSON) 
 * sejam convertidas novamente em objetos Date. 
 * Caso não existam dados guardados, a aplicação é populada com os dados predefinidos do ficheiro db.js.
 */
async function carregarDb() {
    try {
        const resposta = await fetch(API_URL);
        if (!resposta.ok) throw new Error("Erro ao ligar à API");
        
        liveDb = await resposta.json();
        
        atualizarTabelaEFiltros(); 
    } catch (erro) {
        console.error("Falha no carregamento:", erro);
        alert("Não foi possível carregar os dados do servidor.");
    }
}

/**
 *  Serializa e guarda o inventário atual no armazenamento do navegador.
 * 
 * Converte o array de objetos liveDb numa string JSON e armazena-o no localStorage.
 * Mantém os dados após o fecho da página ou submissão de formulários.
 */
function guardarDb() {
    localStorage.setItem("liveDb", JSON.stringify(liveDb));
}

//Utilitário

/**
 *  Extrai uma lista de valores únicos para uma propriedade específica de um conjunto de dados.
 * 
 * Utiliza o objeto Set para filtrar duplicados de um array de objetos. 
 * É fundamental para preencher dinamicamente os filtros de "Marca" e "Ano" na interface, 
 * garantindo que apenas as opções existentes no inventário sejam apresentadas ao utilizador.
 * 
 * arr - O array de objetos (veículos) a processar.
 * prop - O nome da propriedade a extrair (ex: 'marca' ou 'ano').
 * 
 * Retorna o Array contendo os valores únicos encontrados.
 */
function getListUnique(arr, prop) {
    return [...new Set(arr.map(obj => obj[prop]))].sort();
} 