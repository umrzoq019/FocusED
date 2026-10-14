import {Bot} from 'node-telegram-bot-api';
import {run} from 'node-telegram-bot-api/node';

// Keep the existing standalone handlers on the maintained, fetch-based SDK.
// Constructing the adapter never starts polling or sends a message.
export default class TelegramAdapter {
 constructor(token){this.bot=new Bot(token);}
 onText(pattern,handler){this.bot.hears(pattern,async(ctx,next)=>{await handler(ctx.message,ctx.match);await next();});}
 on(event,handler){
  if(event==='polling_error'){this.bot.catch(()=>handler({code:'TELEGRAM_REQUEST_FAILED'}));return;}
  this.bot.on(event,async(ctx,next)=>{await handler(event==='callback_query'?ctx.callbackQuery:ctx.message);await next();});
 }
 sendMessage(chat_id,text,options={}){return this.bot.api.sendMessage({chat_id,text,...options});}
 sendChatAction(chat_id,action){return this.bot.api.sendChatAction({chat_id,action});}
 answerCallbackQuery(callback_query_id,options={}){return this.bot.api.answerCallbackQuery({callback_query_id,...options});}
 start(){return run(this.bot);}
}
