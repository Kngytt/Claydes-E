const {
 ActionRowBuilder,ButtonBuilder,ButtonStyle,ChannelSelectMenuBuilder,ChannelType,
 PermissionFlagsBits,StringSelectMenuBuilder,ModalBuilder,TextInputBuilder,TextInputStyle,EmbedBuilder
}=require('discord.js');
const Oyun=require('../../models/Oyun');
const ekOyunlar=require('../../utils/oyun/ekOyunlar');
const GAMES=[
 {key:'sayi',label:'Sayı Saymaca',emoji:'🔢',description:'Üyeler sırayla bir sonraki sayıyı yazar.'},
 {key:'bom',label:'Bom Oyunu',emoji:'💣',description:"Beşin katlarında sayı yerine bom yazılır."},
 {key:'kelime',label:'Kelime Türetme',emoji:'🔤',description:'Her kelime öncekinin son harfiyle başlar.'},
 {key:'tuttu',label:'Tuttu / Tutmadı',emoji:'🎯',description:'Üyeler sırayla tuttu veya tutmadı yazar.'},
 {key:'sayiTahmini',label:'Sayı Tahmini',emoji:'🎲',description:'Botun tuttuğu sayıyı bulmaya çalış.'},
 {key:'hizliYaz',label:'Hızlı Yaz',emoji:'⚡',description:'Kelimeyi en hızlı yazan kazanır.'},
 {key:'adamAsmaca',label:'Adam Asmaca',emoji:'🪢',description:'Gizli kelimeyi harfleri tahmin ederek bul.'}
];
const MAP=new Map(GAMES.map(g=>[g.key,g]));
const COLORS={sayi:0x3498db,kelime:0xe67e22,bom:0xed4245,tuttu:0xeb459e,sayiTahmini:0xf0b232,hizliYaz:0x26d9ff,adamAsmaca:0x9b7bff};
const cid=(sid,a)=>'claygames:'+sid+':'+a;
const parse=(s,sid)=>s?.startsWith('claygames:'+sid+':')?s.slice(('claygames:'+sid+':').length):null;
const channelOk=c=>c&&[ChannelType.GuildText,ChannelType.GuildAnnouncement].includes(c.type);
const chLabel=(guild,id)=>id?(guild.channels.cache.has(id)?'<#'+id+'>':'Kanal bulunamadı'):'Ayarlanmadı';
async function dashboard(guild,sid,selected='sayi',notice=''){
 const records=await Oyun.find({guildId:guild.id}).lean(),byType=new Map(records.map(r=>[r.type,r]));
 const game=MAP.get(selected)||GAMES[0];
 const summary=GAMES.map(g=>{const r=byType.get(g.key);return (r?'🟢':'⚪')+' '+g.emoji+' **'+g.label+'** — '+chLabel(guild,r?.channelId);});
 const embed=new EmbedBuilder().setColor(records.length?0x57f287:0x5865f2).setTitle('{oyun_emoji} Oyun Sistemleri')
  .setDescription('Yedi oyunu tek panelden kurabilir ve yönetebilirsin.\n\n**Kurulu oyun: '+records.length+'/'+GAMES.length+'**\n'+summary.join('\n')+'\n\n━━━━━━━━━━━━━━━━━━━━\n'+game.emoji+' **'+game.label+'**\n'+game.description+'\n**Mevcut kanal:** '+chLabel(guild,byType.get(game.key)?.channelId)+(notice?'\n\n✅ '+notice:''))
  .setFooter({text:'Önce oyunu seç, ardından kanalını belirle. Kanal Ara butonunu da kullanabilirsin.'});
 const gameRow=new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId(cid(sid,'game')).setPlaceholder('Ayarlamak istediğin oyunu seç').addOptions(GAMES.map(g=>({label:g.label,value:g.key,description:g.description,emoji:g.emoji,default:g.key===game.key}))));
 const channelRow=new ActionRowBuilder().addComponents(new ChannelSelectMenuBuilder().setCustomId(cid(sid,'channel:'+game.key)).setPlaceholder(game.label+' için kanal seç').setChannelTypes(ChannelType.GuildText,ChannelType.GuildAnnouncement).setMinValues(1).setMaxValues(1));
 const buttons=new ActionRowBuilder().addComponents(
  new ButtonBuilder().setCustomId(cid(sid,'search:'+game.key)).setLabel('Kanal Ara').setEmoji('🔎').setStyle(ButtonStyle.Secondary),
  new ButtonBuilder().setCustomId(cid(sid,'list')).setLabel('Ayarları Listele').setEmoji('📋').setStyle(ButtonStyle.Primary),
  new ButtonBuilder().setCustomId(cid(sid,'reset')).setLabel('Tümünü Sıfırla').setEmoji('🗑️').setStyle(ButtonStyle.Danger).setDisabled(!records.length)
 );
 return {embeds:[embed],components:[gameRow,channelRow,buttons],allowedMentions:{parse:[]}};
}
async function listPayload(guild,sid,page=0){
 const records=await Oyun.find({guildId:guild.id}).lean(),size=5,count=Math.max(1,Math.ceil(records.length/size));
 page=Math.min(Math.max(Number(page)||0,0),count-1);
 const lines=records.slice(page*size,(page+1)*size).map((r,i)=>'**'+(page*size+i+1)+'. '+(MAP.get(r.type)?.emoji||'🎮')+' '+(MAP.get(r.type)?.label||r.type)+'**\n📍 '+chLabel(guild,r.channelId));
 const embed=new EmbedBuilder().setColor(0x2b9eb3).setTitle('{liste_emoji} Kurulu Oyunlar').setDescription(lines.length?lines.join('\n\n'):'Bu sunucuda ayarlanmış oyun yok.').setFooter({text:'Sayfa '+(page+1)+'/'+count+' • Ayar silmek için aşağıdan oyunu seç.'});
 const rows=[];
 if(records.length)rows.push(new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId(cid(sid,'delete')).setPlaceholder('Silmek istediğin oyun ayarını seç').addOptions(records.slice(page*size,(page+1)*size).map(r=>({label:MAP.get(r.type)?.label||r.type,value:r.type,emoji:MAP.get(r.type)?.emoji||'🎮'})))));
 rows.push(new ActionRowBuilder().addComponents(
  new ButtonBuilder().setCustomId(cid(sid,'page:'+(page-1))).setEmoji('⬅️').setStyle(ButtonStyle.Secondary).setDisabled(page===0),
  new ButtonBuilder().setCustomId(cid(sid,'page:'+(page+1))).setEmoji('➡️').setStyle(ButtonStyle.Secondary).setDisabled(page>=count-1),
  new ButtonBuilder().setCustomId(cid(sid,'dashboard')).setLabel('Panele Dön').setStyle(ButtonStyle.Primary)
 ));
 return {embeds:[embed],components:rows,allowedMentions:{parse:[]}};
}
function searchPayload(guild,sid,type,query){
 const q=String(query||'').trim().toLocaleLowerCase('tr-TR'),idMatch=(q.match(/^<#(\d+)>$/)||[])[1]||(/^\d{15,25}$/.test(q)?q:null);
 const found=[...guild.channels.cache.values()].filter(channelOk).filter(c=>idMatch?c.id===idMatch:c.name.toLocaleLowerCase('tr-TR').includes(q)).slice(0,25);
 const embed=new EmbedBuilder().setColor(COLORS[type]||0x5865f2).setTitle('{ara_emoji} Kanal Arama Sonuçları').setDescription(found.length?query+' için **'+found.length+'** kanal bulundu.':query+' için kanal bulunamadı.');
 const rows=[];
 if(found.length)rows.push(new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId(cid(sid,'found:'+type)).setPlaceholder('Bulunan kanalı seç').addOptions(found.map(c=>({label:c.name.slice(0,100),value:c.id,description:'#'+c.name})))));
 rows.push(new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(cid(sid,'search:'+type)).setLabel('Yeniden Ara').setEmoji('🔎').setStyle(ButtonStyle.Secondary),new ButtonBuilder().setCustomId(cid(sid,'dashboard')).setLabel('Panele Dön').setStyle(ButtonStyle.Primary)));
 return {embeds:[embed],components:rows,allowedMentions:{parse:[]}};
}
async function assign(guild,channel,type){
 if(!MAP.has(type)||!channelOk(channel))throw new Error('Geçersiz oyun veya kanal.');
 const occupied=await Oyun.findOne({guildId:guild.id,channelId:channel.id});
 if(occupied&&occupied.type!==type)throw new Error('Bu kanal başka bir oyun için kullanılıyor.');
 const data={guildId:guild.id,type,channelId:channel.id,state:{}};
 if(type==='sayi')data.sayi={mevcutSayi:1,sonKullaniciId:null};
 if(type==='kelime')data.kelime={sonKelime:'elma',sonKullaniciId:null,kullanilanKelimeler:['elma'],sayac:0};
 const saved=await Oyun.findOneAndUpdate({guildId:guild.id,type},{$set:data},{upsert:true,new:true,setDefaultsOnInsert:true});
 if(['bom','tuttu','sayiTahmini','hizliYaz','adamAsmaca'].includes(type))await ekOyunlar.kurulumBaslat(channel,saved,Object.assign(k=>k,{dil:'tr'}));
 else await channel.send({embeds:[new EmbedBuilder().setColor(COLORS[type]).setTitle(type==='sayi'?'🔢 Sayı Saymaca':'🔤 Kelime Türetme').setDescription(type==='sayi'?'Oyun bu kanalda başlatıldı. İlk sayı: **1**':'Oyun bu kanalda başlatıldı. İlk kelime: **ELMA** — devam harfi: **A**')]});
}
module.exports.run=async(client,message)=>{
 if(!message.member?.permissions?.has(PermissionFlagsBits.Administrator))return message.reply('{carpi_emoji} Bu komutu kullanmak için Yönetici yetkisi gerekiyor.');
 const sid=message.id;let selected='sayi';
 const msg=await message.reply(await dashboard(message.guild,sid,selected));
 const collector=msg.createMessageComponentCollector({time:10*60*1000});
 collector.on('collect',async i=>{
  try{
   const a=parse(i.customId,sid);if(!a)return;
   if(i.user.id!==message.author.id)return i.reply({content:'Bu paneli yalnızca komutu kullanan kişi kullanabilir.',ephemeral:true});
   if(a==='list')return i.update(await listPayload(message.guild,sid,0));
   if(a.startsWith('page:'))return i.update(await listPayload(message.guild,sid,Number(a.slice(5))));
   if(a==='delete'){await Oyun.findOneAndDelete({guildId:message.guild.id,type:i.values[0]});return i.update(await listPayload(message.guild,sid,0));}
   if(a==='dashboard')return i.update(await dashboard(message.guild,sid,selected));
   if(a==='game'){selected=i.values[0];return i.update(await dashboard(message.guild,sid,selected));}
   if(a==='reset'){
    const n=await Oyun.countDocuments({guildId:message.guild.id});
    const embed=new EmbedBuilder().setColor(0xed4245).setTitle('{uyari_emoji} Tüm Oyun Ayarlarını Sıfırla').setDescription('Kayıtlı **'+n+'** oyun-kanal eşleşmesinin tamamı kaldırılacak. Oyun mesajları silinmez.');
    return i.update({embeds:[embed],components:[new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(cid(sid,'confirm-reset')).setLabel('Evet, tümünü sıfırla').setStyle(ButtonStyle.Danger),new ButtonBuilder().setCustomId(cid(sid,'dashboard')).setLabel('Vazgeç').setStyle(ButtonStyle.Secondary))]});
   }
   if(a==='confirm-reset'){await Oyun.deleteMany({guildId:message.guild.id});selected='sayi';return i.update(await dashboard(message.guild,sid,selected,'Tüm oyun ayarları sıfırlandı.'));}
   if(a.startsWith('channel:')||a.startsWith('found:')){
    const type=a.split(':')[1],channel=message.guild.channels.cache.get(i.values[0]);
    await i.deferUpdate();await assign(message.guild,channel,type);selected=type;
    return msg.edit(await dashboard(message.guild,sid,selected,'Oyun kanalı kaydedildi ve oyun başlatıldı.'));
   }
   if(a.startsWith('search:')){
    const type=a.split(':')[1],modalId=cid(sid,'modal:'+type+':'+i.id);
    const modal=new ModalBuilder().setCustomId(modalId).setTitle('Kanal Ara').addComponents(new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('query').setLabel('Kanal adı, #kanal veya kanal ID’si').setPlaceholder('Örn: oyun-sohbet veya kanal ID’si').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(100)));
    await i.showModal(modal);
    const submitted=await i.awaitModalSubmit({time:60000,filter:x=>x.customId===modalId&&x.user.id===message.author.id}).catch(()=>null);
    if(!submitted)return;
    return submitted.update(searchPayload(message.guild,sid,type,submitted.fields.getTextInputValue('query').trim()));
   }
  }catch(error){
   console.error('[OYUN MENÜSÜ]',error);
   const payload={content:'{carpi_emoji} İşlem tamamlanamadı: '+String(error.message||error).slice(0,250),ephemeral:true};
   if(i.deferred||i.replied)await i.followUp(payload).catch(()=>{});else await i.reply(payload).catch(()=>{});
  }
 });
};
