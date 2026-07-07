// Sistema simples de controle de estoque.
// Os dados ficam apenas na memória da página (lista em JavaScript),
// então são reiniciados sempre que a página é recarregada.

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-produto');
  const radiosVence = form.querySelectorAll('input[name="vence"]');
  const campoValidade = document.getElementById('campo-validade');
  const inputValidade = document.getElementById('validade');
  const msgErro = document.getElementById('msg-erro');

  const listaEl = document.getElementById('lista-produtos');
  const listaVaziaEl = document.getElementById('lista-vazia');
  const contadorEl = document.getElementById('contador');

  /** @type {{id:number, nome:string, quantidade:number, vence:boolean, validade:string|null}[]} */
  let produtos = [];
  let proximoId = 1;

  // Mostra ou esconde o campo de data conforme a resposta "Sim/Não".
  radiosVence.forEach(radio => {
    radio.addEventListener('change', () => {
      const mostrar = form.querySelector('input[name="vence"]:checked')?.value === 'sim';
      campoValidade.hidden = !mostrar;
      inputValidade.required = mostrar;
      if (!mostrar) inputValidade.value = '';
    });
  });

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    msgErro.textContent = '';

    const nome = document.getElementById('nome').value.trim();
    const quantidade = parseInt(document.getElementById('quantidade').value, 10);
    const venceSelecionado = form.querySelector('input[name="vence"]:checked');

    if (!nome) {
      msgErro.textContent = 'Informe o nome do produto.';
      return;
    }
    if (isNaN(quantidade) || quantidade < 0) {
      msgErro.textContent = 'Informe uma quantidade válida.';
      return;
    }
    if (!venceSelecionado) {
      msgErro.textContent = 'Informe se o produto vence ou não.';
      return;
    }

    const vence = venceSelecionado.value === 'sim';
    let validade = null;

    if (vence) {
      validade = inputValidade.value;
      if (!validade) {
        msgErro.textContent = 'Informe a data de validade.';
        return;
      }
    }

    produtos.push({ id: proximoId++, nome, quantidade, vence, validade });
    renderizarLista();
    form.reset();
    campoValidade.hidden = true;
    inputValidade.required = false;
    document.getElementById('nome').focus();
  });

  listaEl.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.btn-remover');
    if (!botao) return;
    const id = Number(botao.dataset.id);
    produtos = produtos.filter(p => p.id !== id);
    renderizarLista();
  });

  function statusValidade(validadeStr) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const dataValidade = new Date(validadeStr + 'T00:00:00');
    const diffDias = Math.round((dataValidade - hoje) / (1000 * 60 * 60 * 24));

    if (diffDias < 0) {
      return { classe: 'badge-vencido', texto: `Vencido em ${formatarData(validadeStr)}` };
    }
    if (diffDias <= 7) {
      return { classe: 'badge-perto', texto: `Vence em ${formatarData(validadeStr)} (${diffDias}d)` };
    }
    return { classe: 'badge-ok', texto: `Vence em ${formatarData(validadeStr)}` };
  }

  function formatarData(validadeStr) {
    const [ano, mes, dia] = validadeStr.split('-');
    return `${dia}/${mes}/${ano}`;
  }

  function renderizarLista() {
    listaEl.innerHTML = '';

    // Produtos que vencem primeiro aparecem no topo da lista.
    const ordenados = [...produtos].sort((a, b) => {
      if (a.vence && b.vence) return a.validade.localeCompare(b.validade);
      if (a.vence) return -1;
      if (b.vence) return 1;
      return 0;
    });

    ordenados.forEach(produto => {
      const li = document.createElement('li');
      li.className = 'item';

      const badge = produto.vence
        ? statusValidade(produto.validade)
        : { classe: 'badge-sem-validade', texto: 'Sem validade' };

      li.innerHTML = `
        <div class="item-info">
          <div class="item-nome">${escaparHtml(produto.nome)}</div>
          <div class="item-meta">Quantidade: ${produto.quantidade}</div>
        </div>
        <span class="badge ${badge.classe}">${badge.texto}</span>
        <button type="button" class="btn-remover" data-id="${produto.id}" aria-label="Remover ${escaparHtml(produto.nome)}">✕</button>
      `;

      listaEl.appendChild(li);
    });

    listaVaziaEl.hidden = produtos.length > 0;
    contadorEl.textContent = `${produtos.length} ${produtos.length === 1 ? 'item' : 'itens'}`;
  }

  function escaparHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
  }
});
