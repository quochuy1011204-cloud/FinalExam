require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const Booking = require('./models/Booking');
const TimeSlot = require('./models/TimeSlot');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await connectDB();

        await Booking.createIndexes();
        await TimeSlot.createIndexes();

        app.listen(PORT, '0.0.0.0', () => {
    console.log(`SPORT ARENA SERVER ONLINE`);
    console.log(`Server running on port ${PORT}`);
});

    } catch (error) {
        console.error('Startup failed:', error.message);
        process.exit(1);
    }
};

startServer();
