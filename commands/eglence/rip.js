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
function ripGorseli(avatar,user) {
 const W=1100,H=620,c=createCanvas(W,H),x=c.getContext('2d'),bg=x.createLinearGradient(0,0,W,H);
 bg.addColorStop(0,'#050607');bg.addColorStop(.5,'#171a1d');bg.addColorStop(1,'#050607');x.fillStyle=bg;x.fillRect(0,0,W,H);
 x.strokeStyle='rgba(190,175,145,.65)';x.lineWidth=3;x.strokeRect(18,18,W-36,H-36);
 const cx=270,cy=300,r=190;x.save();x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.clip();
 const side=Math.min(avatar.width,avatar.height),sx=(avatar.width-side)/2,sy=(avatar.height-side)/2;
 x.filter='grayscale(100%) contrast(110%)';x.drawImage(avatar,sx,sy,side,side,cx-r,cy-r,r*2,r*2);x.restore();
 x.strokeStyle='#b8a98b';x.lineWidth=5;x.beginPath();x.arc(cx,cy,r+8,0,Math.PI*2);x.stroke();
 const center=740;x.textAlign='center';x.fillStyle='#b8a98b';x.font='bold 22px Arial';x.fillText('A N I S I N A',center,100);
 x.fillStyle='#e8e6df';x.font='bold 125px Georgia';x.fillText('R.I.P',center,245);
 x.strokeStyle='rgba(184,169,139,.5)';x.beginPath();x.moveTo(560,295);x.lineTo(920,295);x.stroke();
 const name=(user.username||user.globalName||'Kullanıcı').slice(0,22);let size=44;x.font='bold '+size+'px Arial';
 while(x.measureText(name).width>410&&size>24){size-=2;x.font='bold '+size+'px Arial';}
 x.fillStyle='#fff';x.fillText(name,center,370);x.fillStyle='rgba(228,224,214,.75)';x.font='22px Georgia';x.fillText('Huzur içinde uyu',center,430);
 x.fillStyle='#d6c39d';x.font='bold 36px Georgia';x.fillText('✦',center,510);x.fillStyle='rgba(228,224,214,.4)';x.font='14px Arial';x.fillText('SONSUZLUĞA UĞURLANDI',center,550);
 return c.toBuffer('image/png');
}
module.exports.run=async(client,message,args)=>{
 try{const user=(await kullaniciBul(client,args[0]))||message.author,avatar=await avatarAl(user),file=new AttachmentBuilder(ripGorseli(avatar,user),{name:'rip.png'});
 return message.reply({content:user.id===message.author.id?'🪦 Kendi anısına...':'🪦 <@'+user.id+'> anısına...',files:[file],allowedMentions:{users:[user.id],repliedUser:false}});
 }catch(error){console.error('[RIP]',error);return message.reply('❌ R.I.P görseli oluşturulamadı. Biraz sonra tekrar dene.');}
};
