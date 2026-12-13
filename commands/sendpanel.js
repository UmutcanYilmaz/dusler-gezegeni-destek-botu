require("dotenv").config()
const { MessageEmbed, guild } = require("discord.js");
const { MessageButton, MessageActionRow, Command } = require("gcommands");
module.exports = class extends Command {
  constructor(...args) {
    super(...args, {
      name: "panelolustur",
      description: "Panel oluşturur.",
      guildOnly: process.env.GUILD_ID || undefined,
      userRequiredPermissions: "ADMINISTRATOR",   
    })
  }

  async run({client, respond}) {
    let embed = new MessageEmbed()
      .setTitle("Yetkililerimizden destek isteyin.")
      .setDescription("Herhangi bir konuda yardıma ihtiyacınız varsa aşağıdaki butona basabilirsiniz. Belirlenen tepkiye bastığınızda yeni bir kanal açacaksınız ve sunucumuzda yetkili olan herhangi birisi sizinle iletişim halinde olabilecek.")
      .setColor("#e91e63")
      .setFooter("Düşler Gezegeni | www.duslergezegeni.com", process.env.FOOTER_ICON_URL || process.env.footericon)
      .setTimestamp();

    let button = new MessageButton()
      .setLabel("🧾 Destek Alın")
      .setStyle("green")
      .setCustomId("support_ticket_create")

    respond({
      content: embed,
      inlineReply: false,
      components: new MessageActionRow().addComponents([button])
    })
  }
};
