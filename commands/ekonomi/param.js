const eko = require('../../utils/ekonomi/ekonomi');
const { basariEmbed, kullaniciBul } = require('../../utils/core/yardimci');

module.exports.run = async (client, message, args, config) => {
  const hedef = (await kullaniciBul(client, args[0])) || message.author;
  const k = await eko.hesapGetir(hedef.id);
  message.reply({ embeds: [basariEmbed(config.t('bal', { ad: hedef.username, coin: eko.sayi(k.coin) }))], allowedMentions: { repliedUser: false } });
};
