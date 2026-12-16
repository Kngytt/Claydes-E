const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, StringSelectMenuOptionBuilder, ChannelType, PermissionsBitField, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const Oyun = require('../../models/Oyun');
const { normalize, kisalt } = require('../../utils/core/yardimci');

// 1. ANA MENÜ EMBED'İ VE BUTONU
function buildMainMenu(oyunlar, tr) {
  const sayiOyun = oyunlar.find(o => o.type === 'sayi');
  const kelimeOyun = oyunlar.find(o => o.type === 'kelime');
  const digerler = ['bom','tuttu','sayiTahmini','hizliYaz','adamAsmaca'].map(type => ({ type, kayit: oyunlar.find(o => o.type === type) }));

  const embed = new EmbedBuilder()
    .setColor('#9B59B6')
    .setTitle(tr('gen_oy_title'))
    .setDescription(tr('gen_oy_desc', {
      sayi: sayiOyun ? `<#${sayiOyun.channelId}>` : tr('gen_oy_not_set'),
      kelime: kelimeOyun ? `<#${kelimeOyun.channelId}>` : tr('gen_oy_not_set'),
    }))
    .addFields({ name: tr.dil === 'en' ? 'Other games' : 'Diğer oyunlar', value: digerler.map(x => `${x.kayit ? '🟢' : '⚪'} **${({bom:tr.dil==='en'?'Bomb Game':'Bom Oyunu',tuttu:'Tuttu / Tutmadı',sayiTahmini:tr.dil==='en'?'Number Guessing':'Sayı Tahmini',hizliYaz:tr.dil==='en'?'Quick Typing':'Hızlı Yaz',adamAsmaca:tr.dil==='en'?'Hangman':'Adam Asmaca'})[x.type]}:** ${x.kayit ? `<#${x.kayit.channelId}>` : tr('gen_oy_not_set')}`).join('\n') })
    .setFooter({ text: tr('gen_oy_footer') });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('oyun_ayarla_btn').setLabel(tr('gen_oy_btn_set')).setEmoji('⚙️').setStyle(ButtonStyle.Primary)
  );
  return { embeds: [embed], components: [row] };
}

// 2. OYUN SEÇME MENÜSÜ EMBED'İ VE MENÜSÜ
function buildOyunSecMenu(tr) {
  const embed = new EmbedBuilder()
    .setColor('#F1C40F')
    .setTitle(tr('gen_oy_pick_title'))
    .setDescription(tr('gen_oy_pick_desc'));

  const row = new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('oyun_sec')
      .setPlaceholder(tr('gen_oy_pick_ph'))
      .addOptions([
        new StringSelectMenuOptionBuilder().setLabel(tr('gen_oy_name_sayi')).setEmoji('🔢').setValue('sayi'),
        new StringSelectMenuOptionBuilder().setLabel(tr('gen_oy_name_kelime')).setEmoji('📝').setValue('kelime'),
        new StringSelectMenuOptionBuilder().setLabel(tr.dil === 'en' ? 'Bomb Game' : 'Bom Oyunu').setEmoji('💣').setValue('bom'),
        new StringSelectMenuOptionBuilder().setLabel('Tuttu / Tutmadı').setEmoji('🎯').setValue('tuttu'),
        new StringSelectMenuOptionBuilder().setLabel(tr.dil === 'en' ? 'Number Guessing' : 'Sayı Tahmini').setEmoji('🎲').setValue('sayiTahmini'),
        new StringSelectMenuOptionBuilder().setLabel(tr.dil === 'en' ? 'Quick Typing' : 'Hızlı Yaz').setEmoji('⚡').setValue('hizliYaz'),
        new StringSelectMenuOptionBuilder().setLabel(tr.dil === 'en' ? 'Hangman' : 'Adam Asmaca').setEmoji('🪢').setValue('adamAsmaca')
      ])
  );
  const geriRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('oyun_ana_menu_don').setLabel(tr('gen_oy_btn_back')).setStyle(ButtonStyle.Secondary)
  );
  return { embeds: [embed], components: [row, geriRow] };
}

// 3. KANAL SEÇME MENÜSÜ (listeden seçme + Kanal Ara + Kanal Ayarını Kaldır)
const KANAL_LIMITI = 25; // Discord seçim menüsü en fazla 25 seçenek alır
const oyunAdi = (tur, tr) => ({ sayi: tr('gen_oy_name_sayi'), kelime: tr('gen_oy_name_kelime'), bom: tr.dil === 'en' ? 'Bomb Game' : 'Bom Oyunu', tuttu: 'Tuttu / Tutmadı', sayiTahmini: tr.dil === 'en' ? 'Number Guessing' : 'Sayı Tahmini', hizliYaz: tr.dil === 'en' ? 'Quick Typing' : 'Hızlı Yaz', adamAsmaca: tr.dil === 'en' ? 'Hangman' : 'Adam Asmaca' })[tur] || tur;

const metinKanallari = (guild) =>
  [...guild.channels.cache.filter((c) => c.type === ChannelType.GuildText).values()].sort((a, b) => a.rawPosition - b.rawPosition);

// Arama: kanal adı (boşluk/tire fark etmez), kanal ID'si veya #kanal etiketi
const sade = (t) => normalize(t).replace(/[\s_-]+/g, '');
function kanalBul(guild, sorgu) {
  const tum = metinKanallari(guild);
  const id = (sorgu.match(/^<#(\d+)>$/) || [])[1] || (/^\d{15,25}$/.test(sorgu) ? sorgu : null);
  if (id) return tum.filter((c) => c.id === id);
  const aranan = sade(sorgu);
  return tum.filter((c) => sade(c.name).includes(aranan));
}

const kanalSecimi = (tur, kanallar, placeholder) =>
  new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId(`kanal_sec_${tur}`)
      .setPlaceholder(placeholder)
      .addOptions(kanallar.slice(0, KANAL_LIMITI).map((c) => new StringSelectMenuOptionBuilder().setLabel(kisalt(c.name, 100)).setValue(c.id)))
  );

function buildKanalSecMenu(guild, tur, tr) {
  const hepsi = metinKanallari(guild);
  const liste = hepsi.slice(0, KANAL_LIMITI);

  let aciklama = tr('gen_oy_ch_desc', { oyun: oyunAdi(tur, tr) });
  if (hepsi.length > liste.length) {
    aciklama += tr('gen_oy_ch_more', { n: liste.length, total: hepsi.length });
  }

  const embed = new EmbedBuilder().setColor(({sayi:'#3498DB',kelime:'#E67E22',bom:'#ED4245',tuttu:'#EB459E',sayiTahmini:'#F0B232',hizliYaz:'#26D9FF',adamAsmaca:'#9B7BFF'})[tur] || '#5865F2').setTitle(tr('gen_oy_ch_title')).setDescription(aciklama);
  const butonlar = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`oyun_kanal_ara_${tur}`).setLabel(tr('gen_oy_btn_search')).setEmoji('🔍').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`oyun_kanal_kaldir_${tur}`).setLabel(tr('gen_oy_btn_remove')).setEmoji('🗑️').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId('oyun_ana_menu_don').setLabel(tr('gen_oy_btn_back')).setStyle(ButtonStyle.Secondary)
  );
  return { embeds: [embed], components: [kanalSecimi(tur, liste, tr('gen_oy_ch_ph')), butonlar] };
}

// 4. ARAMA SONUCU MENÜSÜ
function buildAramaSonucMenu(sonuclar, tur, sorgu, tr) {
  const butonlar = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`oyun_kanal_ara_${tur}`).setLabel(tr('gen_oy_btn_research')).setEmoji('🔍').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`oyun_kanal_liste_${tur}`).setLabel(tr('gen_oy_btn_all')).setEmoji('↩️').setStyle(ButtonStyle.Primary)
  );

  if (sonuclar.length === 0) {
    const embed = new EmbedBuilder().setColor('Red').setDescription(tr('gen_oy_none_found', { q: kisalt(sorgu, 50) }));
    return { embeds: [embed], components: [butonlar] };
  }

  let aciklama = tr('gen_oy_found', { q: kisalt(sorgu, 50), n: sonuclar.length });
  if (sonuclar.length > KANAL_LIMITI) aciklama += tr('gen_oy_found_cut', { n: KANAL_LIMITI });

  const embed = new EmbedBuilder().setColor(({sayi:'#3498DB',kelime:'#E67E22',bom:'#ED4245',tuttu:'#EB459E',sayiTahmini:'#F0B232',hizliYaz:'#26D9FF',adamAsmaca:'#9B7BFF'})[tur] || '#5865F2').setDescription(aciklama);
  return { embeds: [embed], components: [kanalSecimi(tur, sonuclar, tr('gen_oy_search_ph')), butonlar] };
}

module.exports.run = async (client, message, args, config) => {
  const tr = config.t;
  if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
    return message.reply({ embeds: [new EmbedBuilder().setColor('Red').setDescription(tr('err_admin'))] });
  }

  let oyunlar = await Oyun.find({ guildId: message.guild.id });
  const msg = await message.reply(buildMainMenu(oyunlar, tr));

  const collector = msg.createMessageComponentCollector({ time: 5 * 60 * 1000 });

  collector.on('collect', async (interaction) => {
    try {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({ content: tr('gen_oy_only_author'), flags: 64 });
      }

      // Butona basıldığında Embed'i ve Menüyü birlikte güncelle
      if (interaction.isButton() && interaction.customId === 'oyun_ayarla_btn') {
        return interaction.update(buildOyunSecMenu(tr)).catch(() => {});
      }

      // Oyun seçildiğinde -> kanal listesi
      if (interaction.isStringSelectMenu() && interaction.customId === 'oyun_sec') {
        if (metinKanallari(message.guild).length === 0) {
          return interaction.reply({ content: tr('gen_oy_no_text'), flags: 64 });
        }
        return interaction.update(buildKanalSecMenu(message.guild, interaction.values[0], tr)).catch(() => {});
      }

      // Arama sonucundan "Tüm Kanallara Dön"
      if (interaction.isButton() && interaction.customId.startsWith('oyun_kanal_liste_')) {
        const tur = interaction.customId.replace('oyun_kanal_liste_', '');
        return interaction.update(buildKanalSecMenu(message.guild, tur, tr)).catch(() => {});
      }

      // "Kanal Ara" / "Yeniden Ara" -> ad ya da ID yazılan form
      if (interaction.isButton() && interaction.customId.startsWith('oyun_kanal_ara_')) {
        const tur = interaction.customId.replace('oyun_kanal_ara_', '');
        const modalId = `oyun_arama_modal_${tur}_${interaction.id}`;

        const modal = new ModalBuilder().setCustomId(modalId).setTitle(tr('gen_oy_modal_title')).addComponents(
          new ActionRowBuilder().addComponents(
            new TextInputBuilder()
              .setCustomId('sorgu')
              .setLabel(tr('gen_oy_modal_label'))
              .setPlaceholder(tr('gen_oy_modal_ph'))
              .setStyle(TextInputStyle.Short)
              .setRequired(true)
              .setMaxLength(100)
          )
        );
        await interaction.showModal(modal);

        const gonderilen = await interaction
          .awaitModalSubmit({ time: 60000, filter: (i) => i.customId === modalId && i.user.id === message.author.id })
          .catch(() => null); // süre dolduysa sessizce çık
        if (!gonderilen) return;

        const sorgu = gonderilen.fields.getTextInputValue('sorgu').trim();
        const cevap = buildAramaSonucMenu(kanalBul(message.guild, sorgu), tur, sorgu, tr);
        return gonderilen.isFromMessage()
          ? gonderilen.update(cevap).catch(() => {})
          : gonderilen.reply({ ...cevap, flags: 64 }).catch(() => {});
      }

      // "Kanal Ayarını Kaldır"
      if (interaction.isButton() && interaction.customId.startsWith('oyun_kanal_kaldir_')) {
        const tur = interaction.customId.replace('oyun_kanal_kaldir_', '');
        const silinen = await Oyun.findOneAndDelete({ guildId: message.guild.id, type: tur });

        oyunlar = await Oyun.find({ guildId: message.guild.id });
        await interaction.update(buildMainMenu(oyunlar, tr)).catch(() => {});
        return interaction.followUp({
          content: silinen
            ? tr('gen_oy_removed', { oyun: oyunAdi(tur, tr), kanal: silinen.channelId })
            : tr('gen_oy_removed_none', { oyun: oyunAdi(tur, tr) }),
          flags: 64,
        }).catch(() => {});
      }

      // Kanal seçildiğinde (hem listeden hem arama sonucundan)
      if (interaction.isStringSelectMenu() && interaction.customId.startsWith('kanal_sec_')) {
        const secilenKanal = message.guild.channels.cache.get(interaction.values[0]);
        const tur = interaction.customId.replace('kanal_sec_', '');

        if (!secilenKanal) return interaction.reply({ content: tr('gen_oy_ch_missing'), flags: 64 });

        // Aynı kanal başka bir oyun için kullanılıyorsa engelle (aynı oyunun kanalını yenilemek serbest)
        const mevcut = await Oyun.findOne({ guildId: message.guild.id, channelId: secilenKanal.id });
        if (mevcut && mevcut.type !== tur) {
          return interaction.reply({ content: tr('gen_oy_ch_taken', { kanal: secilenKanal }), flags: 64 });
        }

        // Veritabanına kaydet (oyun baştan başlar)
        const ilkKelime = 'elma';
        await Oyun.findOneAndUpdate(
          { guildId: message.guild.id, type: tur },
          {
            channelId: secilenKanal.id,
            sayi: { mevcutSayi: 1, sonKullaniciId: null },
            kelime: { sonKelime: ilkKelime, sonKullaniciId: null, kullanilanKelimeler: [ilkKelime] },
            state: {}
          },
          { upsert: true, new: true }
        );

        oyunlar = await Oyun.find({ guildId: message.guild.id });
        await interaction.update(buildMainMenu(oyunlar, tr)).catch(() => {});

        // Oyun kanalına "sistem kuruldu" mesajı gönder (buton yok, sadece bilgi)
        let gonderildi = true;
        if (['bom','tuttu','sayiTahmini','hizliYaz','adamAsmaca'].includes(tur)) {
          const ekOyunlar = require('../../utils/oyun/ekOyunlar');
          await ekOyunlar.kurulumBaslat(secilenKanal, await Oyun.findOne({ guildId: message.guild.id, type: tur }), tr).catch(err => { console.error('[OYUN KURULUM]', err); gonderildi = false; });
        } else {
          const baslangic = new EmbedBuilder().setColor(tur === 'sayi' ? '#3498DB' : '#E67E22');
          if (tur === 'sayi') baslangic.setTitle(tr('gen_oy_start_sayi_t')).setDescription(tr('gen_oy_start_sayi_d', { kanal: `${secilenKanal}` }));
          else baslangic.setTitle(tr('gen_oy_start_kelime_t')).setDescription(tr('gen_oy_start_kelime_d', { kanal: `${secilenKanal}`, kelime: ilkKelime, harf: ilkKelime.slice(-1).toLocaleUpperCase('tr-TR') }));
          gonderildi = await secilenKanal.send({ embeds: [baslangic] }).then(() => true).catch(() => false);
        }
        const mesajUyari = gonderildi ? '' : tr('gen_oy_send_fail', { kanal: `${secilenKanal}` });

        // Botun bu kanalda eksik yetkisi varsa haber ver (hatalı mesajları silebilmesi için gerekli)
        const izin = secilenKanal.permissionsFor(message.guild.members.me);
        const eksikler = ['ViewChannel', 'SendMessages', 'AddReactions', 'ManageMessages']
          .filter((bayrak) => !izin?.has(PermissionsBitField.Flags[bayrak]))
          .map((bayrak) => tr(`gen_oy_perm_${bayrak}`));
        const uyari = eksikler.length ? tr('gen_oy_perm_warn', { liste: eksikler.join(', ') }) : '';

        return interaction.followUp({ content: tr('gen_oy_setup_ok', { oyun: oyunAdi(tur, tr), kanal: `${secilenKanal}`, mesaj: mesajUyari, uyari }), flags: 64 }).catch(() => {});
      }

      // İptal / Geri Dön
      if (interaction.isButton() && interaction.customId === 'oyun_ana_menu_don') {
        return interaction.update(buildMainMenu(oyunlar, tr)).catch(() => {});
      }

    } catch (error) {
      console.error("Oyun menü hatası:", error);
    }
  });

  collector.on('end', async () => {
    const disabledRow = new ActionRowBuilder().addComponents(
       new ButtonBuilder().setCustomId('zaman_asimi').setLabel(tr('gen_oy_expired')).setStyle(ButtonStyle.Secondary).setDisabled(true)
    );
    await msg.edit({ components: [disabledRow] }).catch(() => {});
  });
};