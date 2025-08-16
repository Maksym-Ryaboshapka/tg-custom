require("dotenv").config();
const readline = require("readline");
const { TelegramClient } = require("telegram");
const { StoreSession } = require("telegram/sessions");
const chalk = require("chalk");
const ask = (text) => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(text, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
};

const apiId = Number(process.env.API_ID);
const apiHash = process.env.API_HASH;
const storeSession = new StoreSession("sessions");

(async () => {
  const client = new TelegramClient(storeSession, apiId, apiHash, {
    connectionRetries: 5,
  });

  await client.start({
    phoneNumber: async () => await ask("Please enter your number: "),
    password: async () => await ask("Please enter your password (if any): "),
    phoneCode: async () => await ask("Please enter the code you received: "),
    onError: (err) => {
      throw err;
    },
  });

  console.log(chalk.default.green("You should now be connected"));

  const username = (await ask(
    "Please enter the username you want to send a message to: "
  )).replace("@", "");
  const msgText = await ask("Please enter your message text: ");
  const agree = await ask(
    `Are you sure you want to send a message to user @${username}? (yes/no): `
  );

  if (agree !== "yes") {
    throw new Error("Sending message cancelled");
  }

  await client.sendMessage(username, { message: msgText });
  console.log(
    chalk.default.green(`The message was successfully sent to @${username}`)
  );
})();
