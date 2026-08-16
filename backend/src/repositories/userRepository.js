const { User } = require('../models');

class UserRepository {
  /**
   * Find all users (excluding passwords).
   */
  async findAll() {
    return User.findAll({
      order: [['name', 'ASC']],
    });
  }

  /**
   * Find a user by ID.
   */
  async findById(id) {
    return User.findByPk(id);
  }

  /**
   * Find a user by email (including password for auth).
   */
  async findByEmail(email) {
    return User.scope('withPassword').findOne({ where: { email } });
  }

  /**
   * Create a new user.
   */
  async create(data) {
    return User.create(data);
  }

  /**
   * Check if email exists.
   */
  async emailExists(email) {
    const count = await User.count({ where: { email } });
    return count > 0;
  }
}

module.exports = new UserRepository();
