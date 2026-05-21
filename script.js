// Elementos de Navegação das Views
const views = {
    login: document.getElementById('login-view'),
    register: document.getElementById('register-view'),
    twoFactor: document.getElementById('two-factor-view'),
    dashboard: document.getElementById('dashboard-view')
};

let tempEmailFor2FA = null;
let generated2FACode = null;

function showView(viewName) {
    Object.values(views).forEach(view => view.classList.remove('active'));
    views[viewName].classList.add('active');
}

// Navegação entre links
document.getElementById('go-to-register').addEventListener('click', (e) => { 
    e.preventDefault(); 
    showView('register'); 
});

document.getElementById('go-to-login').addEventListener('click', (e) => { 
    e.preventDefault(); 
    showView('login'); 
});

document.getElementById('cancel-2fa').addEventListener('click', (e) => { 
    e.preventDefault(); 
    tempEmailFor2FA = null; 
    generated2FACode = null; 
    showView('login'); 
});

// Cadastro do Usuário Dono
document.getElementById('register-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    let users = JSON.parse(localStorage.getItem('sysUsers')) || {};
    if (users[email]) { 
        alert('Este e-mail já tem uma conta!'); 
        return; 
    }

    // Salva o usuário e já cria uma lista vazia de "pessoas"
    users[email] = { name: name, password: password, peopleList: [] };
    localStorage.setItem('sysUsers', JSON.stringify(users));

    alert('Sua conta foi criada! Faça login.');
    this.reset();
    showView('login');
});

// Login (Etapa 1)
document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    let users = JSON.parse(localStorage.getItem('sysUsers')) || {};

    if (users[email] && users[email].password === password) {
        tempEmailFor2FA = email;
        generated2FACode = Math.floor(100000 + Math.random() * 900000).toString();
        alert(`CÓDIGO DE ACESSO:\n${generated2FACode}`);
        this.reset();
        showView('twoFactor');
    } else {
        alert('E-mail ou senha incorretos.');
    }
});

// 2FA (Etapa 2) e Iniciar Dashboard
document.getElementById('two-factor-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const inputCode = document.getElementById('two-factor-code').value;

    if (inputCode === generated2FACode) {
        sessionStorage.setItem('loggedInUser', tempEmailFor2FA);
        iniciarDashboard(tempEmailFor2FA);
        
        this.reset();
        tempEmailFor2FA = null;
        generated2FACode = null;
        showView('dashboard');
    } else {
        alert('Código incorreto!');
    }
});

// Logout
document.getElementById('logout-btn').addEventListener('click', () => {
    sessionStorage.removeItem('loggedInUser');
    showView('login');
});

// --- LÓGICA DO DASHBOARD (CADASTRO INTERNO) ---

function iniciarDashboard(email) {
    let users = JSON.parse(localStorage.getItem('sysUsers'));
    document.getElementById('user-name-display').innerText = users[email].name;
    renderizarLista(email);
}

// Adicionar nova pessoa dentro do sistema
document.getElementById('add-person-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const activeUser = sessionStorage.getItem('loggedInUser');
    if (!activeUser) return;

    const newPersonName = document.getElementById('person-name').value;
    const newPersonEmail = document.getElementById('person-email').value;

    let users = JSON.parse(localStorage.getItem('sysUsers'));
    
    // Garante que o array existe
    if (!users[activeUser].peopleList) {
        users[activeUser].peopleList = [];
    }

    // Adiciona a pessoa à lista do usuário logado
    users[activeUser].peopleList.push({ name: newPersonName, email: newPersonEmail });
    localStorage.setItem('sysUsers', JSON.stringify(users));

    this.reset();
    renderizarLista(activeUser); // Atualiza a tela
});

// Renderizar a lista na tela
function renderizarLista(email) {
    let users = JSON.parse(localStorage.getItem('sysUsers'));
    let listaContainer = document.getElementById('people-list');
    listaContainer.innerHTML = ''; // Limpa a lista antes de desenhar

    let pessoas = users[email].peopleList || [];

    if (pessoas.length === 0) {
        listaContainer.innerHTML = '<li><span style="color:#999;">Nenhuma pessoa cadastrada ainda.</span></li>';
        return;
    }

    pessoas.forEach((pessoa, index) => {
        let li = document.createElement('li');
        li.innerHTML = `
            <div>
                <strong>${pessoa.name}</strong>
                <span>${pessoa.email}</span>
            </div>
            <button class="delete-btn" onclick="excluirPessoa(${index})">Excluir</button>
        `;
        listaContainer.appendChild(li);
    });
}

// Excluir pessoa da lista
window.excluirPessoa = function(index) {
    const activeUser = sessionStorage.getItem('loggedInUser');
    let users = JSON.parse(localStorage.getItem('sysUsers'));

    // Remove o item pelo número (index)
    users[activeUser].peopleList.splice(index, 1);
    localStorage.setItem('sysUsers', JSON.stringify(users));

    renderizarLista(activeUser); // Atualiza a tela
}

// Manter sessão ao atualizar a página
window.onload = () => {
    const activeUser = sessionStorage.getItem('loggedInUser');
    if (activeUser) {
        let users = JSON.parse(localStorage.getItem('sysUsers'));
        if (users && users[activeUser]) {
            iniciarDashboard(activeUser);
            showView('dashboard');
        }
    }
};