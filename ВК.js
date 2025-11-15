//Сервисный ключ  625a515c625a515c625a515c1d617f6a656625a625a515c051ded320a614af598e88999 акаунт на мой номер!!!в это браузере!!!
//Защищённый ключ  sTpWyJlhG8VRpaFLpkau  sTpWyJlhG8VRpaFLpkau






//https://oauth.vk.com/authorize?client_id=52771695&display=page&redirect_uri=https://google.com/&scope=photos,wallnotify,video,stories,pages,wall,offline,docs,groups&response_type=code&v=5.131
//https://www.google.com/?code=8ccedb607f3a4d13d9




//Идентификатор развертывания
//// AKfycbzAr7cwrkma72WzL2GcnzUCPfLM_dwwLW4lgK32btw4A4Agu2xrWegchlL7LO5nsctl
//Веб-приложение
//URL
// https://script.google.com/macros/s/AKfycbzAr7cwrkma72WzL2GcnzUCPfLM_dwwLW4lgK32btw4A4Agu2xrWegchlL7LO5nsctl/exec

/// образец из вк curl "https://id.vk.com/oauth2/auth" -d "client_id=7915193&grant_type=authorization_code&code_verifier=KnHKAdqyW57MUbjRcScaZRU9Bw26Kez9zwBgti779zU&device_id=1111&code=1f06e0c317b5b524c6&redirect_uri=https://vk.com/blank.html"

/// ВРОДЕ ПРАВИЛЬНЫЙ ЗАПРОС
//https://oauth.vk.com/authorize?client_id=52771695&displaypage&redirect_uri=https://oauth.vk.com/blank.html&scope=friends,photos,wallnotify,friends,audio,video,stories,pages,menu,status,notes,messages,wall,ads,offline,docs,groups,notifications,stats,email,market,phone_number&response_type=token&v=5.199
//// и ответ на него
///   https://oauth.vk.com/blank.html#access_token=vk1.a._dcgS9tO8yqCwDaOCnOhSTDzIXF8BxA-kDub8_9rwRZVUJKc3ptxOL5KleCE7IPZ7cN9be8130EmIPPE23hhsYx3MBTKIo2yGPx3TtsnLoWT5-Hrso_XWfGwSh9zFEIDtS88bmbRBlsS_OTBaO4qc3K1A7I-mfks-khcDKNr0im3_okCVnk1Vz_z8fby7Ar_IR0rJQzOeqGyeNI3IHSWnA&expires_in=0&user_id=893036326
// и вроде правильные разрешения  Информация	Permissions: 140487894  access_token=vk1.a._dcgS9tO8yqCwDaOCnOhSTDzIXF8BxA-kDub8_9rwRZVUJKc3ptxOL5KleCE7IPZ7cN9be8130EmIPPE23hhsYx3MBTKIo2yGPx3TtsnLoWT5-Hrso_XWfGwSh9zFEIDtS88bmbRBlsS_OTBaO4qc3K1A7I-mfks-khcDKNr0im3_okCVnk1Vz_z8fby7Ar_IR0rJQzOeqGyeNI3IHSWnA


//////https://oauth.vk.com/blank.html#access_token=vk1.a.b528z_rykXDUCtDxO58Y3_WW78xqavxweH2lLQVUbY4kCmzKpvofZRRMLIjaqicGJAaZvvd8tkkVTmhPqYMf0CjXgpm9gNxZim1Yq_TUGnX2b_Q3hNzB26MNefMZqyBFRa6vNlE9G8l5pddvFACjRCdxqqwpgqf2tSSsKF3FMF0Npf9AZWS-Y2rQuhDRYLhvARALZJ3Tl7ruxc10FLSdug&expires_in=0&user_id=893036326


//https://oauth.vk.com/blank.html#access_token=vk1.a.4sql5VXvXxdYoXxwHVREujMDKWgPvO9oDylx8MLlyS372HxjVwhwJo0HTzZaJY02smn-XbfUt5srf7unVj1lUEvtFKc6hDvI46Tz4WOBaP0pSTNu_nXTCKMLAolNthDNpVBtu3O2_3g4Do-eSrRWt0szkOO9RTXrUjlQ_cT2wcZnXvmvZj1ejFK5i-jcTKPG569eYaBGU4loaASpR3VEiw&expires_in=0&user_id=893036326

//https://oauth.vk.com/blank.html#access_token=vk1.a._AqB00LhVGGAwMjYbVkLlGPSLnsyN-XJ99_iEOq5WfsYOS79mxBIbDqfikRry0hpdfy8-vei1SiT4ga5U_DlH3L4ZIQTJn7LWHjjucgNE-lej2U0hBudXyaK8DKCES65hibwLw0ZonJXRIWg2uNtKkvxNeaIAoEDEBpECKQ_jEq0CfafrskzOfgwnjVIzc9_NTMn8T7w2L15Eq3jwKrKDQ&expires_in=0&user_id=893036326



function postContentToVKGroup() {
  var accessToken = 'vk1.a.lLJtmExjIqlOOp_kC0DBfesSDW_DSzu06UXLKlLMqhANIBi3-Ah-lg9JQKkOuX89YftWpAT2dI39xN8EtBuSZKYm4l4EJEsb22UyYJM38cMIZDIel2cmbn0i6wJcyIHdW_40SRHiHOrcZaRC16qWXkk-hcdEdqRDhnqABwIB7muc2gtQ0mvXfj9wykXr5xoWo6oOTdzKRammdo-VINw3Wg';
  const apiVersion = '5.199'; // Версия API VK
  const groupId = '228454221'; // ID вашей группы
  const message = 'Это тестовый пост с изображением'; // Текст поста
  const filePath = 'IMG_20191021_130936.jpg'; // Название файла изображения (должен быть в Google Drive)

  try {
    // Шаг 1: Загрузка изображения на сервер VK
    const uploadServerResponse = UrlFetchApp.fetch(`https://api.vk.com/method/photos.getWallUploadServer?group_id=${groupId}&access_token=${accessToken}&v=${apiVersion}`);
    const uploadServerData = JSON.parse(uploadServerResponse.getContentText());

    if (uploadServerData.error) {
      throw new Error(`Ошибка VK API: ${uploadServerData.error.error_msg}`);
    }

    const uploadUrl = uploadServerData.response.upload_url;

    // Шаг 2: Загрузка изображения на сервер
    const file = DriveApp.getFilesByName(filePath).next();
    const imageBlob = file.getBlob();

    const uploadResponse = UrlFetchApp.fetch(uploadUrl, {
      method: 'post',
      payload: {
        photo: imageBlob
      }
    });

    const uploadData = JSON.parse(uploadResponse.getContentText());

    // Логируем данные загруженного изображения
    Logger.log('uploadData: ' + JSON.stringify(uploadData));

    // Шаг 3: Сохранение загруженного изображения
    const serverString = String(parseInt(uploadData.server, 10)); // Преобразуем server в строку без точки
    Logger.log('server: ' + serverString); // Логируем значение параметра server
    Logger.log('type of server: ' + typeof serverString); // Логируем тип параметра server

    const savePhotoResponse = UrlFetchApp.fetch('https://api.vk.com/method/photos.saveWallPhoto', {
      method: 'post',
      payload: {
        group_id: groupId,
        photo: uploadData.photo,
        server: serverString, // Используем преобразованный server
        hash: uploadData.hash,
        access_token: accessToken,
        v: apiVersion
      }
    });

    const savePhotoData = JSON.parse(savePhotoResponse.getContentText());

    // Логируем данные сохраненного изображения
    Logger.log('savePhotoData: ' + JSON.stringify(savePhotoData));

    if (savePhotoData.error) {
      throw new Error(`Ошибка VK API: ${savePhotoData.error.error_msg}`);
    }

    const photoId = savePhotoData.response[0].id;
    const ownerId = savePhotoData.response[0].owner_id;

    // Шаг 4: Публикация поста с изображением
    const postResponse = UrlFetchApp.fetch('https://api.vk.com/method/wall.post', {
      method: 'post',
      payload: {
        owner_id: `-${groupId}`, // От имени группы
        message: message,
        attachments: `photo${ownerId}_${photoId}`,
        access_token: accessToken,
        v: apiVersion
      }
    });

    const postData = JSON.parse(postResponse.getContentText());

    if (postData.error) {
      throw new Error(`Ошибка VK API: ${postData.error.error_msg}`);
    }

    Logger.log('Контент успешно опубликован в группе.');
  } catch (error) {
    Logger.log(`Произошла ошибка: ${error.message}`);
  }
}








function getVKGroupInfo() {
     const accessToken = 'vk1.a.LXQF6Phub76idINOFSyRIMLI58e7waFpBqeGwMEXFDjTrHvikwb3hilTBsBJNjlO1ELGggkxiPibWAnijxD3jeKoO_Cs5GZBqOHUsH3Id6NYAKJZwWLx-ZBulduId6o-_ZQEG7kHcfHRAq0g-jsEuNvWxJ1ZxM5w7QNRPa7LiCDd0UQMR80Xy4CuD5OfTFTc6xBkeMqfy4H5SGJCwXgFyw'; 
  const groupId = '228453985'; // ID вашей группы или короткое имя
  const apiVersion = '5.131'; // Версия API VK

  try {
    const response = UrlFetchApp.fetch(`https://api.vk.com/method/groups.getById?group_id=${groupId}&access_token=${accessToken}&v=${apiVersion}`);
    const data = JSON.parse(response.getContentText());

    if (data.error) {
      throw new Error(`Ошибка VK API: ${data.error.error_msg}`);
    }

    Logger.log(`Информация о группе: ${JSON.stringify(data.response)}`);
  } catch (error) {
    Logger.log(`Произошла ошибка: ${error.message}`);
  }
}
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Page');
}

function saveHtmlToDrive() {
  var clientId = '52771695';
  var clientSecret = '625a515c625a515c625a515c1d617f6a656625a625a515c051ded320a614af598e88999';
  var redirectUri = 'https://google.com/';
  var authUrl = 'https://oauth.vk.com/authorize?client_id=' + clientId + '&redirect_uri=' + redirectUri + '&scope=YOUR_SCOPE&response_type=token';

  var response = UrlFetchApp.fetch(authUrl);
  var content = response.getContentText();
  
  var file = DriveApp.createFile('VK_Authorization_Page.html', content, MimeType.HTML);
  Logger.log('HTML-код страницы сохранен на Google Диск: ' + file.getUrl());
}

function generateAuthUrl() {
  var clientId = '52771695';
  var redirectUri = 'https://your_redirect_uri/';
  var scope = 'friends,photos,wallnotify,friends,photos,audio,video,stories,pages,menu,status,notes,messages,wall,ads,offline,docs,groups,notifications,stats,email,market,phone_number';  // Укажите необходимые права доступа
  var authUrl = 'https://oauth.vk.com/authorize?client_id=' + clientId + '&redirect_uri=' + redirectUri + '&scope=' + scope + '&response_type=code';
  
  Logger.log('Перейдите по следующей ссылке для авторизации: ' + authUrl);
}

function getAccessTokenUsingRefreshToken(refreshToken) {
  var clientId = '52771695';
  var clientSecret = '625a515c625a515c625a515c1d617f6a656625a625a515c051ded320a614af598e88999';
  var tokenUrl = 'https://oauth.vk.com/access_token?grant_type=refresh_token&client_id=' + clientId + '&client_secret=' + clientSecret + '&refresh_token=' + refreshToken;

  var response = UrlFetchApp.fetch(tokenUrl);
  var content = response.getContentText();
  var json = JSON.parse(content);
  
  if (json.error) {
    Logger.log('Ошибка: ' + json.error_description);
    return null;
  } else {
    var accessToken = json.access_token;
    var newRefreshToken = json.refresh_token;  // Обновите refresh token, если он поменялся

    // Сохраните новый refresh token
    Logger.log('Access Token: ' + accessToken);
    Logger.log('New Refresh Token: ' + newRefreshToken);
    return accessToken;
  }
}

function refreshAccessToken() {
  var refreshToken = 'YOUR_SAVED_REFRESH_TOKEN';  // Замените на сохраненный токен обновления
  var accessToken = getAccessTokenUsingRefreshToken(refreshToken);
  // Сохраните новый access token для дальнейшего использования
  // ...
}

function scheduleTokenRefresh() {
  ScriptApp.newTrigger('refreshAccessToken')
           .timeBased()
           .everyHours(1)
           .create();
}





//https://oauth.vk.com/blank.html#access_token=vk1.a.-9IFahCSfkfpn5d9uXL68frSeSnmB17iCiNhk3LFqZChTEibDjWhRLqEMT3idK9oJ64IVpnsY9_h8_ONjuwoozjj_0muTPMZrpcZHNN0HDYvIi8Gy9hVkKHoUiOQp2dYdzY_YJZMdbL5QJVOXz7xI-tpQigztUCjDvfOuZ8cLr4S8yT0K1an_CiZqLPaQHuggO0FpXSZIcGDCr4WKMmaqQ&expires_in=0&user_id=893036326







//https://www.google.com/?code=vk2.a.I50YYB2_MojTM8CNEGfnJDI18drgb8AyMKFs3CPsKULP__BQADjRYFyk6LDm6PFHQVKKcleAPFh6ogRZ60sG00rOAeS1bCNMUrIzvJYOO29fpZ4RcBKN3RSjcvSZPQAQ5Lk01DcAOwb1otAdVs9p4XT4bMpJxo74BH06-mKLvdvvfYQadbMrLmC-ggefJ0gSGA8i-GKG7qzPkygxu39IFA&expires_in=600&device_id=ydZbgim80SanSb5TyTQHiEXPSE-6oLhUC7z0nePZyJOJ4G3AsdvdY4rtITf7wnMbacz-HnCnnUXSTn0F3tCvPA&state=WK1C3L9ob5QAgS-9wxpm4lXMB2XfTlnNh7xpAYvbPP1oXlCI&ext_id=HMlHt2lLpgYQm89SDtJRWchpe_ZM2ACjqjayOvkg1OEKxIJcLYisbWDwhIGTPwX9Gq9WiF-C9VwEhixfgBV-_OoMaswZ5OR9k3Zgz3tJydFxW2nSLzJtHUyJe1_fJFwFvhdS9561kcP0AW5-CW2F56z1bRW1NHT_F7r_1Ht74-5N4Q&type=code_v2



function getAccessToken(authCode) {
  var authCode = 'vk2.a.I50YYB2_MojTM8CNEGfnJDI18drgb8AyMKFs3CPsKULP__BQADjRYFyk6LDm6PFHQVKKcleAPFh6ogRZ60sG00rOAeS1bCNMUrIzvJYOO29fpZ4RcBKN3RSjcvSZPQAQ5Lk01DcAOwb1otAdVs9p4XT4bMpJxo74BH06-mKLvdvvfYQadbMrLmC-ggefJ0gSGA8i-GKG7qzPkygxu39IFA'
  var clientId = '52771695';
  var clientSecret = 'sTpWyJlhG8VRpaFLpkau';
  var redirectUri = 'https://your_redirect_uri/';
  var tokenUrl = 'https://oauth.vk.com/access_token?client_id=' + clientId + '&client_secret=' + clientSecret + '&redirect_uri=' + redirectUri + '&code=' + authCode;
  
  var response = UrlFetchApp.fetch(tokenUrl);
  var content = response.getContentText();
  var json = JSON.parse(content);
  
  if (json.error) {
    Logger.log('Ошибка: ' + json.error_description);
    return null;
  } else {
    var accessToken = json.access_token;
    var refreshToken = json.refresh_token;  // Сохраните refresh token
    
    Logger.log('Access Token: ' + accessToken);
    Logger.log('Refresh Token: ' + refreshToken);
    return accessToken;
  }
}

function checkPermissions(accessToken) {
    var accessToken = 'vk1.a.b528z_rykXDUCtDxO58Y3_WW78xqavxweH2lLQVUbY4kCmzKpvofZRRMLIjaqicGJAaZvvd8tkkVTmhPqYMf0CjXgpm9gNxZim1Yq_TUGnX2b_Q3hNzB26MNefMZqyBFRa6vNlE9G8l5pddvFACjRCdxqqwpgqf2tSSsKF3FMF0Npf9AZWS-Y2rQuhDRYLhvARALZJ3Tl7ruxc10FLSdug';
  var apiUrl = 'https://api.vk.com/method/account.getAppPermissions?access_token=' + accessToken + '&v=5.131';
  
  var response = UrlFetchApp.fetch(apiUrl);
  var content = response.getContentText();
  var json = JSON.parse(content);
  
  if (json.error) {
    Logger.log('Ошибка: ' + json.error.error_msg);
  } else {
    var permissions = json.response;
    Logger.log('Permissions: ' + permissions);
  }
}







