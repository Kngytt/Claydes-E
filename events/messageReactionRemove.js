const { isle } = require('../utils/moderasyon/reaksiyonRol');

module.exports = {
  name: 'messageReactionRemove',
  async execute(client, reaction, user) {
    await isle(reaction, user, false);
  },
};
