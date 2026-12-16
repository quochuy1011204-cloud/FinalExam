const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema({
    courtId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Court',
        required: true
    },

    startDate: {
        type: Date,
        required: true
    },

    endDate: {
        type: Date,
        required: true
    },

    reason: {
        type: String,
        required: true,
        trim: true
    },

    cost: {
        type: Number,
        default: 0,
        min: 0
    },

    note: {
        type: String,
        default: ''
    },

    status: {
        type: String,
        enum: [
            'scheduled',
            'processing',
            'completed',
            'cancelled'
        ],
        default: 'scheduled'
    }

}, { timestamps: true });

maintenanceSchema.pre('validate', function () {
    if (this.endDate <= this.startDate) {
        this.invalidate(
            'endDate',
            'Ngày kết thúc phải sau ngày bắt đầu'
        );
    }
});

module.exports = mongoose.model(
    'Maintenance',
    maintenanceSchema
);
