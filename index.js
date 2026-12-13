require("dotenv").config()
const { Intents } = require('discord.js')
const { GCommandsClient } = require("gcommands");

const client = new GCommandsClient({
    cmdDir: "commands/",
    eventDir: "events/",
    language: "turkish",
    commands: {
        slash: 'both',
        context: 'false',
        prefix: 'd!'
    },
    intents: [Intents.FLAGS.GUILDS, Intents.FLAGS.GUILD_MEMBERS, Intents.FLAGS.GUILD_INTEGRATIONS]
});

client.on("ready", () => {
    client.user.setActivity(`#destek-al kanalına girip butona basarak destek alabilirsin. | www.duslergezegeni.com`, { type: "PLAYING" });
    console.log("Hoş Geldiniz.")

    client.tickets = {
        category: process.env.ticketCategory,
        closedCategory: process.env.ticketClosedCategory,
        archiveCategory: process.env.archiveCategory,
        claimedCategory: process.env.claimedCategory,
        moderatorRole: process.env.ticketModeratorRole
    }
})

client
    .on("log", console.log)

client.login(process.env.DISCORD_TOKEN || process.env.token)