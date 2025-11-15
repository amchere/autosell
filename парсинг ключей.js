function logUniqueKeys(data, path = []) {
  var uniqueKeys = [];
  processObject(data);

  function processObject(obj, path = []) {
    for (var key in obj) {
      var newPath = path.concat(key);
      var newKey = newPath.join('.');
      if (!uniqueKeys.includes(newKey)) {
        uniqueKeys.push(newKey);
      }
      if (Array.isArray(obj[key])) {
        obj[key].forEach(item => {
          if (typeof item === 'object') {
            processObject(item, newPath);
          }
        });
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        processObject(obj[key], newPath);
      }
    }
  }

  // Вывод уникальных ключей в лог
  console.log("Уникальные ключи:");
  uniqueKeys.forEach(function(key) {
    console.log(key);
  });
}
