function getVKAlbums() {
  var accessToken = 'vk1.a._dcgS9tO8yqCwDaOCnOhSTDzIXF8BxA-kDub8_9rwRZVUJKc3ptxOL5KleCE7IPZ7cN9be8130EmIPPE23hhsYx3MBTKIo2yGPx3TtsnLoWT5-Hrso_XWfGwSh9zFEIDtS88bmbRBlsS_OTBaO4qc3K1A7I-mfks-khcDKNr0im3_okCVnk1Vz_z8fby7Ar_IR0rJQzOeqGyeNI3IHSWnA'; // Ваш токен доступа
  const apiVersion = '5.199'; // Версия API VK
  const ownerId = -228454221; // ID пользователя или сообщества (если сообщество, то отрицательное значение)

  try {
    // Вызов метода photos.getAlbums для получения списка альбомов
    const response = UrlFetchApp.fetch(`https://api.vk.com/method/photos.getAlbums?owner_id=${ownerId}&access_token=${accessToken}&v=${apiVersion}`);
    const data = JSON.parse(response.getContentText());

    if (data.error) {
      throw new Error(`Ошибка VK API: ${data.error.error_msg}`);
    }

    // Логируем список альбомов
    Logger.log('Albums: ' + JSON.stringify(data.response.items));
  } catch (error) {
    Logger.log(`Произошла ошибка: ${error.message}`);
  }
}
function uploadPhotoToAlbum() {
  var accessToken = 'vk1.a._dcgS9tO8yqCwDaOCnOhSTDzIXF8BxA-kDub8_9rwRZVUJKc3ptxOL5KleCE7IPZ7cN9be8130EmIPPE23hhsYx3MBTKIo2yGPx3TtsnLoWT5-Hrso_XWfGwSh9zFEIDtS88bmbRBlsS_OTBaO4qc3K1A7I-mfks-khcDKNr0im3_okCVnk1Vz_z8fby7Ar_IR0rJQzOeqGyeNI3IHSWnA';
  const apiVersion = '5.199'; // Версия API VK
  const ownerId = -228454221; // ID вашего сообщества (отрицательное значение)
  const albumId = 305283349; // ID альбома, в который нужно загрузить фото
  const filePath = 'IMG_20191021_130936.jpg'; // Название файла изображения (должен быть в Google Drive)

  try {
    // Преобразуем albumId и ownerId в строки без экспоненциального формата
    const albumIdStr = albumId.toString();
    const ownerIdStr = ownerId;
    Logger.log('albumId: ' + albumIdStr); // Логируем значение albumId
    Logger.log('type of albumId: ' + typeof albumIdStr); // Логируем тип albumId
    Logger.log('ownerId: ' + ownerIdStr); // Логируем значение ownerId
    Logger.log('type of ownerId: ' + typeof ownerIdStr); // Логируем тип ownerId

    // Шаг 1: Получение URL для загрузки фото
    const uploadServerResponse = UrlFetchApp.fetch(`https://api.vk.com/method/photos.getUploadServer?album_id=${albumIdStr}&access_token=${accessToken}&v=${apiVersion}`);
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
        file1: imageBlob
      }
    });

    const uploadData = JSON.parse(uploadResponse.getContentText());

    // Логируем данные загруженного изображения
    Logger.log('uploadData: ' + JSON.stringify(uploadData));

    // Шаг 3: Сохранение загруженного изображения
    const savePhotoResponse = UrlFetchApp.fetch('https://api.vk.com/method/photos.save', {
      method: 'post',
      payload: {
        album_id: albumIdStr, // Убедимся, что album_id передается как строка
        group_id: ownerIdStr, // Убедимся, что group_id передается как строка
        server: uploadData.server,
        photos_list: uploadData.photos_list,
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

    Logger.log('Фото успешно загружено в альбом.');
  } catch (error) {
    Logger.log(`Произошла ошибка: ${error.message}`);
  }
}





