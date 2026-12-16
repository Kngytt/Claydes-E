const { gonder } = require('../../utils/ekonomi/populerlik');
module.exports.run = (client, message, args, config) => gonder(client, message, args, config, 'gul');
