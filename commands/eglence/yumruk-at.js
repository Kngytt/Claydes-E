const { hareketCalistir } = require('../../utils/oyun/hareket');
module.exports.run = (client, message, args, config) => hareketCalistir(client, message, args, config, 'punch', 'yumruk-at');
