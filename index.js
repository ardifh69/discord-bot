// === IMPORT MODULE ===
import {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  Events
} from "discord.js";
import dotenv from "dotenv";
dotenv.config();

// === KONFIGURASI ===
const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = "1431163353845469244"; 
const GUILD_ID = "1421125840975954034"; 

if (!TOKEN) {
  console.error("❌ DISCORD_TOKEN tidak ditemukan di file .env.");
  process.exit(1); 
}

// === INISIALISASI CLIENT ===
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

// === FUNGSI WAKTU WIB ===
function getTimeWIB() {
  const now = new Date();
  const optionsDate = { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Jakarta" };
  const optionsTime = { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" };
  const datePart = new Intl.DateTimeFormat("id-ID", optionsDate).format(now);
  const timePart = new Intl.DateTimeFormat("id-ID", optionsTime).format(now);
  return { datePart, timePart };
}

// === FUNGSI MEMBUAT EMBED SIGNAL ===
function createSignalEmbed(type) {
  const { datePart, timePart } = getTimeWIB();
  const isBuy = type === "buy";

  const emoji = isBuy ? "🟢" : "🔴";
  const title = isBuy ? "ENTRY BUY XAUUSD" : "ENTRY SELL XAUUSD";
  const color = isBuy ? 0x00ff66 : 0xff4444;

  return new EmbedBuilder()
    .setColor(color)
    .setTitle(`${emoji} ${title}`)
    .setDescription(
      "⚠️ | *Data real-time mungkin sedikit lambat*\n\n" +
      "👤 | **Trader:** anonymous\n\n" +
      `📍 | **Entry Price:** Open candle ${timePart} WIB\n` +
      "🛑 | **SL:** 20 Pips\n" +
      "🎯 | **TP 1:** 80 Pips\n" +
      "🎯 | **TP 2:** Swing Terdekat\n" +
      "🎯 | **TP 3:** Opsional\n\n" +
      `🕒 | **Waktu Entry (WIB):** ${datePart}, ${timePart}`
    )
    .setFooter({
      text: "Reverse Price Action Bot | Disclaimer: Trading berisiko tinggi.",
    })
    .setTimestamp();
}

// === COMMANDS ===
const commands = [
  new SlashCommandBuilder()
    .setName("buy")
    .setDescription("Entry BUY XAUUSD dengan TP dan SL otomatis"),
  new SlashCommandBuilder()
    .setName("sell")
    .setDescription("Entry SELL XAUUSD dengan TP dan SL otomatis"),
].map(cmd => cmd.toJSON());

// === REGISTRASI COMMAND ===
const rest = new REST({ version: "10" }).setToken(TOKEN);

async function registerCommands() {
  try {
    console.log("🧹 Menghapus command lama...");
    await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body: [] });
    console.log("✅ Semua command lama dihapus!");
    console.log("⚙️ Mendaftarkan command baru...");
    await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body: commands });
    console.log("✅ Commands berhasil terdaftar!");
  } catch (error) {
    console.error("❌ Gagal mendaftarkan command:", error);
  }
}

// === HANDLE COMMAND ===
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  try {
    if (interaction.commandName === "buy") {
      const embed = createSignalEmbed("buy");
      await interaction.reply({ embeds: [embed] });
    } else if (interaction.commandName === "sell") {
      const embed = createSignalEmbed("sell");
      await interaction.reply({ embeds: [embed] });
    }
  } catch (err) {
    console.error("❌ Error saat memproses perintah:", err);
    if (!interaction.replied) {
      await interaction.reply({
        content: "⚠️ Terjadi kesalahan saat memproses perintah ini.",
        flags: 64,
      });
    }
  }
});

// === LOGIN BOT ===
client.once(Events.ClientReady, () => {
  console.log(`🤖 Bot aktif sebagai ${client.user.tag}`);
});

(async () => {
  await registerCommands();
  await client.login(TOKEN);
})();
