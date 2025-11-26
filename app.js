const SUPABASE_URL = 'https://baoyoesydnfaoifzxfpn.supabase.co'; 
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJhb3lvZXN5ZG5mYW9pZnp4ZnBuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM4MzYwNjEsImV4cCI6MjA3OTQxMjA2MX0.nEQ97RxCiA4VdoyG41pYsco9eGgknuwSr-sZfYd4Vk4'; 

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function mostrarSecao(id) {
    document.querySelectorAll('section').forEach(section => {
        section.style.display = 'none';
    });
    document.getElementById(id).style.display = 'block';

    if (id === 'clientes') carregarClientes();
    if (id === 'servicos') carregarServicos();
    if (id === 'agendamentos') {
        carregarAgendamentos();
        carregarDadosParaAgendamento();
    }
}

async function excluirItem(tabela, id, nome) {
    if (!confirm(`Tem certeza que deseja EXCLUIR permanentemente "${nome}" da tabela ${tabela}?`)) {
        return;
    }

    const { error } = await supabase
        .from(tabela)
        .delete()
        .eq('id', id);

    if (error) {
        alert(`❌ Erro ao excluir item de ${tabela}: ${error.message}.`);
    } else {
        alert(`✅ "${nome}" excluído com sucesso!`);
        if (tabela === 'clientes') carregarClientes();
        if (tabela === 'servicos') carregarServicos();
        if (tabela === 'agendamentos') carregarAgendamentos();
    }
}

async function cadastrarCliente(event) {
    event.preventDefault(); 
    
    const formCliente = document.getElementById('form-cliente');
    const nome = document.getElementById('cliente-nome').value;
    const telefone = document.getElementById('cliente-telefone').value;
    const email = document.getElementById('cliente-email').value;

    const { error } = await supabase
        .from('clientes')
        .insert([{ nome, telefone, email }]);

    if (error) {
        alert('❌ Erro ao cadastrar cliente: ' + error.message);
    } else {
        alert('✅ Cliente cadastrado com sucesso!');
        formCliente.reset(); 
        carregarClientes(); 
    }
}

async function carregarClientes() {
    const listaClientesDiv = document.getElementById('lista-clientes');
    
    const { data, error } = await supabase
        .from('clientes')
        .select('*')
        .order('nome', { ascending: true }); 

    if (error) {
        listaClientesDiv.innerHTML = `<p style="color: red;">Erro ao carregar clientes: ${error.message}</p>`;
        return;
    }

    if (data.length === 0) {
        listaClientesDiv.innerHTML = '<p>Nenhum cliente cadastrado ainda.</p>';
        return;
    }

    listaClientesDiv.innerHTML = data.map(cliente => 
        `<div class="item-lista">
            <div><strong>${cliente.nome}</strong> | Tel: ${cliente.telefone} | Email: ${cliente.email || 'N/A'}</div>
            <button class="icon-btn delete-btn" onclick="excluirItem('clientes', '${cliente.id}', '${cliente.nome}')">🗑️</button>
        </div>`
    ).join('');
}

async function cadastrarServico(event) {
    event.preventDefault(); 
    
    const formServico = document.getElementById('form-servico');
    const nome = document.getElementById('servico-nome').value;
    const descricao = document.getElementById('servico-descricao').value;
    const preco = parseFloat(document.getElementById('servico-preco').value);

    const { error } = await supabase
        .from('servicos')
        .insert([{ nome_servico: nome, descricao: descricao, preco: preco }]);

    if (error) {
        alert('❌ Erro ao cadastrar serviço: ' + error.message);
    } else {
        alert('✅ Serviço cadastrado com sucesso!');
        formServico.reset(); 
        carregarServicos(); 
    }
}

async function carregarServicos() {
    const listaServicosDiv = document.getElementById('lista-servicos');
    
    const { data, error } = await supabase
        .from('servicos')
        .select('*')
        .order('nome_servico', { ascending: true }); 

    if (error) {
        listaServicosDiv.innerHTML = `<p style="color: red;">Erro ao carregar serviços: ${error.message}</p>`;
        return;
    }

    if (data.length === 0) {
        listaServicosDiv.innerHTML = '<p>Nenhum serviço cadastrado ainda.</p>';
        return;
    }

    listaServicosDiv.innerHTML = data.map(servico => 
        `<div class="item-lista">
            <div><strong>${servico.nome_servico}</strong> - R$ ${servico.preco.toFixed(2)} 
            <small>(${servico.descricao || 'Sem descrição'})</small></div>
            <button class="icon-btn delete-btn" onclick="excluirItem('servicos', '${servico.id}', '${servico.nome_servico}')">🗑️</button>
        </div>`
    ).join('');
}

async function carregarDadosParaAgendamento() {
    const clienteSelect = document.getElementById('agendamento-cliente-id');
    const servicoSelect = document.getElementById('agendamento-servico-id');

    const { data: clientes, error: errClientes } = await supabase.from('clientes').select('id, nome').order('nome', { ascending: true });
    if (!errClientes) {
        clienteSelect.innerHTML = '<option value="">Selecione o Cliente</option>' + 
            clientes.map(c => `<option value="${c.id}">${c.nome}</option>`).join('');
    }

    const { data: servicos, error: errServicos } = await supabase.from('servicos').select('id, nome_servico').order('nome_servico', { ascending: true });
    if (!errServicos) {
        servicoSelect.innerHTML = '<option value="">Selecione o Serviço</option>' +
            servicos.map(s => `<option value="${s.id}">${s.nome_servico}</option>`).join('');
    }
}

async function cadastrarAgendamento(event) {
    event.preventDefault();

    const formAgendamento = document.getElementById('form-agendamento');
    const cliente_id = document.getElementById('agendamento-cliente-id').value;
    const servico_id = document.getElementById('agendamento-servico-id').value;
    const data_hora = document.getElementById('agendamento-data-hora').value;
    const observacoes = document.getElementById('agendamento-observacoes').value;

    const { error } = await supabase
        .from('agendamentos')
        .insert([{ 
            cliente_id: cliente_id,
            servico_id: servico_id,
            data_hora: data_hora,
            observacoes: observacoes,
            status: 'Agendado'
        }]);

    if (error) {
        alert('❌ Erro ao registrar agendamento: ' + error.message);
    } else {
        alert('✅ Agendamento registrado com sucesso!');
        formAgendamento.reset();
        carregarAgendamentos();
        document.getElementById('form-agendamento').style.display = 'none';
        document.getElementById('btn-show-agendamento-form').textContent = 'Registrar Novo Agendamento';
    }
}

async function carregarAgendamentos() {
    const listaAgendamentosDiv = document.getElementById('lista-agendamentos');
    
    const { data, error } = await supabase
        .from('agendamentos')
        .select(`
            id,
            data_hora,
            status,
            observacoes,
            clientes (nome, telefone),
            servicos (nome_servico, preco)
        `)
        .order('data_hora', { ascending: true });

    if (error) {
        listaAgendamentosDiv.innerHTML = `<p style="color: red;">Erro ao carregar agenda: ${error.message}</p>`;
        return;
    }

    if (data.length === 0) {
        listaAgendamentosDiv.innerHTML = '<p>Nenhum agendamento futuro encontrado.</p>';
        return;
    }
    
    listaAgendamentosDiv.innerHTML = data.map(ag => {
        const dataFormatada = new Date(ag.data_hora).toLocaleString('pt-BR');
        const statusClass = `status-${ag.status.toLowerCase()}`;
        const precoFormatado = ag.servicos && ag.servicos.preco ? `R$ ${ag.servicos.preco.toFixed(2)}` : 'N/A';
        const nomeAgendamento = `Agendamento em ${dataFormatada}`;
        
        return `<div class="item-lista">
            <div>
                <strong>${dataFormatada}</strong> - ${ag.servicos ? ag.servicos.nome_servico : 'Serviço Removido'} (${precoFormatado})<br>
                Cliente: ${ag.clientes ? ag.clientes.nome : 'Cliente Removido'} (${ag.clientes ? ag.clientes.telefone : 'N/A'})<br>
                <small>Obs: ${ag.observacoes || 'Nenhuma'}</small>
            </div>
            <div class="actions-group">
                <div class="${statusClass} status-tag">${ag.status}</div>
                <button onclick="mudarStatusAgendamento('${ag.id}', 'Concluído')">Marcar Concluído</button>
                <button class="icon-btn delete-btn" onclick="excluirItem('agendamentos', '${ag.id}', '${nomeAgendamento}')">🗑️</button>
            </div>
        </div>`;
    }).join('');
}

async function mudarStatusAgendamento(id, novoStatus) {
    if (!confirm(`Tem certeza que deseja mudar o status do agendamento ${id} para ${novoStatus}?`)) {
        return;
    }
    
    const { error } = await supabase
        .from('agendamentos')
        .update({ status: novoStatus })
        .eq('id', id); 

    if (error) {
        alert(`❌ Erro ao mudar status: ${error.message}`);
    } else {
        carregarAgendamentos();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const formCliente = document.getElementById('form-cliente');
    const formServico = document.getElementById('form-servico');
    const formAgendamento = document.getElementById('form-agendamento');
    const btnShowAgendamentoForm = document.getElementById('btn-show-agendamento-form');
    
    if (formCliente) formCliente.addEventListener('submit', cadastrarCliente);
    if (formServico) formServico.addEventListener('submit', cadastrarServico);
    if (formAgendamento) formAgendamento.addEventListener('submit', cadastrarAgendamento);
    
    if (btnShowAgendamentoForm) {
        btnShowAgendamentoForm.addEventListener('click', () => {
            const form = document.getElementById('form-agendamento');
            const isVisible = form.style.display === 'block';
            
            form.style.display = isVisible ? 'none' : 'block';
            btnShowAgendamentoForm.textContent = isVisible ? 'Registrar Novo Agendamento' : 'Ocultar Formulário';

            if (!isVisible) carregarDadosParaAgendamento(); 
        });
    }

    mostrarSecao('agendamentos'); 
});