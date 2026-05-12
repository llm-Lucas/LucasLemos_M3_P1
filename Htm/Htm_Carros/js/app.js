const filtroMarca = document.getElementById("filtroMarca");
const filtroAno = document.getElementById("filtroAno");
const filtroVendido = document.getElementById("filtroVendido");

//Tabela e Filtros

/**
 * Atualiza de forma sincronizada os filtros e a tabela de veículos.
 * 
 * Esta função invoca preencherFiltros() para reconstruir as opções dinâmicas de marca e ano
 * e preencherTabela() para exibir o estado atual da base de dados ativa (liveDb).
 * Utilizada após operações de alteração de dados.
 */
function atualizarTabelaEFiltros() {
    preencherFiltros();
    preencherTabela(liveDb);
}

/**
 * Filtra a base de dados de veículos com base nos critérios da interface.
 * 
 * Recolhe os valores selecionados nos elementos filtroMarca, filtroAno e filtroVendido.
 * Aplica uma filtragem lógica sobre a liveDb, verificando se cada veículo corresponde 
 * às condições definidas (ou se o filtro está vazio). 
 * O resultado filtrado é enviado para preencherTabela() para atualização visual.
 */
function filtrar() {
    const marca = filtroMarca.value;
    const ano = filtroAno.value;
    const vendidoFiltro = filtroVendido.value; 

    const resultado = liveDb.filter(v => {
        const okMarca = marca === "" || v.marca === marca;
        const okAno = ano === "" || v.ano == ano;
        let okVendido = true;
        if (vendidoFiltro === "true") {
            okVendido = (v.disponibilidade === "Vendido");
        } else if (vendidoFiltro === "false") {
            okVendido = (v.disponibilidade === "Disponível");
        }

        return okMarca && okAno && okVendido;
    });

    preencherTabela(resultado);
}

/**
 * Repõe os campos de filtragem e restaura a visualização total do inventário.
 * 
 * Define o valor dos seletores de marca, ano e estado de venda para vazio.
 * Após a limpeza dos critérios, a tabela é redesenhada utilizando a totalidade 
 * dos dados contidos na liveDb.
 */
function resetarFiltros() {
    document.getElementById("filtroMarca").value = "";
    document.getElementById("filtroAno").value = "";
    document.getElementById("filtroVendido").value = "";

    preencherTabela(liveDb);
}

//Formulário

/**
 * Configura e gere o evento de submissão do formulário de veículos.
 * 
 * Adiciona um listener ao formulário que:
 * - Previne o comportamento padrão de recarregamento da página.
 * - **Valida o ano do veículo**, impedindo valores negativos ou anos superiores ao atual.
 * - **Valida a data de inspeção**, garantindo que esta não seja uma data futura.
 * - Cria um objeto de veículo e decide se deve **adicionar um novo registo** ou **atualizar um existente**, 
 *   dependendo de o campo `editIndex` estar preenchido.
 * - Após a submissão, faz a persistência de dados (`guardarDb`), a atualização da interface 
 *   (`atualizarTabelaEFiltros`) e a limpeza do formulário (`resetForm`).
 * - Adiciona listeners de input para limpar as mensagens de erro de validação personalizada.
 */
function submeterForm() {
    const form = document.getElementById("formVeiculo");

    form.addEventListener("submit", async function(e) {
        e.preventDefault();

        const anoValor = Number(ano.value);
        const anoAtual = new Date().getFullYear();
        if (anoValor < 0 || anoValor > anoAtual) {
            ano.setCustomValidity("Indica um ano válido.");
            ano.reportValidity();
            return;
        }

        const dataInspecao = new Date(inspecao.value);
        if (dataInspecao > new Date()) {
            inspecao.setCustomValidity("A data não pode ser futura.");
            inspecao.reportValidity();
            return;
        }

        const novoVeiculo = {
            marca: marca.value,
            modelo: modelo.value,
            ano: anoValor,
            ultimaInspecao: inspecao.value,
            disponibilidade: vendido.checked ? "Vendido" : "Disponível"
        };

        const idParaEditar = document.getElementById("editIndex").value;
        
        let url = API_URL;
        let metodo = "POST";

        if (idParaEditar !== "") {
            url = `${API_URL}/${idParaEditar}`;
            metodo = "PUT";
        }

        try {
            const response = await fetch(url, {
                method: metodo,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(novoVeiculo)
            });

            if (response.ok) {
                alert(idParaEditar === "" ? "Veículo adicionado!" : "Veículo atualizado!");
                
                resetForm();     
                await carregarDb(); 
            } else {
                alert("Erro ao comunicar com o servidor.");
            }
        } catch (error) {
            console.error("Erro fatal:", error);
        }
    });

    ano.addEventListener("input", () => ano.setCustomValidity(""));
    inspecao.addEventListener("input", () => inspecao.setCustomValidity(""));
}

/**
 * Remove um veículo específico da base de dados ativa.
 * 
 * Antes de proceder à remoção, a função solicita uma **confirmação de segurança** ao user.
 * Se confirmada, utiliza o método `splice` para remover o item do array `liveDb` com base no índice 
 * fornecido.
 * Após a remoção, os dados são guardados no `localStorage` e a tabela e filtros da interface são 
 * atualizados para refletir a alteração.
 * 
 * index - O índice que representa a posição do veículo no array liveDb.
 */
async function eliminar(id) {
    if (!confirm("Tem a certeza que deseja eliminar este veículo permanentemente?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert("Veículo removido com sucesso!");
            
            await carregarDb(); 
        } else {
            const erro = await response.text();
            alert("Erro ao eliminar: " + erro);
        }
    } catch (error) {
        console.error("Erro na comunicação com a API:", error);
        alert("Não foi possível contactar o servidor.");
    }
}

//Load

/**
 * Inicialização global e configuração do ambiente da aplicação.
 * 
 * Esta função atua como o ponto de entrada principal assim que a página é carregada. 
 * As suas responsabilidades incluem:
 * - **Inicialização de Dados:** Chama carregarDb() para recuperar o inventário do localStorage ou carregar os dados padrão.
 * - **Renderização Inicial:** Executa atualizarTabelaEFiltros() para popular a interface com os veículos e opções de filtro disponíveis.
 * - **Ativação de Lógica:** Configura os listeners de submissão de formulário através de submeterForm().
 * - **Gestão de Eventos:** Estabelece a interatividade do utilizador, associando eventos "change" aos filtros de marca, ano e venda, e eventos "click" aos botões de gestão da base de dados (Limpar, Restaurar e Reset de Filtros).
 * 
 * Esta função garante que todos os componentes do sistema estão sincronizados e prontos para a interação do utilizador.
 */
async function load() {
    await carregarDb();
    submeterForm();

    filtroMarca.addEventListener("change", filtrar);
    filtroAno.addEventListener("change", filtrar);
    filtroVendido.addEventListener("change", filtrar);

    document.getElementById("resetFiltros").addEventListener("click", resetarFiltros);
}

window.onload = load;