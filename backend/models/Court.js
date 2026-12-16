const mongoose = require('mongoose');

const courtSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    sportType: {
        type: String,
        enum: [
            'football',
            'badminton',
            'tennis',
            'pickleball'
        ],
        required: true
    },

    description: {
        type: String,
        default: ''
    },

    location: {
        type: String,
        required: true
    },

    image: {
        type: String,
        default: ''
    },

    capacity: {
        type: Number,
        required: true,
        min: 1
    },

    status: {
        type: String,
        enum: ['active', 'maintenance', 'inactive'],
        default: 'active'
    }

}, { timestamps: true });

module.exports = mongoose.model('Court', courtSchema);
