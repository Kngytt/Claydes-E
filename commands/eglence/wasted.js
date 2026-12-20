const { AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const { kullaniciBul } = require('../../utils/core/yardimci');

async function avatarYukle(user) {
  const url=user.displayAvatarURL({extension:'png',size:512});
  const adaylar=[
    url.replace('cdn.discordapp.com','media.micup.gg'),
    url.replace('cdn.discordapp.com','cdn.micup.gg'),
    url
  ];
  for(const aday of adaylar){try{return await loadImage(aday);}catch(error){}}
  throw new Error('Avatar yüklenemedi.');
}
function wastedKarti(avatar,user){
  const W=1000,H=600,canvas=createCanvas(W,H),ctx=canvas.getContext('2d');
  const bg=ctx.createLinearGradient(0,0,W,H);
  bg.addColorStop(0,'#090909');bg.addColorStop(.5,'#242424');bg.addColorStop(1,'#080808');
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.filter='grayscale(100%) contrast(125%) brightness(55%)';
  const scale=Math.max(W/avatar.width,H/avatar.height),dw=avatar.width*scale,dh=avatar.height*scale;
  ctx.drawImage(avatar,(W-dw)/2,(H-dh)/2,dw,dh);ctx.restore();
  ctx.fillStyle='rgba(0,0,0,.48)';ctx.fillRect(0,0,W,H);
  const shade=ctx.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,'rgba(0,0,0,.05)');shade.addColorStop(1,'rgba(0,0,0,.75)');
  ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='900 142px Arial Black, Arial, sans-serif';
  ctx.lineWidth=10;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText('WASTED',W/2,H/2);
  ctx.fillStyle='#d71920';ctx.shadowColor='#a00000';ctx.shadowBlur=22;
  ctx.fillText('WASTED',W/2,H/2);ctx.shadowBlur=0;
  const name=user.username||user.globalName||'Kullanıcı';
  ctx.font='bold 34px Arial';ctx.fillStyle='#f1f1f1';ctx.fillText(name.slice(0,28),W/2,500);
  ctx.font='20px Arial';ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillText('CLAYDES • WASTED',W/2,548);
  return canvas.toBuffer('image/png');
}
module.exports.run=async(client,message,args)=>{
  try{
    const user=(await kullaniciBul(client,args[0]))||message.author;
    const avatar=await avatarYukle(user);
    const file=new AttachmentBuilder(wastedKarti(avatar,user),{name:'wasted.png'});
    return message.reply({
      content:user.id===message.author.id?'💀 **WASTED!**':'💀 <@'+user.id+'> için **WASTED!**',
      files:[file],allowedMentions:{users:[user.id],repliedUser:false}
    });
  }catch(error){
    console.error('[WASTED]',error);
    return message.reply('{carpi_emoji} Wasted görseli oluşturulamadı. Biraz sonra tekrar dene.');
  }
};
