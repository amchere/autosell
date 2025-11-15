// Шаг 1: Показ ссылки для авторизации в модальном окне в Google Таблицах
function showAuthorizationLinkNew() {
  var clientId = '52771695';
  var redirectUri = 'https://google.com/';
  var scope = 'photos,groups,wall,offline,stats,notify,market,video,docs,ads,photos.upload,groups.manage,groups.join,messages,wall.post,messages.write'; // Добавлены все доступные права
  var apiVersion = '5.131';
  var authorizationUrl = `https://oauth.vk.com/authorize?client_id=${clientId}&display=page&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}&response_type=code&v=${apiVersion}`;

  // Создаем пользовательский интерфейс в Google Таблицах
  var htmlOutput = HtmlService.createHtmlOutput(`<p><a href="${authorizationUrl}" target="_blank">Авторизоваться через VK</a></p><button onclick="google.script.run.closeAndPrompt()">OK</button>`)
    .setWidth(300)
    .setHeight(150);
  
  SpreadsheetApp.getUi().showModalDialog(htmlOutput, 'VK Авторизация');
}

// Функция для закрытия окна и вызова диалогового окна для ввода кода
function closeAndPrompt() {
  var ui = SpreadsheetApp.getUi();
  ui.alert('Окно будет закрыто. Теперь введите код авторизации.');

  // Закрываем окно и вызываем функцию promptForAuthCodeNew
  promptForAuthCodeNew();
}

// Шаг 2: Диалоговое окно для ввода кода авторизации
function promptForAuthCodeNew() {
  var ui = SpreadsheetApp.getUi();
  var response = ui.prompt('Введите код авторизации, полученный после VK авторизации');
  var authCode = "";

  if (response.getSelectedButton() == ui.Button.OK) {
    authCode = response.getResponseText();
    ui.alert('Получен код авторизации: ' + authCode);
    getVKAccessTokenNew(authCode);
  } else {
    ui.alert('Пользователь нажал кнопку отмены.');
  }
}

// Шаг 3: Обмен кода на токен доступа
function getVKAccessTokenNew(authCode) {
  var clientId = '52771695';
  var clientSecret = 'sTpWyJlhG8VRpaFLpkau'; // Вставьте ваш clientSecret сюда
  var redirectUri = 'https://google.com/';
  var grantType = 'authorization_code'; // Указываем grant_type как 'authorization_code'
  var scope = 'photos,groups,wall,offline,stats,notify,market,video,docs,ads,photos.upload,groups.manage,groups.join,messages,wall.post,messages.write'; // Добавлены все доступные права
  var tokenUrl = `https://oauth.vk.com/access_token?client_id=${clientId}&client_secret=${clientSecret}&redirect_uri=${encodeURIComponent(redirectUri)}&code=${authCode}&grant_type=${grantType}`;

  try {
    var response = UrlFetchApp.fetch(tokenUrl);
    var data = JSON.parse(response.getContentText());

    if (data.error) {
      throw new Error(`Ошибка VK API: ${data.error.error_msg}`);
    }

    var accessToken = data.access_token;
    var expiresIn = data.expires_in;
    var userId = data.user_id;
    var ui = SpreadsheetApp.getUi();
    ui.alert(`Получен токен доступа: ${accessToken}\nВремя жизни токена: ${expiresIn} секунд\nID пользователя: ${userId}\nПрава токена: ${scope}`);

    // Проверяем фактически полученные права
    checkPermissionsNew(accessToken);

  } catch (error) {
    var ui = SpreadsheetApp.getUi();
    ui.alert(`Произошла ошибка: ${error.message}`);
  }
}

// Функция для проверки фактически полученных прав
function checkPermissionsNew(accessToken) {
  var apiUrl = `https://api.vk.com/method/account.getAppPermissions?access_token=${accessToken}&v=5.131`;

  try {
    var response = UrlFetchApp.fetch(apiUrl);
    var data = JSON.parse(response.getContentText());

    if (data.error) {
      throw new Error(`Ошибка: ${data.error.error_msg}`);
    }

    var permissions = data.response;
    var permissionsText = decodePermissions(permissions);
    var ui = SpreadsheetApp.getUi();
    ui.alert('Фактически полученные права: ' + permissionsText);

  } catch (error) {
    var ui = SpreadsheetApp.getUi();
    ui.alert(`Произошла ошибка при проверке прав: ${error.message}`);
  }
}

// Функция для расшифровки битовой маски прав
function decodePermissions(permissions) {
  var permissionList = [];
  if (permissions & 1) permissionList.push("notify");
  if (permissions & 2) permissionList.push("friends");
  if (permissions & 4) permissionList.push("photos");
  if (permissions & 8) permissionList.push("audio");
  if (permissions & 16) permissionList.push("video");
  if (permissions & 32) permissionList.push("docs");
  if (permissions & 64) permissionList.push("notes");
  if (permissions & 128) permissionList.push("pages");
  if (permissions & 256) permissionList.push("status");
  if (permissions & 512) permissionList.push("offers");
  if (permissions & 1024) permissionList.push("questions");
  if (permissions & 2048) permissionList.push("wall");
  if (permissions & 4096) permissionList.push("groups");
  if (permissions & 8192) permissionList.push("messages");
  if (permissions & 16384) permissionList.push("email");
  if (permissions & 32768) permissionList.push("notifications");
  if (permissions & 65536) permissionList.push("stats");
  if (permissions & 131072) permissionList.push("ads");
  if (permissions & 262144) permissionList.push("market");

  return permissionList.join(', ');
}
