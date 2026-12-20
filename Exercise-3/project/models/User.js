const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Fadlan geli magacaaga'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Fadlan geli email-kaaga'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Fadlan geli password'],
      minlength: [6, 'Password-ku waa inuu ka badnaadaa 6 xaraf'],
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
  },
  { timestamps: true }
);

// Mongoose v9: async pre-hook ma qaato `next`
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method lagu barbardhigo password-ka la soo geliyay iyo kan hash-garaysan
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);