const TelegramBot = require("node-telegram-bot-api");
const ytdl=require("ytdl-core");
const fs= require("fs");

require("dotenv").config();
const token = process.env.BOT_TOKEN;
const bot = new TelegramBot(token, { polling: true });
const apiKey = "0837213505e842f3a3b0490b885afd02";
const units = "metric";

async function getWeather(city) {
  const wApi=`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${units}`;
  const res= await fetch(wApi);
  const data= await res.json();
  return data.main.temp;
}
const url =
  "https://currency-converter-pro1.p.rapidapi.com/latest-rates?base=USD";
const options = {
  method: "GET",
  headers: {
    "x-rapidapi-key": "3a85454212mshfe09c9b1b69ab49p1aa3e3jsn784737adc563",
    "x-rapidapi-host": "currency-converter-pro1.p.rapidapi.com",
  },
};


async function getCurrency(params) {
    const res= await fetch(url,options);
    const data= await res.json();
    return data.result.UZS;
    
}


// /start komandasi
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;

  bot.sendMessage(chatId, "Salom 👋 Tugmani tanlang:", {
    reply_markup: {
      inline_keyboard: [
        [{ text: "👤 Profilim", callback_data: "profile" }],
        [{ text: "ℹ️ Bugungi kun ", callback_data: "date" }],
        [{ text: "ℹ️ Ob havo malumoti", callback_data: "weather" }],
        [{ text: "ℹ️ Dollar kursi", callback_data: "currency" }],
        [{ text: "🖇️ Link orqali video olish", callback_data: "video" }],
        [{ text: "❌ Chiqish", callback_data: "exit" }],
      ],
    },
  });
});




// Tugma bosilganda ishlaydi
bot.on("callback_query", async(query) => {
  const chatId = query.message.chat.id;
  const data = query.data;

  if (data === "profile") {
    bot.sendMessage(chatId, `👤 Sizning ismingiz: ${query.from.first_name}, ${query.from.id}`);
  } else if (data === "date") {
    bot.sendMessage(
      chatId,
      "Bugungi sana:" + new Date().toLocaleTimeString("uz-UZ")
    );
  } else if (data === "weather") {
    bot.sendMessage(chatId,"Shahar nomini kiriitng ...:");
     bot.on("message", async(msg)=>{
          let temp= await getWeather(msg.text);
      bot.sendMessage( chatId,"Hozirgi " + msg.text+ " shahridagi  ob havo: "+temp + " Gradus");
    })
  }
   else if (data === "currency") {
    let cur= await getCurrency();
   
    bot.sendMessage(chatId, "1 dollar="+cur+ " so'm");
  }else if(data=="video"){
     bot.sendMessage(chatId,"Havolani jo'nating:");
     bot.on("message",(msg)=>{
       let link=msg.text;
       if(link && link.includes("youtube.com") || link.includes("youtu.be")){
          bot.sendMessage(chatId,"⌛ video tayyorlanmoqda kuting ...");
          try {
            const path= `video_${chatId}.mp4`;
            const stream= ytdl(link,{quality:"lowest"}).pipe(fs.createWriteStream(path));
            stream.on("finish",()=>{
              bot.sendVideo(chatId,path.then(()=>{
                fs.unlinkSync(path);
              }))
            })
          } catch (error) {
            bot.sendMessage(chatId,"❌. Xatolik video ni yuklab bo'lmadi yana qayta urinib ko'ring.");
            console.log(error);
            
          }
       }
       
     })
  }
   
   
  bot.answerCallbackQuery(query.id);
});



