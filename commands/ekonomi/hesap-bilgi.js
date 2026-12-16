const { AttachmentBuilder } = require('discord.js');
const eko = require('../../utils/ekonomi/ekonomi');
const { kullaniciBul } = require('../../utils/core/yardimci');
const { hesapKarti } = require('../../utils/oyun/gorsel');

module.exports.run = async (client, message, args, config) => {
  const hedef = (await kullaniciBul(client, args[0])) || message.author;
  const hesap = await eko.hesapGetir(hedef.id);
  const kart = await hesapKarti({
    user: hedef,
    hesap,
    botAdi: client.user.username,
    tr: config.t,
    dil: config.dil,
    eko,
  });
  return message.reply({
    files: [new AttachmentBuilder(kart, { name: 'hesap.png' })],
    allowedMentions: { repliedUser: false },
  });
};
