# nivodesk

Your Notion tasks and a focus timer in one place, for your tablet, laptop and phone.

- **Tasks** stay in Notion. nivodesk reads them and sends your changes back.
- **Focus sessions** are saved in a folder on your own computer, or on Hostinger if you put the app there.
- **Sign-in** comes first. Nothing opens without your email and password.
- **Demo mode** opens after that, so you can try everything before you connect Notion.

You need Node 18 or newer. To see your version, run `node -v`. If it is older, get a new one at <https://nodejs.org>. There is nothing else to install.

## 1. Start it on your Windows laptop

1. Unzip `nivodesk.zip` into a folder.
2. Double-click `start-windows.bat` in that folder.
3. Your browser opens `http://localhost:8000`. Keep the black window open while you use the app.
4. The first time, nivodesk is locked. Open the `.env` file in the folder with Notepad or VS Code, fill in `APP_EMAIL` and `APP_PASSWORD`, and save. Then click **Check again** and sign in.

You can also open the folder in VS Code, choose **Terminal**, then **New Terminal**, and run:

```
node server.js
```

Then open <http://localhost:8000> in your browser. This works on a Mac or Linux computer too. To stop the app, press **Ctrl+C** in that window.

## 2. Connect Notion

**Create the key**

1. Open <https://app.notion.com/developers/connections> and choose **Internal connections**.
2. Click **Create a new connection**, name it nivodesk and pick your workspace.
3. In **Configuration**, allow it to read, update and insert content.
4. Copy the **API token**. This is your Notion key.

**Share your tasks database**

1. In the same place, open **Content access** and click **Edit access**.
2. Pick your tasks database and save.
3. In Notion, open the database as a full page, click **•••** at the top right, then **Copy link**.

You can also share it from that **•••** menu: open **Connections** and add nivodesk.

**Fill in the settings file**

1. In the nivodesk folder, right-click `.env`, choose **Open with**, then VS Code or Notepad. nivodesk makes this file the first time it starts.
2. Fill in these lines and save:

   ```ini
   NOTION_API_KEY=paste your key here
   NOTION_DATABASE_ID=paste the link to your tasks database here
   APP_TIMEZONE=Asia/Kolkata
   APP_EMAIL=your email
   APP_PASSWORD=choose a long password
   ```

   Paste the whole link. You do not need to find the ID in it.
3. In nivodesk, click **Connect Notion**, then **Check again**. If you changed the email or password, sign in again.

nivodesk finds your status, priority, due date and project properties by itself. If a match is wrong, change it in **Settings**, under **Field matching**.

| Setting | What it is |
|---|---|
| `NOTION_API_KEY` | Your Notion key |
| `NOTION_DATABASE_ID` | The link or ID of your tasks database |
| `APP_TIMEZONE` | Decides when "today" starts |
| `APP_EMAIL` | The email you sign in with |
| `APP_PASSWORD` | The password you sign in with. Use 12 characters or more, and do not reuse one from another site. nivodesk stays locked until both are set. |

## 3. Put it on Hostinger

You need a plan that can run Node apps. Hostinger's guides say its web and cloud plans can. If you do not see **Web App** in step 1, your plan or account does not have it.

1. In hPanel, open **Websites**, click **Create site** and choose **Web App**.
2. Choose an address, for example `nivodesk.yourdomain.com`, or the temporary one that Hostinger offers. Do not choose the address of your main website, because that site would have to be removed first.
3. Upload `nivodesk.zip`.
4. Check the settings:

   | Setting | Value |
   |---|---|
   | Framework | Other |
   | Node version | 22 or 24 |
   | Build command | None |
   | Output directory | Leave empty |
   | Entry file | `server.js` |

5. Under **Environment variables**, add the same five settings as in your `.env` file, with the same names. You must set `APP_EMAIL` and `APP_PASSWORD` here.
6. Click **Deploy**, then open the address and sign in. The address should start with `https`. If it does not, open **Security**, then **SSL**, and install the free certificate.

**On the tablet or phone:** open the same address in Chrome, sign in, then choose **Add to Home screen** in the browser menu.

**Your focus history on Hostinger:** nivodesk keeps it in a folder named `nivodesk-data`, outside the app, because Hostinger replaces the app's own folder with every update. After your first focus session, open **File Manager** and look for it in `domains`, in the folder named after your address. Download a copy now and then as a backup.

**To update later:** open **Deployments**, click **Redeploy**, choose **Upload new files**, add the new zip, then click **Save and redeploy**.

## Good to know

- A focus session counts for the day it finishes.
- The timer runs on the device where you start it. The history is shared by all your devices.
- If a session finishes while you are offline, it stays on that device and saves when you are back online.
- The timer makes no sound and sends no notifications.
- Pending, In progress and Completed follow the status groups in Notion. If Blocked is in the In progress group there, it counts as In progress here.
- nivodesk loads up to 3,000 tasks, starting with the ones changed most recently.

## If something goes wrong

On your laptop, your settings are in the `.env` file. On Hostinger, they are under **Environment variables**.

| You see | Do this |
|---|---|
| Notion did not accept your key | Copy the key again into `NOTION_API_KEY`. |
| Notion could not find your database | Share the database with your connection. Check the link in `NOTION_DATABASE_ID`. |
| Your Notion connection cannot edit this database | Allow update and insert content in the connection's **Configuration**. |
| nivodesk may be running already | Open <http://localhost:8000>, or close the other black window first. |
| nivodesk cannot save to its data folder | If the nivodesk folder is in a protected place such as Program Files, move it to Documents. |
| The Hostinger address shows an error | Check that the entry file is `server.js`, then look in **Runtime logs**. |
| A certificate warning on an old tablet | Android 7.0 and older do not trust many free certificates. Use Firefox on that tablet. |
| Set your sign-in | Fill in both `APP_EMAIL` and `APP_PASSWORD`. |
| You forgot your password | Change `APP_PASSWORD`. This also signs out every device. |

## Try it on your tablet before you host it

Use this only on your home Wi-Fi.

1. Set `APP_EMAIL` and `APP_PASSWORD` in `.env` and save.
2. If nivodesk is running, close its black window or press **Ctrl+C**.
3. In the VS Code terminal, run `node server.js --wifi`. If Windows Firewall asks, click **Allow**.
4. On your tablet, open the address that the terminal shows. If it shows more than one, try each.

## What is in the folder

| Folder or file | What it holds |
|---|---|
| `start-windows.bat` | Starts the app on Windows with a double-click |
| `server.js` | The app itself. Hostinger starts this file. |
| `public` | The page, styles and scripts. The only part a browser can reach. |
| `app` | The code that talks to Notion and saves focus sessions |
| `data` | Your focus history and a saved copy of your tasks. On Hostinger, the `nivodesk-data` folder is used instead. |
| `docs` | The design and copy guides |
| `.claude/agents` | The UI/UX and copywriting agents, for future changes in Claude Code |
| `.env` | Your private settings, made at the first start. Never share it. |
