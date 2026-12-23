'use strict';
/* Every message the server can send, in one place. */

const { HOSTED } = require('./config');

const TEXT = {
  'err.key': 'Notion did not accept your key. Check NOTION_API_KEY in the .env file.',
  'err.database': 'Notion could not find your database. Check the link in the .env file, and share the database with your connection.',
  'err.permission': 'Your Notion connection cannot edit this database. Allow it to update and add content in Notion.',
  'err.read': 'Your Notion connection cannot read this database. Allow it to read content in Notion.',
  'err.busy': 'Notion is busy. Wait a few seconds, then try again.',
  'err.down': 'Notion is not working right now. Try again in a few minutes.',
  'err.slow': 'Notion is taking too long to answer. Try again in a moment.',
  'err.reach': 'nivodesk could not reach Notion. Check the internet connection, then try again.',
  'err.maybe': 'Notion may have added it anyway. Close this form and refresh your tasks before you try again.',
  'err.rejected': 'Notion did not accept this change. Refresh your tasks, then try again.',
  'err.gone': 'This task is no longer in Notion.',
  'err.readonly': 'This field can only be changed in Notion.',
  'err.data': 'nivodesk cannot save to its data folder. Check that the folder is not read-only.',
  'err.notfound': 'This page does not exist.',
  'err.unexpected': 'Something went wrong. Try again, or reload the page.',
  'err.session': 'This focus session could not be saved.',
  'check.name': 'Enter a task name.',
  'check.name.long': 'Keep the name under 200 characters.',
  'check.date': 'Enter a valid date.',
  'check.dates': 'The start date must be on or before the due date.',
  'check.start.only': 'Add a due date too, or clear the start date.',
  'check.goal': 'Choose a daily goal from 1 to 8 hours.',
  'history.range.error': 'The first date must be on or before the last date.',
  'sign.email': 'Enter your email.',
  'sign.empty': 'Enter your password.',
  'sign.wrong': 'That email or password is not right. Try again.',
  'sign.locked': 'Too many tries. Wait a few minutes, then try again.',
  'sign.expired': 'You have been signed out. Sign in again to continue.',
  'setup.nokey': 'Your Notion key is missing. Add it to NOTION_API_KEY in the .env file, then check again.',
  'setup.nodb': 'Your Notion database link is missing. Add it to NOTION_DATABASE_ID in the .env file, then check again.',
  'setup.noboth': 'Your Notion key and database link are missing. Add both to the .env file, then check again.',
  'setup.signin': 'nivodesk stays locked until you choose an email and password. Set APP_EMAIL and APP_PASSWORD in the .env file, then check again.'
};

module.exports = (code) => {
  const s = TEXT[code] || TEXT['err.unexpected'];
  // A hosted app has no .env file: its settings live in the hosting panel.
  return HOSTED ? s.replace('in the .env file', 'in your environment variables on Hostinger').replace('to the .env file', 'to your environment variables on Hostinger') : s;
};
