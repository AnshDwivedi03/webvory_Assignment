const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/userRepository');
const ApiError = require('../utils/ApiError');

class UserService {
  /**
   * Get all users.
   */
  async getAllUsers() {
    return userRepository.findAll();
  }

  /**
   * Create a new user (admin only).
   */
  async createUser({ name, email, password, role }) {
    const exists = await userRepository.emailExists(email);
    if (exists) {
      throw ApiError.conflict('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await userRepository.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'member',
    });

    // Return user without password
    return userRepository.findById(user.id);
  }
}

module.exports = new UserService();
