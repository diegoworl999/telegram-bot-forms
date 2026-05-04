import { Telegraf } from "telegraf";
import { google } from "googleapis";

// crear el bot
const bot = new Telegraf(process.env.BOT_TOKEN!);

// conectar con la api de google sheets
const auth = new google.auth.GoogleAuth({
    keyFile: './credentials.json',
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
});

const sheets = google.sheets({ version: 'v4', auth });

async function leerHoja() {
    const spreadsheetId = process.env.ID_HOJA!;
    const range = 'Respuestas de formulario 3!A1:F';

    try {
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId,
            range,
        });
        return response.data.values;
    }catch (err) {
        console.error('Error al leer Google Sheets: ', err);
        throw err;
    }
}

bot.start((ctx) => ctx.reply('Hola, soy un bot de telegram'));


// comandos

bot.command('ping', (ctx) => ctx.reply('pong!'));

bot.command('revisar', async (ctx) => {
    await ctx.reply('Consultando Hoja...');

    try {
        const filas = await leerHoja();

        if (!filas || filas.length === 0) {
            return ctx.reply('La Hoja está vacía')
        }
        const ultimaFila = filas.at(-1);


        const mensaje = `
    <b>📊 Último Registro:</b>
    • <b>Nombre:</b> ${ultimaFila?.[1] || 'N/A'}
    • <b>Email:</b> ${ultimaFila?.[2] || 'N/A'}
    • <b>Servicio Solicitado:</b> ${ultimaFila?.[4] || 'N/A'}
    • <b>Mensaje:</b>
        ${ultimaFila?.[5] || 'N/A'}
        `;

        await ctx.replyWithHTML(mensaje);
    } catch (err) {
        console.error('Error detallado en el comando revisar:', err);
        await ctx.reply('No he podido leer la hoja');
    }
});


bot.launch();
console.log('Bot de Telegram funcionando');
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));