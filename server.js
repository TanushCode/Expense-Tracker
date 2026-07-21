const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const IS_VERCEL = process.env.VERCEL === '1';
let cachedConnectionPromise = null;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const expenseSchema = new mongoose.Schema(
    {
        amount: { type: Number, required: true },
        category: { type: String, required: true, trim: true },
        date: { type: Date, required: true }
    },
    { timestamps: true }
);

const Expense = mongoose.model('Expense', expenseSchema);

function getMongoUri() {
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
    return typeof uri === 'string' ? uri.trim() : '';
}

function validateMongoUri(mongoUri) {
    if (!mongoUri) {
        return 'Missing Mongo URI. Set MONGODB_URI in environment variables.';
    }

    if (!/^mongodb(\+srv)?:\/\//i.test(mongoUri)) {
        return 'Mongo URI must start with mongodb:// or mongodb+srv://.';
    }

    const uriWithoutQuery = mongoUri.split('?')[0];
    const lastSlashIndex = uriWithoutQuery.lastIndexOf('/');
    const dbName = lastSlashIndex >= 0 ? uriWithoutQuery.slice(lastSlashIndex + 1).trim() : '';

    if (!dbName) {
        return 'Mongo URI must include a database name, e.g. ...mongodb.net/expense_tracker?retryWrites=true&w=majority';
    }

    return null;
}

async function connectToDatabase() {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    const mongoUri = getMongoUri();
    const validationError = validateMongoUri(mongoUri);

    if (validationError) {
        throw new Error(validationError);
    }

    if (!cachedConnectionPromise) {
        cachedConnectionPromise = mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 10000
        });
    }

    try {
        await cachedConnectionPromise;
        return mongoose.connection;
    } catch (error) {
        cachedConnectionPromise = null;
        throw new Error(
            `${error.message}. Verify the database name in MONGODB_URI and ensure MongoDB Atlas network access allows Vercel.`
        );
    }
}

function serializeExpense(expenseDoc) {
    return {
        id: expenseDoc._id.toString(),
        amount: expenseDoc.amount,
        category: expenseDoc.category,
        date: expenseDoc.date
    };
}

app.get('/health', async (req, res) => {
    try {
        await connectToDatabase();
        res.json({
            ok: true,
            dbState: mongoose.connection.readyState
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            error: error.message
        });
    }
});

app.use('/expenses', async (req, res, next) => {
    try {
        await connectToDatabase();
        next();
    } catch (error) {
        console.error('Database initialization failed:', error.message);
        res.status(500).json({
            error: 'Database unavailable',
            details: IS_VERCEL
                ? 'Check Vercel env var MONGODB_URI and MongoDB Atlas network/database settings.'
                : error.message
        });
    }
});

// GET /expenses - Get all expenses
app.get('/expenses', async (req, res) => {
    try {
        const expenses = await Expense.find().sort({ date: -1 });
        res.json(expenses.map(serializeExpense));
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch expenses' });
    }
});

// POST /expenses - Add expense
app.post('/expenses', async (req, res) => {
    const { amount, category, date } = req.body;

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || !category || !date) {
        return res.status(400).json({ error: 'Amount, category, and date are required' });
    }

    try {
        const newExpense = await Expense.create({
            amount: parsedAmount,
            category,
            date
        });

        res.status(201).json(serializeExpense(newExpense));
    } catch (error) {
        res.status(500).json({ error: 'Failed to add expense' });
    }
});

// DELETE /expenses/:id - Delete expense
app.delete('/expenses/:id', async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid expense id' });
    }

    try {
        const deletedExpense = await Expense.findByIdAndDelete(id);

        if (!deletedExpense) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        res.json({ message: 'Expense deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete expense' });
    }
});

async function startServer() {
    try {
        await connectToDatabase();
        console.log('Connected to MongoDB');
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('MongoDB connection failed:', error.message);
        process.exit(1);
    }
}

if (require.main === module) {
    startServer();
}

module.exports = app;
