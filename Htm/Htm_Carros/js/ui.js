//Formatação das Datas

/**
 *  Converte um objeto Date para uma string no formato de exibição local (DD/MM/AAAA).
 * 
 * Utiliza o método padStart para assegurar que o dia e o mês tenham sempre dois dígitos.
 * Esta formatação é utilizada principalmente na visualização de dados dentro da tabela.
 * 
 * d - Objeto Date a ser formatado.
 * Retorna um String formatada como "DD/MM/AAAA".
 */
function toInputDateLocal(d) {
    if (!d || isNaN(d.getTime())) return "N/A";
    
    const pad = n => String(n).padStart(2, "0");
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}


/**
 *  Formata uma data para o padrão aceite pelos campos de entrada HTML (AAAA-MM-DD).
 * 
 * Esta função é essencial para preencher campos do tipo 'date' durante a edição de um veículo.
 * Garante a compatibilidade com o atributo "value" dos inputs de formulário no index.htm.
 * 
 * d - Objeto Date a ser formatado.
 * Retorna um String formatada como "AAAA-MM-DD".
 */
function toInputDateFORM(d) {
    const pad = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

//Renderização

/**
 *  Popula e ordena dinamicamente as opções dos filtros de Marca e Ano.
 * 
 * Primeiro, limpa as opções existentes nos elementos de filtro. 
 * De seguida, utiliza a função getListUnique() para extrair valores únicos da liveDb, 
 * ordena-os alfabética ou numericamente e injeta novos elementos <option> nos respetivos menus.
 * Isto garante que o utilizador só consiga filtrar por marcas e anos que realmente existem no inventário.
 */
function preencherFiltros() {
    filtroMarca.innerHTML = '<option value="">Todas as marcas</option>';
    filtroAno.innerHTML = '<option value="">Todos os anos</option>';

    getListUnique(liveDb, "marca")
        .sort()
        .forEach(m => {
            const opt = document.createElement("option");
            opt.value = m;
            opt.textContent = m;
            filtroMarca.appendChild(opt);
        });

    getListUnique(liveDb, "ano")
        .sort()
        .forEach(a => {
            const opt = document.createElement("option");
            opt.value = a;
            opt.textContent = a;
            filtroAno.appendChild(opt);
        });
}

/**
 *  Renderiza a tabela de veículos no ecrã com base numa lista fornecida.
 * 
 * Esta função percorre a lista de veículos e gera dinamicamente o HTML das linhas da tabela.
 * Funcionalidades incluídas:
 * - Determinação do **índice real** do veículo na liveDb para garantir que a edição/remoção afete o item correto.
 * - Inclusão do **estado da inspeção** formatado (via inspecaoEstado) e da data de realização.
 * - Aplicação de **estilos visuais** baseados na disponibilidade para venda.
 * - Criação de **botões de ação** (Editar e Remover).
 * 
 * lista - Array de objetos representando os veículos a serem listados.
 */
function preencherTabela(lista) {
    let html = "";

    for (let i = 0; i < lista.length; i++) {
        const v = lista[i];
        
        const idSql = v.id; 

        const dataObj = v.ultimaInspecao ? new Date(v.ultimaInspecao) : null;
        const textoData = dataObj ? toInputDateLocal(dataObj) : "Sem data";
        const badgeInspecao = dataObj ? inspecaoEstado(dataObj) : '<span class="aviso">N/A</span>';

        html += `
      <tr>
        <td>${v.marca}</td>
        <td>${v.modelo}</td>
        <td>${v.ano}</td>
        <td>${badgeInspecao} (Realizada a ${textoData})</td>
        <td>${v.disponibilidade === "Vendido" ? '<span class="vendido">(Vendido)</span>' : '<span class="ok">Disponível</span>'}</td>
        <td>
          <button onclick="editar(${idSql})" class="btn btn-azul"><i class="fa-solid fa-pen"></i> Editar</button>
          <button onclick="eliminar(${idSql})" class="btn btn-remover"><i class="fa fa-close"></i> Remover</button>
        </td>
      </tr>
    `;
    };

    document.getElementById("tabelaVeiculos").innerHTML = html;
}

//Manipilação do Formulário

/**
 *  Prepara a interface e o formulário para a edição de um veículo existente.
 * 
 * - Recupera os dados do veículo a partir do índice fornecido na liveDb.
 * - Preenche todos os campos do formulário (`marca`, `modelo`, `ano`, `inspecao`, `vendido`) com os valores atuais.
 * - Utiliza a função toInputDateFORM() para garantir a formatação correta da data de inspeção no input.
 * - **Modificação Visual do Formulário:** Adiciona a classe 'form-edicao' para ativar a animação de borda intermitente definida no CSS.
 * - **Atualização do Botão:** Altera o estado do botão para o modo "Atualizar", modificando a sua cor para laranja (btn-update) e inserindo o ícone de confirmação.
 * - **Destaque na Tabela:** Limpa destaques anteriores e aplica uma cor de fundo específica à linha (tr) correspondente ao veículo em edição para facilitar a identificação visual.
 * 
 * i - Índice numérico do veículo no array global liveDb.
 */
function editar(id) {
    const v = liveDb.find(carro => carro.id === id);
    
    if (!v) return;

    document.getElementById("editIndex").value = v.id; 

    document.getElementById("marca").value = v.marca;
    document.getElementById("modelo").value = v.modelo;
    document.getElementById("ano").value = v.ano;
    
    if (v.ultimaInspecao) {
        document.getElementById("inspecao").value = toInputDateFORM(new Date(v.ultimaInspecao));
    }
    document.getElementById("vendido").checked = (v.disponibilidade === "Vendido");

    const btn = document.getElementById("guardarForm");
    btn.classList.add("btn-update");
    btn.innerHTML = '<i class="fa-solid fa-pen"></i> Atualizar Veículo';
    document.getElementById("formVeiculo").classList.add("form-edicao");

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 *  Limpa o formulário e restaura o estado visual padrão da interface.
 * 
 * Esta função é invocada para garantir que:
 * - O identificador de edição (`editIndex`) é limpo, voltando a aplicação para o modo de "Adição".
 * - Todos os campos de input do formulário são resetados para os seus valores iniciais.
 * - **Restauro do Botão:** O botão de submissão volta à sua cor azul original (btn-azul) e o texto é alterado para "Adicionar Veículo" com o respetivo ícone de soma.
 * - **Limpeza de Estilos:** Remove a classe 'form-edicao' e quaisquer bordas ou animações aplicadas durante a edição.
 * - **Limpeza da Tabela:** Remove qualquer destaque visual (cor de fundo) das linhas da tabela de veículos.
 */
function resetForm() {
    editIndex.value = "";
    document.getElementById("formVeiculo").reset();

    const btn = document.getElementById("guardarForm");
    btn.classList.remove("btn-update");
    btn.classList.add("btn-azul");
    btn.innerHTML = '<i class="fa-solid fa-plus"></i> Adicionar Veículo';
    btn.style.backgroundColor = "";

    const form = document.getElementById("formVeiculo");
    form.style.border = "";
    form.classList.remove("form-edicao");

    const linhas = document.querySelectorAll("#tabelaVeiculos tr");
    linhas.forEach(linha => linha.style.backgroundColor = "");
} 
