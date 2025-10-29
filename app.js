const AUTH_URL = 'http://localhost:5000/auth';
const EXPENSE_URL = 'http://localhost:5000/api/expenses';
let authToken = null;
let editingExpenseId = null;

function showView(viewId) {
    document.getElementById('signup-view').style.display = 'none';
    document.getElementById('login-view').style.display = 'none';
    document.getElementById('dashboard-view').style.display = 'none';
    document.getElementById(viewId).style.display = 'block';
}

document.getElementById('signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('signup-username').value;
    const password = document.getElementById('signup-password').value;

    const response = await fetch(`${AUTH_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
    });
    const data = await response.json();
    document.getElementById('signup-message').textContent = data.message;
    if (response.ok) {
        setTimeout(() => {
            showView('login-view');
            document.getElementById('signup-message').textContent = '';
        }, 1200);
    }
});

document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    const response = await fetch(`${AUTH_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
    });
    const data = await response.json();
    if (response.ok) {
        authToken = data.token;
        showView('dashboard-view');
        loadExpenses();
        document.getElementById('login-message').textContent = '';
    } else {
        document.getElementById('login-message').textContent = data.message;
    }
});

document.getElementById('expense-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!authToken) {
        alert('Please login first!');
        return;
    }
    const expenseName = document.getElementById('expense-name').value;
    const expenseAmount = Number(document.getElementById('expense-amount').value);

    if (expenseAmount <= 0) {
        alert('Amount must be a positive number!');
        return;
    }

    const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` };
    const response = await fetch(EXPENSE_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify({ name: expenseName, amount: expenseAmount }),
    });

    if (response.ok) {
        document.getElementById('expense-name').value = '';
        document.getElementById('expense-amount').value = '';
        loadExpenses();
    } else {
        alert('Failed to add expense');
    }
});

async function loadExpenses() {
    if (!authToken) {
        document.getElementById('expense-list').innerHTML = '';
        return;
    }
    const headers = { 'Authorization': `Bearer ${authToken}` };
    const response = await fetch(EXPENSE_URL, { headers });
    if (response.ok) {
        const expenses = await response.json();
        const expenseList = document.getElementById('expense-list');
        expenseList.innerHTML = '';
        expenses.forEach(expense => {
            const li = document.createElement('li');
            li.textContent = `${expense.name}: $${expense.amount} `;

            const editBtn = document.createElement('button');
            editBtn.textContent = 'Edit';
            editBtn.style.marginLeft = '10px';
            editBtn.onclick = () => showEditModal(expense);
            li.appendChild(editBtn);

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';
            deleteBtn.style.marginLeft = '10px';
            deleteBtn.onclick = () => deleteExpense(expense._id || expense.id);
            li.appendChild(deleteBtn);

            expenseList.appendChild(li);
        });
    } else {
        document.getElementById('expense-list').innerHTML = '<li>Unable to load expenses</li>';
    }
}

async function deleteExpense(expenseId) {
    if (!authToken || !expenseId) return;
    if (!confirm('Are you sure you want to delete this expense?')) return;
    const headers = { 'Authorization': `Bearer ${authToken}` };
    const response = await fetch(`${EXPENSE_URL}/${expenseId}`, {
        method: 'DELETE',
        headers,
    });
    if (response.ok) {
        loadExpenses();
    } else {
        alert('Failed to delete expense');
    }
}

function showEditModal(expense) {
    editingExpenseId = expense._id || expense.id;
    document.getElementById('edit-expense-name').value = expense.name;
    document.getElementById('edit-expense-amount').value = expense.amount;
    document.getElementById('edit-modal').style.display = 'block';
}


document.getElementById('cancel-edit').onclick = () => {
    document.getElementById('edit-modal').style.display = 'none';
    editingExpenseId = null;
};

document.getElementById('edit-expense-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!authToken || !editingExpenseId) return;
    const name = document.getElementById('edit-expense-name').value;
    const amount = Number(document.getElementById('edit-expense-amount').value);

    if (amount <= 0) {
        alert('Amount must be a positive number!');
        return;
    }

    const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` };
    const response = await fetch(`${EXPENSE_URL}/${editingExpenseId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ name, amount }),
    });
    if (response.ok) {
        document.getElementById('edit-modal').style.display = 'none';
        editingExpenseId = null;
        loadExpenses();
    } else {
        alert('Failed to edit expense');
    }
});


document.getElementById('to-login').onclick = () => showView('login-view');
document.getElementById('to-signup').onclick = () => showView('signup-view');
document.getElementById('logout-btn').onclick = () => {
    authToken = null;
    showView('login-view');
    document.getElementById('expense-list').innerHTML = '';
};

showView('signup-view');