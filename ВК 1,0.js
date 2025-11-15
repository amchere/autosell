// Функция для получения URL сервера загрузки
function getUploadServerNew(groupId, albumId, accessToken) {
  var apiUrl = `https://api.vk.com/method/photos.getUploadServer?group_id=${groupId}&album_id=${albumId}&access_token=${accessToken}&v=5.131`;

  try {
    var response = UrlFetchApp.fetch(apiUrl);
    var data = JSON.parse(response.getContentText());

    if (data.error) {
      throw new Error(`Ошибка VK API: ${data.error.error_msg}`);
    }

    var uploadUrl = data.response.upload_url;
    return uploadUrl;

  } catch (error) {
    Logger.log(`Произошла ошибка при получении сервера загрузки: ${error.message}`);
  }
}

// Функция для загрузки фотографии на сервер
function uploadPhotoNew(uploadUrl, photoBlob) {
  var options = {
    method: "post",
    payload: {
      file1: photoBlob
    }
  };

  try {
    var response = UrlFetchApp.fetch(uploadUrl, options);
    var data = JSON.parse(response.getContentText());

    if (data.error) {
      throw new Error(`Ошибка загрузки фото: ${data.error.error_msg}`);
    }

    return data;

  } catch (error) {
    Logger.log(`Произошла ошибка при загрузке фото: ${error.message}`);
  }
}

// Функция для сохранения фотографии на сервере ВКонтакте
function savePhotoNew(server, photosList, hash, groupId, albumId, accessToken) {
  var apiUrl = `https://api.vk.com/method/photos.save?group_id=${groupId}&album_id=${albumId}&server=${server}&photos_list=${photosList}&hash=${hash}&access_token=${accessToken}&v=5.131`;

  try {
    var response = UrlFetchApp.fetch(apiUrl);
    var data = JSON.parse(response.getContentText());

    if (data.error) {
      throw new Error(`Ошибка VK API: ${data.error.error_msg}`);
    }

    Logger.log('Фотография успешно загружена и сохранена.');
    return data;

  } catch (error) {
    Logger.log(`Произошла ошибка при сохранении фото: ${error.message}`);
  }
}

// Главная функция для загрузки фото в альбом группы
function uploadPhotoToGroupAlbumNew() {
  var accessToken = 'YOUR_ACCESS_TOKEN'; // Вставьте ваш токен доступа
  var groupId = 'YOUR_GROUP_ID'; // Вставьте ID вашей группы
  var albumId = 'YOUR_ALBUM_ID'; // Вставьте ID альбома группы
  var photoBlob = UrlFetchApp.fetch('YOUR_PHOTO_URL').getBlob(); // Замените YOUR_PHOTO_URL на URL фотографии

  // Получаем URL сервера загрузки
  var uploadUrl = getUploadServerNew(groupId, albumId, accessToken);

  // Загружаем фото на сервер
  var uploadResponse = uploadPhotoNew(uploadUrl, photoBlob);
  var server = uploadResponse.server;
  var photosList = uploadResponse.photos_list;
  var hash = uploadResponse.hash;

  // Сохраняем фото на сервере ВКонтакте
  var saveResponse = savePhotoNew(server, photosList, hash, groupId, albumId, accessToken);

  var ui = SpreadsheetApp.getUi();
  ui.alert('Фотография успешно загружена в альбом группы.');
}
