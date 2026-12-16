const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    bookingCode: {
        type: String,
        required: true,
        unique: true
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    courtId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Court',
        required: true
    },

    timeSlotId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TimeSlot',
        required: true
    },

    bookingDate: {
        type: String,
        required: true,
        match: /^\d{4}-\d{2}-\d{2}$/
    },

    totalPrice: {
        type: Number,
        required: true,
        min: 0
    },

    note: {
        type: String,
        default: ''
    },

    status: {
        type: String,
        enum: [
            'pending',
            'confirmed',
            'completed',
            'cancelled'
        ],
        default: 'pending'
    },

    isReserved: {
        type: Boolean,
        default: true
    },

    customerConfirmed: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

// Ngăn đặt trùng sân, ngày và khung giờ
bookingSchema.index({
    courtId: 1,
    timeSlotId: 1,
    bookingDate: 1
}, {
    unique: true,
    partialFilterExpression: {
        isReserved: true
    }
});

module.exports = mongoose.model('Booking', bookingSchema);
