
  // ID вашего текстового файла на Google Диске
  //var fileId = '10e-QM-afKMn2YxKnNiZhd1iEl347BFDK';///////////ВАШ_ИД_ФАЙЛА_ЗДЕСЬ https://drive.google.com/file/d/10e-QM-afKMn2YxKnNiZhd1iEl347BFDK/view?usp=sharing
 function findDuplicateFunctions() {
  // ID вашего текстового файла на Google Диске
  var fileId = '10e-QM-afKMn2YxKnNiZhd1iEl347BFDK';


  // Получаем содержимое файла как строку
  var file = DriveApp.getFileById(fileId);
  var content = file.getBlob().getDataAsString();

  // Регулярное выражение для поиска объявлений функций
  var functionRegex = /function\s+([a-zA-Z0-9_]+)\s*\([^)]*\)\s*\{[\s\S]*?\}/g;
  var functionOccurrences = {};
  var functionList = [];
  var match;

  // Ищем все функции в файле
  while ((match = functionRegex.exec(content)) !== null) {
    var fullFunction = match[0];        // Полный текст функции
    var name = match[1];                // Имя функции

    // Добавляем имя функции в общий список
    if (!functionList.includes(name)) {
      functionList.push(name);
    }

    // Создаём запись для функции, если её ещё нет
    if (!functionOccurrences[name]) {
      functionOccurrences[name] = [];
    }
    // Добавляем полное объявление функции в массив
    functionOccurrences[name].push(fullFunction.trim());
  }

  // Проходим по всем функциям с дубликатами
  for (var funcName in functionOccurrences) {
    if (functionOccurrences[funcName].length > 1) {
      var versions = functionOccurrences[funcName];
      var isIdentical = versions.every(function(ver, _, arr) {
        return ver === arr[0];
      });

      Logger.log('Функция "%s" встречается %d раз(а):', funcName, versions.length);
      Logger.log('Код функций %s', isIdentical ? 'идентичен' : 'отличается');

      // Сравнение длин функций и вывод длины каждой версии
      var lengths = versions.map(function(func) {
        return func.length;
      });

      // Вывод длины каждой версии
      versions.forEach(function(funcCode, index) {
        Logger.log('--- Версия %d --- (длина: %d символов)', index + 1, lengths[index]);
        Logger.log('%s\n', funcCode);
      });

      // Определение наиболее длинной версии
      var maxLen = Math.max.apply(null, lengths);
      var longestVersions = [];
      lengths.forEach(function(len, index) {
        if (len === maxLen) {
          longestVersions.push(index + 1);
        }
      });

      Logger.log('Наиболее длинная версия(ии): %s (длина: %d символов)', longestVersions.join(', '), maxLen);

      // Оценка "правильности" функций
      var correctnessScores = versions.map(function(func, index) {
        var score = 0;
        // Примерные критерии
        if (func.includes('if') || func.includes('switch')) score += 1;
        if (func.includes('try') && func.includes('catch')) score += 1;
        if (func.includes('return')) score += 1;
        if (func.length > 100) score += 1;

        // Вывод оценки для каждой версии
        Logger.log('Оценка версии %d: %d', index + 1, score);

        return score;
      });

      var maxScore = Math.max.apply(null, correctnessScores);
      var mostCorrectVersions = [];
      correctnessScores.forEach(function(score, index) {
        if (score === maxScore) {
          mostCorrectVersions.push(index + 1);
        }
      });

      Logger.log('Наиболее вероятно правильная версия(ии): %s (оценка: %d)', mostCorrectVersions.join(', '), maxScore);

      // Определяем функции, которые вызывают текущую функцию
      var callers = findCallers(funcName, content, functionList);
      if (callers.length > 0) {
        Logger.log('Функцию "%s" вызывают следующие функции: %s', funcName, callers.join(', '));
      } else {
        Logger.log('Функция "%s" не вызывается другими функциями.', funcName);
      }

      if (!isIdentical) {
        // Выделяем отличия между кодами функций
        for (var i = 0; i < versions.length - 1; i++) {
          for (var j = i + 1; j < versions.length; j++) {
            Logger.log('Сравнение версии %d и версии %d:', i + 1, j + 1);
            var diff = getDiff(versions[i], versions[j]);
            Logger.log(diff);
          }
        }
      }
    }
  }
}

// Функция для получения отличий между двумя строками
function getDiff(str1, str2) {
  var arr1 = str1.split('\n');
  var arr2 = str2.split('\n');
  var maxLength = Math.max(arr1.length, arr2.length);
  var diffText = '';

  for (var i = 0; i < maxLength; i++) {
    var line1 = arr1[i] || '';
    var line2 = arr2[i] || '';
    if (line1 !== line2) {
      diffText += 'Строка ' + (i + 1) + ' отличается:\n';
      diffText += '- ' + line1 + '\n';
      diffText += '+ ' + line2 + '\n';
    }
  }

  return diffText;
}

// Функция для поиска вызовов функции в коде
function findCallers(funcName, content, functionList) {
  var callers = [];
  var lines = content.split('\n');

  // Регулярное выражение для поиска вызовов функции
  var callRegex = new RegExp('\\b' + funcName + '\\s*\\(', 'g');

  for (var i = 0; i < lines.length; i++) {
    var line = lines[i];
    if (callRegex.test(line)) {
      // Определяем, в какой функции находится вызов
      var currentFunction = getCurrentFunction(i, lines, functionList);
      if (currentFunction && currentFunction !== funcName && !callers.includes(currentFunction)) {
        callers.push(currentFunction);
      }
    }
  }

  return callers;
}

// Функция для определения текущей функции по номеру строки
function getCurrentFunction(lineIndex, lines, functionList) {
  for (var i = lineIndex; i >= 0; i--) {
    var line = lines[i];
    for (var j = 0; j < functionList.length; j++) {
      var funcName = functionList[j];
      var funcRegex = new RegExp('function\\s+' + funcName + '\\s*\\(');
      if (funcRegex.test(line)) {
        return funcName;
      }
    }
  }
  return null;
}
