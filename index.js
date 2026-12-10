require('dotenv').config();
const express = require('express');
const connectdb = require('./config/taskdb');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
app.use(express.json());

app.get('/',(req,res) => {
    res.send('API is running........')
});

app.use('/api/tasks', taskRoutes)

// Global error handling
app.use((err,req,res,next) => {
    console.error(err.stack);
    res.status(500).json({message: 'Internal server error'});
})

const PORT = process.nextTick.PORT || 5002;

const startServer = async()=>{
    await connectdb();
    app.listen(PORT, ()=>{
        console.log(`Server running on http://localhost:${PORT}`);
    });
};

startServer();