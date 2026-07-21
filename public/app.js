// Set today's date as default
document.getElementById('date').valueAsDate = new Date();

// Load expenses on page load
loadExpenses();

// Form submission
document.getElementById('expenseForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const amount = document.getElementById('amount').value;
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;

    try {
        const response = await fetch('/expenses', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount, category, date })
        });

        if (response.ok) {
            e.target.reset();
            document.getElementById('date').valueAsDate = new Date();
            loadExpenses();
        }
    } catch (error) {
        console.error('Error adding expense:', error);
    }
});

// Load and display expenses
async function loadExpenses() {
    try {
        const response = await fetch('/expenses');
        const expenses = await response.json();
        displayExpenses(expenses);
    } catch (error) {
        console.error('Error loading expenses:', error);
    }
}

// Display expenses in table
function displayExpenses(expenses) {
    const tbody = document.getElementById('expenseList');
    const noDataMsg = document.getElementById('noExpenses');
    const table = document.getElementById('expenseTable');

    tbody.innerHTML = '';

    if (expenses.length === 0) {
        table.classList.add('hidden');
        noDataMsg.classList.remove('hidden');
        document.getElementById('totalAmount').textContent = '0.00';
        return;
    }

    table.classList.remove('hidden');
    noDataMsg.classList.add('hidden');

    let total = 0;

    expenses.sort((a, b) => new Date(b.date) - new Date(a.date));

    expenses.forEach(expense => {
        total += expense.amount;
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(expense.date)}</td>
            <td>${expense.category}</td>
            <td>$${expense.amount.toFixed(2)}</td>
            <td><button class="delete" onclick="deleteExpense('${expense.id}')">Delete</button></td>
        `;
        tbody.appendChild(row);
    });

    document.getElementById('totalAmount').textContent = total.toFixed(2);
}

// Delete expense
async function deleteExpense(id) {
    try {
        const response = await fetch(`/expenses/${id}`, { method: 'DELETE' });
        if (response.ok) {
            loadExpenses();
        }
    } catch (error) {
        console.error('Error deleting expense:', error);
    }
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}
