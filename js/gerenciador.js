const API_URL = "http://localhost:3001/api/item"; // ajuste se rodar em outro host

// Carregar itens ao abrir a página
document.addEventListener("DOMContentLoaded", carregarItens);

async function carregarItens() {
    try {
        const res = await fetch(API_URL);
        const itens = await res.json();
        renderizarTabela(itens);
    } catch (err) {
        console.error("Erro ao carregar itens:", err);
        mostrarToast("Erro ao carregar itens!", "erro");
    }
}

// Renderizar a tabela
function renderizarTabela(itens) {
    const tabela = document.getElementById("tabelaItensBody");
    tabela.innerHTML = "";

    itens.forEach(item => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td class="border px-4 py-2">${item.codigo}</td>
            <td class="border px-4 py-2">${item.nome}</td>
            <td class="border px-4 py-2">${item.descricao}</td>
            <td class="border px-4 py-2">${item.condicao}</td>
           <td class="border px-4 py-2">${item.data_entrada ? new Date(item.data_entrada).toLocaleDateString("pt-BR") : ""}
</td>
            <td class="border px-4 py-2">
                <button class="bg-yellow-500 text-white px-3 py-1 rounded mr-2" onclick="editarItem(${item.id_item})">Editar</button>
                <button class="bg-red-600 text-white px-3 py-1 rounded" onclick="removerItem(${item.id_item})">Remover</button>
            </td>
        `;

        tabela.appendChild(tr);
    });
}

// Salvar novo item
async function salvarItem() {
    const codigo = document.getElementById("codigo").value;
    const nome = document.getElementById("nome").value;
    const descricao = document.getElementById("descricao").value;
    const condicao = document.getElementById("condicao").value;

    if (!codigo || !nome || !condicao) {
        mostrarToast("Preencha todos os campos obrigatórios!", "erro");
        return;
    }

    try {
        await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ codigo, nome, descricao, condicao })
        });
        mostrarToast("Item adicionado com sucesso!", "sucesso");
        carregarItens();
    } catch (err) {
        console.error(err);
        mostrarToast("Erro ao salvar item!", "erro");
    }
}

// Editar item
async function editarItem(id) {
    const novoNome = prompt("Novo nome do item:");
    const novaDescricao = prompt("Nova descrição:");
    const novaCondicao = prompt("Nova condição (Bom, Médio, Ruim):");

    if (!novoNome || !novaCondicao) {
        mostrarToast("Edição cancelada!", "erro");
        return;
    }

    try {
        await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                codigo: "0", // mantém o código original se não quiser mudar
                nome: novoNome,
                descricao: novaDescricao,
                condicao: novaCondicao
            })
        });
        mostrarToast("Item atualizado com sucesso!", "sucesso");
        carregarItens();
    } catch (err) {
        console.error(err);
        mostrarToast("Erro ao editar item!", "erro");
    }
}

// Remover item
async function removerItem(id) {
    if (!confirm("Tem certeza que deseja remover este item?")) return;

    try {
        await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        mostrarToast("Item removido!", "sucesso");
        carregarItens();
    } catch (err) {
        console.error(err);
        mostrarToast("Erro ao remover item!", "erro");
    }
}

// Toast de notificação
function mostrarToast(msg, tipo) {
    const toast = document.getElementById("toast");
    const conteudo = document.getElementById("toastConteudo");

    conteudo.innerHTML = `
        <span class="${tipo === "sucesso" ? "text-green-600" : "text-red-600"} font-bold mr-2">
            ${tipo === "sucesso" ? "✔" : "⚠"}
        </span> ${msg}
    `;

    toast.classList.remove("hidden");
    toast.classList.add("opacity-100");

    setTimeout(() => {
        toast.classList.remove("opacity-100");
        setTimeout(() => toast.classList.add("hidden"), 300);
    }, 2000);
}