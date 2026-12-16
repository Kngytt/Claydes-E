const {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelSelectMenuBuilder,
  ChannelType, ContainerBuilder, MessageFlags, PermissionFlagsBits,
  SeparatorBuilder, SeparatorSpacingSize, StringSelectMenuBuilder, SectionBuilder,
  TextDisplayBuilder, ModalBuilder, TextInputBuilder, TextInputStyle,
  EmbedBuilder
} = require('discord.js');
const Oyun = require('../../models/Oyun');
const ekOyunlar = require('../../utils/oyun/ekOyunlar');
const GAMES = [
 {key:'sayi',label:'Sayı Saymaca',emoji:'🔢',description:'Üyeler bir önceki sayının devamını sırayla yazar.'},
 {key:'bom',label:'Bom Oyunu',emoji:'💣',description:"Üyeler beşin katlarında sayı yerine 'bom' yazar."},
 {key:'kelime',label:'Kelime Türetme',emoji:'🔤',description:'Her kelime, önceki kelimenin son harfiyle başlar.'},
 {key:'tuttu',label:'Tuttu / Tutmadı',emoji:'🎯',description:'Üyeler sırayla tuttu veya tutmadı mesajları paylaşır.'},
 {key:'sayiTahmini',label:'Sayı Tahmini',emoji:'🎲',description:'Üyeler botun 1 ile 100 arasında tuttuğu sayıyı bulur.'},
 {key:'hizliYaz',label:'Hızlı Yaz',emoji:'⚡',description:'Görseldeki kelimeyi 10 saniye içinde ilk yazan kazanır.'},
 {key:'adamAsmaca',label:'Adam Asmaca',emoji:'🪢',description:'Gizli kelime harf tahminleriyle ortaya çıkarılır.'}
];
const MAP=new Map(GAMES.map(g=>[g.key,g]));
const COLORS={sayi:0x3498db,kelime:0xe67e22,bom:0xed4245,tuttu:0xeb459e,sayiTahmini:0xf0b232,hizliYaz:0x26d9ff,adamAsmaca:0x9b7bff};
const V2=MessageFlags.IsComponentsV2;
const sep=()=>new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small);
const txt=s=>new TextDisplayBuilder().setContent(s);
const cid=(sid,a)=>'claygames:'+sid+':'+a;
const parse=(s,sid)=>s?.startsWith('claygames:'+sid+':')?s.slice(('claygames:'+sid+':').length):null;
const channelOk=c=>c&&[ChannelType.GuildText,ChannelType.GuildAnnouncement].includes(c.type);
const chLabel=(guild,id)=>id?(guild.channels.cache.has(id)?'<#'+id+'>':'Kanal bulunamadı'):'Ayarlanmadı';

async function dashboard(guild,sid,selected='sayi',notice=''){
 const records=await Oyun.find({guildId:guild.id}).lean(),byType=new Map(records.map(r=>[r.type,r]));
 const game=MAP.get(selected)||GAMES[0],count=records.length;
 const gameSelect=new StringSelectMenuBuilder().setCustomId(cid(sid,'game')).setPlaceholder('Ayarlamak istediğin oyunu seç')
  .addOptions(GAMES.map(g=>({label:g.label,value:g.key,description:g.description,emoji:g.emoji,default:g.key===game.key})));
 const channelSelect=new ChannelSelectMenuBuilder().setCustomId(cid(sid,'channel:'+game.key))
  .setPlaceholder(game.label+' için kanal seç').setChannelTypes(ChannelType.GuildText,ChannelType.GuildAnnouncement).setMinValues(1).setMaxValues(1);
 const summary=GAMES.map(g=>{const r=byType.get(g.key);return (r?'🟢':'⚪')+' '+g.emoji+' **'+g.label+':** '+chLabel(guild,r?.channelId);});
 const c=new ContainerBuilder().setAccentColor(count?0x57f287:0x5865f2)
  .addTextDisplayComponents(txt(['## 🎮 Oyun Sistemleri','Yedi oyun kanalını tek panelden kurabilir, değiştirebilir veya kaldırabilirsin.','-# Değişiklikler kaydedildiği anda uygulanır; botu yeniden başlatman gerekmez.'].join('\n')))
  .addSeparatorComponents(sep())
  .addTextDisplayComponents(txt(['### Sistem Özeti','**Kurulu oyun:** '+String.fromCharCode(96)+count+'/'+GAMES.length+String.fromCharCode(96),'',...summary].join('\n')))
  .addSeparatorComponents(sep())
  .addTextDisplayComponents(txt(['### '+game.emoji+' '+game.label,game.description,'**Mevcut kanal:** '+chLabel(guild,byType.get(game.key)?.channelId),'-# Önce oyun türünü, ardından kanalını seç. Kanal listesi yerine Kanal Ara butonunu da kullanabilirsin.',notice?'> '+notice:''].filter(Boolean).join('\n')))
  .addActionRowComponents(new ActionRowBuilder().addComponents(gameSelect))
  .addActionRowComponents(new ActionRowBuilder().addComponents(channelSelect))
  .addSeparatorComponents(sep())
  .addActionRowComponents(new ActionRowBuilder().addComponents(
   new ButtonBuilder().setCustomId(cid(sid,'search:'+game.key)).setLabel('Kanal Ara').setEmoji('🔎').setStyle(ButtonStyle.Secondary),
   new ButtonBuilder().setCustomId(cid(sid,'list')).setLabel('Ayarları Listele').setEmoji('📋').setStyle(ButtonStyle.Primary),
   new ButtonBuilder().setCustomId(cid(sid,'reset')).setLabel('Tümünü Sıfırla').setEmoji('🗑️').setStyle(ButtonStyle.Danger).setDisabled(!count)
  ))
  .addTextDisplayComponents(txt('-# Bu panel 10 dakika boyunca yalnızca komutu kullanan yönetici tarafından kullanılabilir.'));
 return {components:[c],flags:V2,allowedMentions:{parse:[]}};
}
async function listPayload(guild,sid,requestedPage=0){
 const records=await Oyun.find({guildId:guild.id}).lean();
 const pageSize=3,pageCount=Math.max(1,Math.ceil(records.length/pageSize));
 const page=Math.min(Math.max(Number(requestedPage)||0,0),pageCount-1);
 const visible=records.slice(page*pageSize,(page+1)*pageSize);
 const c=new ContainerBuilder().setAccentColor(0x2b9eb3)
  .addTextDisplayComponents(txt(['## 📋 Kurulu Oyunlar',records.length?'Toplam **'+records.length+' oyun** ayarlanmış. Kaldırmak istediğin ayarın yanındaki butonu kullan.':'Bu sunucuda ayarlanmış bir oyun yok.'].join('\n')));
 visible.forEach((r,index)=>{
  const game=MAP.get(r.type),number=page*pageSize+index+1;
  c.addSeparatorComponents(sep());
  c.addSectionComponents(new SectionBuilder()
   .addTextDisplayComponents(txt(['### '+number+'. '+(game?.emoji||'🎮')+' '+(game?.label||r.type),'📍 **Kanal:** '+chLabel(guild,r.channelId),'**Durum:** '+(guild.channels.cache.has(r.channelId)?'🟢 Oyun bu kanalda aktif.':'🔴 Kanal bulunamadı.')].join('\n')))
   .setButtonAccessory(new ButtonBuilder().setCustomId(cid(sid,'delete:'+r.type+':'+page)).setLabel('Ayarı Sil').setEmoji('🗑️').setStyle(ButtonStyle.Danger)));
 });
 c.addSeparatorComponents(sep()).addActionRowComponents(new ActionRowBuilder().addComponents(
  new ButtonBuilder().setCustomId(cid(sid,'page:'+(page-1))).setEmoji('⬅️').setStyle(ButtonStyle.Secondary).setDisabled(page===0),
  new ButtonBuilder().setCustomId(cid(sid,'page-indicator')).setLabel((page+1)+'/'+pageCount).setStyle(ButtonStyle.Secondary).setDisabled(true),
  new ButtonBuilder().setCustomId(cid(sid,'page:'+(page+1))).setEmoji('➡️').setStyle(ButtonStyle.Secondary).setDisabled(page>=pageCount-1),
  new ButtonBuilder().setCustomId(cid(sid,'dashboard')).setLabel('Panele Dön').setEmoji('↩️').setStyle(ButtonStyle.Primary)
 ));
 return {components:[c],flags:V2,allowedMentions:{parse:[]}};
}
function searchPayload(guild,sid,tur,query){
 const q=String(query||'').trim().toLocaleLowerCase('tr-TR'),idMatch=(q.match(/^<#(\d+)>$/)||[])[1]||(/^\d{15,25}$/.test(q)?q:null);
 const all=[...guild.channels.cache.values()].filter(channelOk);
 const found=all.filter(c=>idMatch?c.id===idMatch:c.name.toLocaleLowerCase('tr-TR').includes(q)).slice(0,25);
 const c=new ContainerBuilder().setAccentColor(COLORS[tur]||0x5865f2).addTextDisplayComponents(txt([
  '## 🔎 Kanal Arama Sonuçları',found.length?String.fromCharCode(96)+query+String.fromCharCode(96)+' için **'+found.length+'** kanal bulundu. Aşağıdan seç.':String.fromCharCode(96)+query+String.fromCharCode(96)+' için kanal bulunamadı.',
  '-# 25’ten fazla eşleşme varsa aramanı biraz daha daralt.'
 ].join('\n')));
 if(found.length)c.addActionRowComponents(new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId(cid(sid,'found:'+tur)).setPlaceholder('Bulunan kanalı seç')
  .addOptions(found.map(ch=>({label:ch.name.slice(0,100),value:ch.id,description:'#'+ch.name})))));
 c.addActionRowComponents(new ActionRowBuilder().addComponents(
  new ButtonBuilder().setCustomId(cid(sid,'search:'+tur)).setLabel('Yeniden Ara').setEmoji('🔎').setStyle(ButtonStyle.Secondary),
  new ButtonBuilder().setCustomId(cid(sid,'dashboard')).setLabel('Panele Dön').setStyle(ButtonStyle.Primary)
 ));
 return {components:[c],flags:V2,allowedMentions:{parse:[]}};
}
async function assign(guild,channel,type){
 if(!MAP.has(type)||!channelOk(channel))throw new Error('Geçersiz oyun veya kanal.');
 const occupied=await Oyun.findOne({guildId:guild.id,channelId:channel.id});
 if(occupied&&occupied.type!==type)throw new Error('Bu kanal başka bir oyun için kullanılıyor.');
 const data={guildId:guild.id,type,channelId:channel.id,state:{}};
 if(type==='sayi')data.sayi={mevcutSayi:1,sonKullaniciId:null};
 if(type==='kelime')data.kelime={sonKelime:'elma',sonKullaniciId:null,kullanilanKelimeler:['elma'],sayac:0};
 const saved=await Oyun.findOneAndUpdate({guildId:guild.id,type},{$set:data},{upsert:true,new:true,setDefaultsOnInsert:true});
 if(['bom','tuttu','sayiTahmini','hizliYaz','adamAsmaca'].includes(type))await ekOyunlar.kurulumBaslat(channel,saved,Object.assign((k)=>k,{dil:'tr'}));
 else await channel.send({embeds:[new EmbedBuilder().setColor(COLORS[type]).setTitle(type==='sayi'?'🔢 Sayı Saymaca':'🔤 Kelime Türetme').setDescription(type==='sayi'?'Oyun bu kanalda başlatıldı. İlk sayı: **1**':'Oyun bu kanalda başlatıldı. İlk kelime: **ELMA** — devam harfi: **A**')]});
}
module.exports.run=async(client,message)=>{
 if(!message.member?.permissions?.has(PermissionFlagsBits.Administrator))return message.reply('❌ Bu komutu kullanmak için Yönetici yetkisi gerekiyor.');
 const sid=message.id;let selected='sayi';
 const msg=await message.reply(await dashboard(message.guild,sid,selected));
 const collector=msg.createMessageComponentCollector({time:10*60*1000});
 collector.on('collect',async i=>{
  try{
   const a=parse(i.customId,sid);if(!a)return;
   if(i.user.id!==message.author.id)return i.reply({content:'Bu paneli yalnızca komutu kullanan kişi kullanabilir.',flags:64});
   if(a==='list')return i.update(await listPayload(message.guild,sid,0));
   if(a.startsWith('page:'))return i.update(await listPayload(message.guild,sid,Number(a.slice(5))));
   if(a.startsWith('delete:')){const bits=a.split(':');const type=bits[1],page=Number(bits[2])||0;await Oyun.findOneAndDelete({guildId:message.guild.id,type});return i.update(await listPayload(message.guild,sid,page));}
   if(a==='dashboard')return i.update(await dashboard(message.guild,sid,selected));
   if(a==='game'){selected=i.values[0];return i.update(await dashboard(message.guild,sid,selected));}
   if(a==='reset'){
    const n=await Oyun.countDocuments({guildId:message.guild.id});
    const c=new ContainerBuilder().setAccentColor(0xed4245).addTextDisplayComponents(txt(['## ⚠️ Tüm Oyun Ayarlarını Sıfırla','Kayıtlı **'+n+'** oyun-kanal eşleşmesinin tamamı kaldırılacak.','-# Oyun mesajları ve geçmiş ilerleme mesajları silinmez.'].join('\n')))
     .addActionRowComponents(new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(cid(sid,'confirm-reset')).setLabel('Evet, tümünü sıfırla').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId(cid(sid,'dashboard')).setLabel('Vazgeç').setStyle(ButtonStyle.Secondary)));
    return i.update({components:[c],flags:V2});
   }
   if(a==='confirm-reset'){await Oyun.deleteMany({guildId:message.guild.id});selected='sayi';return i.update(await dashboard(message.guild,sid,selected,'Tüm oyun ayarları sıfırlandı.'));}
   if(a.startsWith('channel:')||a.startsWith('found:')){
    const type=a.split(':')[1],channel=message.guild.channels.cache.get(i.values[0]);
    await i.deferUpdate();await assign(message.guild,channel,type);selected=type;
    return msg.edit(await dashboard(message.guild,sid,selected,'Oyun kanalı kaydedildi ve oyun başlatıldı.'));
   }
   if(a.startsWith('search:')){
    const type=a.split(':')[1],modalId=cid(sid,'modal:'+type+':'+i.id);
    const modal=new ModalBuilder().setCustomId(modalId).setTitle('Kanal Ara').addComponents(new ActionRowBuilder().addComponents(
     new TextInputBuilder().setCustomId('query').setLabel('Kanal adı, #kanal veya kanal ID’si').setPlaceholder('Örn: oyun-sohbet veya kanal ID’si').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(100)));
    await i.showModal(modal);
    const submitted=await i.awaitModalSubmit({time:60000,filter:x=>x.customId===modalId&&x.user.id===message.author.id}).catch(()=>null);
    if(!submitted)return;
    return submitted.update(searchPayload(message.guild,sid,type,submitted.fields.getTextInputValue('query').trim()));
   }
  }catch(error){
   console.error('[OYUN MENÜSÜ]',error);
   const payload={content:'❌ İşlem tamamlanamadı: '+String(error.message||error).slice(0,250),flags:64};
   if(i.deferred||i.replied)await i.followUp(payload).catch(()=>{});else await i.reply(payload).catch(()=>{});
  }
 });
};
