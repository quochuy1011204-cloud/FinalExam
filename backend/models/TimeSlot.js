const mongoose = require('mongoose');

const timeSlotSchema = new mongoose.Schema({
    courtId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Court',
        required: true
    },

    startTime: {
        type: String,
        required: true,
        match: /^([01]\d|2[0-3]):[0-5]\d$/
    },

    endTime: {
        type: String,
        required: true,
        match: /^([01]\d|2[0-3]):[0-5]\d$/
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    active: {
        type: Boolean,
        default: true
    }

}, { timestamps: true });

timeSlotSchema.pre('validate', function () {
    if (this.endTime <= this.startTime) {
        this.invalidate(
            'endTime',
            'Giờ kết thúc phải sau giờ bắt đầu'
        );
    }
});

timeSlotSchema.index({
    courtId: 1,
    startTime: 1,
    endTime: 1
}, { unique: true });

module.exports = mongoose.model('TimeSlot', timeSlotSchema);
