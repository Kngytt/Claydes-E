const { AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const { kullaniciBul } = require('../../utils/core/yardimci');
async function avatarAl(user) {
 const url = user.displayAvatarURL({ extension: 'png', size: 512 });
 const adaylar = [
  url.replace('cdn.discordapp.com', 'media.micup.gg'),
  url.replace('cdn.discordapp.com', 'cdn.micup.gg'),
  url,
 ];
 for (const aday of adaylar) {
  try { return await loadImage(aday); } catch (error) {}
 }
 throw new Error('Avatar Ship komutundaki Micup/CDN yöntemleriyle yüklenemedi.');
}
function posterOlustur(avatar,user) {
 const W=1000,H=1400,c=createCanvas(W,H),x=c.getContext('2d');
 x.fillStyle='#d9bd82';x.fillRect(0,0,W,H);x.fillStyle='#ead8ad';x.fillRect(28,28,W-56,H-56);
 x.strokeStyle='#4a2d20';x.lineWidth=12;x.strokeRect(48,48,W-96,H-96);
 x.textAlign='center';x.fillStyle='#3b2419';x.font='bold 128px Georgia';x.fillText('WANTED',W/2,205);
 x.font='bold 48px Georgia';x.fillText('ÖLÜ YA DA DİRİ',W/2,280);
 const px=130,py=340,pw=740,ph=680;x.save();x.beginPath();x.rect(px,py,pw,ph);x.clip();
 const ratio=Math.max(pw/avatar.width,ph/avatar.height),dw=avatar.width*ratio,dh=avatar.height*ratio;
 x.filter='sepia(65%) contrast(115%) grayscale(35%)';x.drawImage(avatar,px+(pw-dw)/2,py+(ph-dh)/2,dw,dh);x.restore();
 x.strokeStyle='#4a2d20';x.lineWidth=8;x.strokeRect(px,py,pw,ph);
 const name=(user.username||user.globalName||'Kullanıcı').toLocaleUpperCase('tr-TR').slice(0,26);let size=62;x.font='bold '+size+'px Georgia';
 while(x.measureText(name).width>790&&size>26){size-=2;x.font='bold '+size+'px Georgia';}
 x.fillStyle='#3b2419';x.fillText(name,W/2,1125);x.fillStyle='#7d2c1b';x.font='bold 74px Georgia';x.fillText('$1,000,000 ÖDÜL',W/2,1235);
 x.fillStyle='#3b2419';x.font='bold 30px Georgia';x.fillText('YAKALAYANA NAKİT ÖDÜL',W/2,1290);
 return c.toBuffer('image/png');
}
module.exports.run=async(client,message,args)=>{
 try{const user=(await kullaniciBul(client,args[0]))||message.author,avatar=await avatarAl(user),file=new AttachmentBuilder(posterOlustur(avatar,user),{name:'wanted.png'});
 return message.reply({content:user.id===message.author.id?'🤠 Aranıyorsun!':'🤠 <@'+user.id+'> arananlar listesinde!',files:[file],allowedMentions:{users:[user.id],repliedUser:false}});
 }catch(error){console.error('[WANTED]',error);return message.reply('❌ Wanted posteri oluşturulamadı. Biraz sonra tekrar dene.');}
};
