const TelegramBot = require('node-telegram-bot-api');

const TOKEN = process.env.TOKEN;
const bot = new TelegramBot(TOKEN, {
    polling: {
        interval: 300,
        autoStart: true,
        params: {
            timeout: 10
        }
    }
});

let users = {};

bot.onText(/\/start/, (msg) => {
    bot.sendMessage(msg.chat.id, "Привет! Введи своё имя:");
    users[msg.chat.id] = {};
});

bot.on('message', (msg) => {
    const chatId = msg.chat.id;

    if (!users[chatId]) return;

    const user = users[chatId];

    if (!user.name) {
       user.name = msg.text;
       user.username = msg.from.username || "нет username";
        bot.sendMessage(chatId, "Какая у тебя сфера? (например IT, Marketing)");
        return;
    }

    if (!user.field) {
        user.field = msg.text;
        bot.sendMessage(chatId, "Твои интересы? (через запятую)");
        return;
    }

    if (!user.interests) {
        user.interests = msg.text.split(',').map(i => i.trim());
        bot.sendMessage(chatId, "Твоя цель? (нетворкинг, партнерство и т.д.)");
        return;
    }

    if (!user.goal) {
        user.goal = msg.text;

        bot.sendMessage(chatId, "✅ Профиль сохранен! Напиши /find для поиска партнера");
    }
});

bot.onText(/\/find/, (msg) => {
    const chatId = msg.chat.id;
    const currentUser = users[chatId];

    if (!currentUser || !currentUser.goal) {
        bot.sendMessage(chatId, "Сначала заполни профиль через /start");
        return;
    }

    let bestMatch = null;
    let bestScore = 0;

    for (let id in users) {
        if (id == chatId) continue;

        const other = users[id];

        let score = 0;

        if (currentUser.field === other.field) score += 3;

        const common = currentUser.interests.filter(i => other.interests.includes(i));
        score += common.length * 2;

        if (currentUser.goal === other.goal) score += 2;

        if (score > bestScore) {
            bestScore = score;
            bestMatch = other;
        }
    }

    if (bestMatch) {
        bot.sendMessage(chatId, `🔥 Найден партнер:

Имя: ${bestMatch.name}
Username: @${bestMatch.username}
Сфера: ${bestMatch.field}
Интересы: ${bestMatch.interests.join(', ')}`);
    } else {
        bot.sendMessage(chatId, "😢 Пока нет подходящих пользователей");
    }
});