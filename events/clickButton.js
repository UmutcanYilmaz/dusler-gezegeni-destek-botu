require("dotenv").config()
const { MessageEmbed, Message, MessageAttachment, Discord } = require("discord.js");
const { MessageButton, MessageActionRow } = require("gcommands/src");
module.exports = {
    name: "clickButton",
    once: false,
    run: async(client, button, message) => {
        if(button.customId !== "support_ticket_create") await button.defer();

        let buttonMember = button.clicker.member;
        let guild = button.guild;

        if(button.customId == "support_ticket_create") {
            let allChannels = client.channels.cache.filter(m => ["GUILD_TEXT","text"].includes(m.type) && m.name.includes("destektalebi-")).map(m => m.name.split("destektalebi-")[1]);
            
            let already = allChannels.some(v => buttonMember.user.id == v)
            if(already === true) {
                return button.reply.send({ 
                    content: "Zaten açık olan bir destek talebiniz bulunmakta. Lütfen başka bir destek talebi açmadan önce önceki talebinizi sonuçlandırınız.",
                    ephemeral: true
                })
            }

            button.reply.send({
                content: "Destek talebiniz oluşturuluyor, lütfen bekleyin...",
                ephemeral: true
            })
            let ticketChannel = await guild.channels.create(`destektalebi-${buttonMember.user.id}`, {
                type: "text",
                topic: `<@${buttonMember.user.id}> isimli kişi destek için yetkililerimize başvurdu. Panel üzerinden oluşturulan bu destek talebine kısa süre içerisinde yetkililerimiz yardımcı olacak.`,
                parent: client.tickets.category,
                permissionOverwrites: [
                    {
                        id: buttonMember.id,
                        allow: ["VIEW_CHANNEL","READ_MESSAGE_HISTORY"],
                        deny:["SEND_MESSAGES","ATTACH_FILES","EMBED_LINKS"]
                    },
                    {
                        id: guild.roles.everyone,
                        deny: ["VIEW_CHANNEL"]
                    },
                    {
                        id: client.tickets.moderatorRole,
                        allow: ["VIEW_CHANNEL","READ_MESSAGE_HISTORY"],
                        deny: ["MANAGE_MESSAGES","SEND_MESSAGES","ATTACH_FILES","EMBED_LINKS"]
                    }
                ]
            })

            let supportEmbed = new MessageEmbed()
                .setColor("#32a852")
                .setDescription(`<@${buttonMember.user.id}> yeni bir destek talebi açtı! \n🔒・Bu kanal içerisine mesaj yazabilmeniz için yetkililerimizin talebi sahiplenmesi gerekiyor.\n🔑・Yetkililerimiz kısa süre içerisinde size ulaşacaktır.\n🔔・Talebiniz yetkili üyemiz tarafından sahiplenildiğinde size tekrar bildirim göndereceğiz.\n**Eğer talebiniz aciliyet seviyesinde ise lütfen yetkili bir üyemize özelden mesaj yollayınız.**`)
                .setFooter("Düşler Gezegeni | www.duslergezegeni.com", process.env.footericon)
                .setTimestamp();

            let supportButton = new MessageButton()
                .setLabel("Talebi Kapat")
                .setEmoji("🔒")
                .setStyle("red")
                .setCustomId(`ticket_close_${ticketChannel.id}`)

            let claimButton = new MessageButton()
                .setLabel("Talebi Sahiplen")
                .setEmoji("📌")
                .setStyle("blurple")
                .setCustomId(`ticket_claim_${ticketChannel.id}`)   
            
            ticketChannel.send({
                content: `<@${buttonMember.user.id}> Hoş Geldiniz! Yakın bir zamanda yetkili bir üye bu destek talebini sahiplenecek ve sizinle iletişim halinde olacak. @here`, 
                embeds: supportEmbed, 
                components: new MessageActionRow().addComponent(supportButton).addComponent(claimButton)
            })

            button.reply.edit({
                content: `Destek talebin başarıyla oluşturuldu. Talebinize ulaşmak için tıklayın: ${ticketChannel}`,
                ephemeral: true
            })
        }

        if(button.customId == `ticket_close_${button.channel.id}`) {
            let ticketChannel = button.channel;
            let createdBy = client.users.cache.get(ticketChannel.name.split("destektalebi-")[1]) || client.users.cache.get(ticketChannel.name.split("sahiplenilmiş-talep-")[1]) || client.users.cache.get(ticketChannel.name.split("kapatılmış-talep-")[1])
            let yes = new MessageButton().setLabel("Evet, kapatacağım.").setEmoji("✅").setStyle("red").setCustomId(`ticket_close_yes_${buttonMember.user.id}`)
            let no = new MessageButton().setLabel("Hayır, vazgeçtim.").setEmoji("❌").setStyle("blurple").setCustomId(`ticket_close_no_${buttonMember.user.id}`)
            
            let msg = await ticketChannel.send({content: `Sayın ${buttonMember.user}, \nDestek talebini kapatmak istediğinden emin misiniz?\nBu eylemi sadece aklınızda herhangi bir soru kalmadığında yapmanızı öneririz, zira bu kanalı bir yetkili tekrar açmadığı sürece destek talebinize ulaşamayacaksınız.`, components: new MessageActionRow().addComponent(yes).addComponent(no)})
            let filter = (interaction) => interaction.isButton() && buttonMember.user.id == interaction.member.user.id
            let collected = await msg.awaitMessageComponents(filter, { max: 1, time: 120000, errors: ["time"] })
            if(!collected || collected.size < 0) return msg.delete(); 
            msg.delete();

            
        }
        if(button.customId == `ticket_close_yes_${buttonMember.user.id}`) {
            let ticketChannel = button.channel;
            let createdBy = client.users.cache.get(ticketChannel.name.split("destektalebi-")[1]) || client.users.cache.get(ticketChannel.name.split("sahiplenilmiş-talep-")[1]) || client.users.cache.get(ticketChannel.name.split("kapatılmış-talep-")[1])
            
            let reopen = new MessageButton()
            .setLabel("Talebi Tekrar Aç")
            .setCustomId(`ticket_reopen_${ticketChannel.id}`)
            .setEmoji("🔓")
            .setStyle("green")
        
        let deleteButton = new MessageButton()
            .setLabel("Talebi Sil")
            .setCustomId(`ticket_delete_${ticketChannel.id}`)
            .setEmoji("📛")
            .setStyle("red")

        let archiveButton = new MessageButton()
            .setLabel("Arşivle")
            .setCustomId(`ticket_archive_${ticketChannel.id}`)
            .setEmoji("💨")
            .setStyle("gray")

        let transcriptButton = new MessageButton()
            .setLabel("Döküman Al")
            .setCustomId(`ticket_transcript_${ticketChannel.id}`)
            .setEmoji("📑")
            .setStyle("gray")
            
            let closedEmbed = new MessageEmbed()
                .setColor("#4287f5")
                .setDescription(`Destek talebi <@${buttonMember.user.id}> tarafından kapatıldı.\nTalebi oluşturan kişi:<@${createdBy.id}>\n\nTuşlara art arda basmanız durumunda Discord API Sistemine gerektiğinden fazla yük göndermiş olacaksınız, Discord API Sistemi ise gönderdiğiniz yükü kabul etmeyecek. Bu sebepten dolayı butonlara en az 30 saniye arayla basmanız gerekmektedir. \nEğer butonlar çalışmaz veya bot otomatik olarak destek talebini gerektiği kategoriye taşımazsa lütfen yöneticilerimize bildirin ve onların taşımasını sağlayın.`)

            button.channel.edit({
                name: `kapatılmış-talep-${createdBy}`,
                parent: client.tickets.closedCategory,
                permissionOverwrites: [
                    {
                        id: createdBy.id,
                        deny: ["VIEW_CHANNEL"]
                    },
                    {
                        id: guild.roles.everyone,
                        deny: ["VIEW_CHANNEL"]
                    },
                    {
                        id: client.tickets.moderatorRole,
                        allow: ["VIEW_CHANNEL","READ_MESSAGE_HISTORY"],
                        deny:["SEND_MESSAGES","ATTACH_FILES","EMBED_LINKS","MANAGE_MESSAGES"]
                    }
                ]
            })
            button.channel.send({embeds: closedEmbed, components: new MessageActionRow().addComponents([reopen, deleteButton, archiveButton, transcriptButton])})

        }
        
        if(button.customId == `ticket_close_no_${buttonMember.user.id}`) {
           let ticketclose = new MessageEmbed()
                .setColor("#f5bf42")
                .setDescription(`<@${buttonMember.user.id}> destek talebini kapatmaktan vazgeçti.`)
                button.channel.send({embeds: ticketclose}) 
        }
                
        

        if(button.customId == `ticket_reopen_${button.channel.id}`) {
            let ticketChannel = button.channel;
            let createdBy = client.users.cache.get(ticketChannel.name.split("destektalebi-")[1]) || client.users.cache.get(ticketChannel.name.split("sahiplenilmiş-talep-")[1]) || client.users.cache.get(ticketChannel.name.split("kapatılmış-talep-")[1])

            let allMessages = await ticketChannel.messages.fetch()
            let systemMessages = allMessages.filter(m => m.embeds && m.author.id == client.user.id);
            systemMessages.forEach(msg => {msg.delete()})

            let supportButton = new MessageButton()
            .setLabel("Talebi Kapat")
            .setEmoji("🔒")
            .setStyle("red")
            .setCustomId(`ticket_close_${ticketChannel.id}`)

        let claimButton = new MessageButton()
            .setLabel("Talebi Sahiplen")
            .setEmoji("📌")
            .setStyle("blurple")
            .setCustomId(`ticket_claim_${ticketChannel.id}`)

            let supportEmbed = new MessageEmbed()
                .setColor("#32a852")
                .setDescription(`**・**Daha önceden kapatılmış olan bu destek talebini yetkili üyemiz bir sebepten dolayı yeniden açmaya karar verdi.\n**・**Yetkili üyemiz yeniden açma sebebini ve sizden ne rica edeceğini size bu kanal içerisinde bildirecektir.\n**・** Değerli Yetkilimiz ${button.clicker.user}, lütfen talebi sahiplenmeyi unutmayın.`)
                .setFooter("Düşler Gezegeni | www.duslergezegeni.com", process.env.footericon)
                .setTimestamp();
            
                button.channel.edit({
                name: `sahiplenilmiş-talep-${createdBy}`,
                parent: client.tickets.claimedCategory,
                permissionOverwrites: [
                    {
                        id: createdBy.id,
                        allow: ["VIEW_CHANNEL","READ_MESSAGE_HISTORY","SEND_MESSAGES","ATTACH_FILES","EMBED_LINKS"],
                    },
                    {
                        id: guild.roles.everyone,
                        deny: ["VIEW_CHANNEL"]
                    },
                    {
                        id: client.tickets.moderatorRole,
                        allow: ["SEND_MESSAGES","VIEW_CHANNEL","MANAGE_MESSAGES","SEND_MESSAGES","ATTACH_FILES","EMBED_LINKS"],
                    }
                ]
            })

           await ticketChannel.send({content: `Sayın <@${createdBy.id}>, tekrar hoş geldiniz! Yetkili üyemiz ${button.clicker.user} daha önce kapatılan destek talebini tekrar açmaya karar verdi. Sizi uzlaşmaya davet ediyoruz. @here`, embeds: supportEmbed, components: new MessageActionRow().addComponents([supportButton, claimButton])})
        }

        if(button.customId == `ticket_delete_${button.channel.id}`) {
            let ticketChannel = button.channel;

            let deleteEmbed = new MessageEmbed()
                .setColor("#f54257")
                .setDescription("Destek talebi 5 saniye içerisinde silinmiş olacak.")
            
            ticketChannel.send({embeds: deleteEmbed})
            setTimeout(() => {ticketChannel.delete()}, 5000);
        }

        if(button.customId == `ticket_archive_${button.channel.id}`) {
            let ticketChannel = button.channel;
            let createdBy = client.users.cache.get(ticketChannel.name.split("destektalebi-")[1]) || client.users.cache.get(ticketChannel.name.split("sahiplenilmiş-talep-")[1]) || client.users.cache.get(ticketChannel.name.split("kapatılmış-talep-")[1])

            let allMessages = await ticketChannel.messages.fetch()
            let systemMessages = allMessages.filter(m => m.embeds && m.author.id == client.user.id);
            systemMessages.forEach(msg => {msg.delete()})

            let archiveEmbed = new MessageEmbed()
                .setColor("#f5bf42")
                .setDescription("Bu destek talebi arşivlendi. Artık bu destek talebi içerisinde herhangi bir işlemde bulunamayacaksınız.")

            button.channel.edit({
                name: `arşivlenmiş-talep-${createdBy}`,
                parent: client.tickets.archiveCategory,
                permissionOverwrites: [
                    {
                        id: createdBy.id,
                        deny: ["VIEW_CHANNEL"]
                    },
                    {
                        id: guild.roles.everyone,
                        deny: ["VIEW_CHANNEL"]
                    },
                    {
                        id: client.tickets.moderatorRole,
                        allow: ["VIEW_CHANNEL","READ_MESSAGE_HISTORY"],
                        deny:["SEND_MESSAGES","ATTACH_FILES","EMBED_LINKS","MANAGE_MESSAGES"]
                    }
                ]
            })

            button.channel.send({embeds: archiveEmbed})
        }

        if(button.customId == `ticket_transcript_${button.channel.id}`) {
            let ticketChannel = button.channel;

            let allMessages = await ticketChannel.messages.fetch()
            let systemMessages = allMessages.filter(m => m.content && m.author.id != client.user.id && !m.author.bot).map(m => msToTime(m.createdTimestamp) +" | "+ m.author.tag + ": " + m.cleanContent).join("\n");
            if(!systemMessages) systemMessages = "Kanalda herhangi bir konu konuşulmamış."

            let attch = new MessageAttachment(Buffer.from(systemMessages), `saved_transcript_${button.channel.id}.txt`)
            ticketChannel.send({
                content: `${button.clicker.user} dökümanınız hazır!`,
                attachments: [attch]
            })
        }

        if(button.customId == `ticket_claim_${button.channel.id}`) {
            let ticketChannel = button.channel;
            let createdBy = client.users.cache.get(ticketChannel.name.split("destektalebi-")[1]) || client.users.cache.get(ticketChannel.name.split("sahiplenilmiş-talep-")[1]) || client.users.cache.get(ticketChannel.name.split("kapatılmış-talep-")[1])

            if(!button.member._roles.includes(client.tickets.moderatorRole)) return;

            let claimEmbed = new MessageEmbed()
                .setColor("#f5bf42")
                .setDescription(`Sayın <@${createdBy.id}>,\n${button.clicker.user} isimli yetkilimiz talebi sahiplendi. Artık kanal içerisinde sorununuzu dile getirebileceksiniz.`)

            button.channel.edit({
                name: `sahiplenilmiş-talep-${createdBy}`,
                parent: client.tickets.claimedCategory,
                permissionOverwrites: [
                    {
                        id: createdBy.id,
                        allow: ["SEND_MESSAGES","VIEW_CHANNEL","ATTACH_FILES","READ_MESSAGE_HISTORY","EMBED_LINKS"]
                    },
                    {
                        id: guild.roles.everyone,
                        deny: ["VIEW_CHANNEL"]
                    },
                    {
                        id: client.tickets.moderatorRole,
                        allow: ["SEND_MESSAGES","VIEW_CHANNEL","ATTACH_FILES","READ_MESSAGE_HISTORY","EMBED_LINKS"],
                        deny: ["MANAGE_MESSAGES"]
                    }
                ]
            })

            button.channel.send({embeds: claimEmbed})
        }    
        
        function msToTime(ms) {
            let fullFill = (a, limit) => ("0".repeat(69) + a.toString()).slice(limit ? -limit : -2);

            let daet = new Date(ms);
            
            let day = fullFill(daet.getDate());
            let month = fullFill(daet.getMonth());
            let year = fullFill(daet.getFullYear(), 4);
            
            let hours = fullFill(daet.getHours());
            let mins = fullFill(daet.getMinutes());
            let secs = fullFill(daet.getSeconds());
            
            return `${day}/${month}/${year} ${hours}:${mins}:${secs}`;
        }
    }
}
