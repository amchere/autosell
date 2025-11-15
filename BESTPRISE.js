function BESTPrice60(data) {
  var IDSKUArray = Array.isArray(IDSKU) ? IDSKU : Object.values(IDSKU);
  var days; // Добавляем переменную для хранения количества дней
  var headerName; // Добавляем переменную для хранения имени заголовка
  for (var i = 0; i < sheetHeaders.length; i++) {
    var header = sheetHeaders[i];
    if (header.startsWith("BESTprice")) { 
      days = parseInt(header.slice(9)); // Получаем количество дней из заголовка
      headerName = header; // Сохраняем имя заголовка
    }
  }
  
  var dates = Object.keys(data).sort().slice(-days); // Изменяем эту строку, чтобы учитывать только последние 'days' дней
  
  var sebesN = dataObjects['sebes'].map(Number);
  var percent_fboBH = dataObjects['result.items.commissions.sales_percent_fbo'].map(Number);
  var acquiringBI = dataObjects['result.items.acquiring'].map(Number);
  var ROIplanBX = dataObjects['ROI.plan'].map(Number);
  var deliveryPLAN = dataObjects['deliveryPLAN'].map(Number);
  var drrT = dataObjects['moneySpent'].map(Number);
  var NALOG = sheetAUTOsellSetup.getRange("L4").getValue(); 
  var OBNAL = sheetAUTOsellSetup.getRange("M4").getValue();
  var FF = dataObjects['FF'].map(Number);

var XRAN=dataObjects['StorageUNIT'].map(Number);
  var result = {};
  
  for (var date of dates) { // Изменяем эту строку, чтобы проходить только по выбранным датам
    for (var sku in data[date]) {
      if (!IDSKUArray.includes(Number(sku)) || data[date][sku].revenue === 0 || data[date][sku].ordered_units === 0) {
        continue;
      }
      var j = IDSKUArray.indexOf(Number(sku));
      var price = data[date][sku].revenue / data[date][sku].ordered_units;
      /////КРИВОВАТО НО СОЙДЕТ -FF[j] НАДО ЗА ПЕРИОД 90 ДНЕЙ КОНЕЧНО СЧИТАТЬ
      var profit = (price - price*(percent_fboBH[j]/100)-FF[j] - deliveryPLAN[j]-XRAN[j] - acquiringBI[j] - drrT[j] - price*NALOG/100) * (1-OBNAL/100)  - sebesN[j];
      
      /// БЫЛО  var profit = (price - price*(percent_fboBH[j]/100) - deliveryPLAN[j]-XRAN[j] - acquiringBI[j] - drrT[j] - price*NALOG/100) * (1-OBNAL/100) * (1-FF/100) - sebesN[j];

      if (!result[sku]) {
        result[sku] = {
          minPrice: price,
          maxPrice: price,
          minProfit: profit,
          maxProfit: profit,
          ranges: new Array(10).fill(0).map(() => ({ sum: 0, count: 0 })),
          bestRange: null
        };
      }
      if (profit < result[sku].minProfit) {
        result[sku].minProfit = profit;
        result[sku].minPrice = price;
      }
      if (profit > result[sku].maxProfit) {
        result[sku].maxProfit = profit;
        result[sku].maxPrice = price;
      }
    }
  }
  
  var columnIndex = sheetHeaders.indexOf(headerName) + 1; // Изменяем эту строку, чтобы использовать динамическое имя заголовка
  
  for (var sku in result) {
    var rangeSize = (result[sku].maxPrice - result[sku].minPrice) / 10;
    for (var date of dates) { // Изменяем эту строку, чтобы проходить только по выбранным датам
      if (data[date][sku] && data[date][sku].revenue !== 0 && data[date][sku].ordered_units !== 0) {
        var j = IDSKUArray.indexOf(Number(sku));
        var price = data[date][sku].revenue / data[date][sku].ordered_units;
      var profit = (price - price*(percent_fboBH[j]/100)-FF[j] - deliveryPLAN[j]-XRAN[j] - acquiringBI[j] - drrT[j] - price*NALOG/100) * (1-OBNAL/100)  - sebesN[j];
        var rangeIndex = Math.min(Math.floor((price - result[sku].minPrice) / rangeSize), result[sku].ranges.length - 1);
        // Если rangeIndex равен NaN, установить его равным 0
        if (isNaN(rangeIndex)) {
          rangeIndex = 0;
        }

 // Убедитесь, что для каждого SKU инициализирован массив ranges
      if (!result[sku].ranges[rangeIndex]) {
        result[sku].ranges[rangeIndex] = { sum: 0, count: 0, units: 0 };
      }



        Logger.log("result[sku]" + sku);
        result[sku].ranges[rangeIndex].sum += profit;
        result[sku].ranges[rangeIndex].count++;
         result[sku].ranges[rangeIndex].units = (result[sku].ranges[rangeIndex].units || 0) + data[date][sku].ordered_units;
      }
    }
    var bestRangeSum = 0;
    for (var i = 0; i < result[sku].ranges.length; i++) {
      if (result[sku].ranges[i].sum > bestRangeSum) {
        bestRangeSum = result[sku].ranges[i].sum;
        result[sku].bestRange = i;
      }
    }
    var row = IDSKU.indexOf(Number(sku)) + 1 + onerow;
    var rangeStart = result[sku].bestRange !== null ? result[sku].minPrice + rangeSize * result[sku].bestRange : 0;
    sheetOZON.getRange(row, columnIndex).setValue(rangeStart);

    var logData = [
      sku + ' - мин: ' + result[sku].minPrice + ', мах: ' + result[sku].maxPrice,
      'BEST диап: ' + result[sku].bestRange,
      'Период: ' + dates[0] + ' - ' + dates[dates.length - 1] // Добавляем начальную и конечную даты периода
    ];
    for (var i = 0; i < result[sku].ranges.length; i++) {
      var rangeStart = result[sku].minPrice + rangeSize * i;
      var rangeEnd = rangeStart + rangeSize;
      logData.push('Диап ' + i + ' (' + Math.round(rangeStart) + ' - ' + Math.round(rangeEnd) + '): profit: ' + Math.round(result[sku].ranges[i].sum) + ',дней: ' + result[sku].ranges[i].count + ',единиц: ' + (result[sku].ranges[i].units || 0));
    }
    sheetOZON.getRange(row, columnIndex).setNote(logData.join('\n'));
  }
}













/////старое
function findBestPriceRange(data) {
  var sebesN = dataObjects['sebes'].map(Number);
  var percent_fboBH = dataObjects['result.items.commissions.sales_percent_fbo'].map(Number);
  var acquiringBI = dataObjects['result.items.acquiring'].map(Number);
  var ROIplanBX = dataObjects['ROI.plan'].map(Number);
  var deliveryPLAN = dataObjects['deliveryPLAN'].map(Number);
  var drrT = dataObjects['moneySpent'].map(Number);
  var NALOG = sheetAUTOsellSetup.getRange("L4").getValue(); 
  var OBNAL = sheetAUTOsellSetup.getRange("M4").getValue();
  var FF = sheetAUTOsellSetup.getRange("N4").getValue();

  var bestPriceRangeBySKU = {};
  var columnIndex = sheetHeaders.indexOf('BESTprice') + 1;

  console.log("Starting min/max price calculation...");

  // Initialize an empty array for each SKU
  var pricesBySKU = {};
  for (var sku of IDSKU) {
    pricesBySKU[sku] = [];
  }

  // Collect all prices for each SKU
  for (var date in data) {
    for (var sku in data[date]) {
      // If SKU is not in IDSKU, skip it
      if (!IDSKU.includes(Number(sku))) continue;

      var skuData = data[date][sku];
      console.log("data[" + date + "][" + sku + "] = " + JSON.stringify(skuData));

      // Only consider days with sales
      if (skuData.ordered_units > 0) {
        var price = skuData.revenue / skuData.ordered_units;
        pricesBySKU[sku].push(price);
      }
    }
  }

  // Calculate min and max price for each SKU
  for (var sku in pricesBySKU) {
    var prices = pricesBySKU[sku];
    var minPrice, maxPrice;

    // If there are no prices for the SKU, set minPrice to 0 and maxPrice to 1
    if (prices.length === 0) {
      minPrice = 0;
      maxPrice = 1;
    } else {
      minPrice = Math.min(...prices);
      maxPrice = Math.max(...prices);
    }

    bestPriceRangeBySKU[sku] = { minPrice: minPrice, maxPrice: maxPrice };
  }

  console.log("Теперь для каждого SKU вычисляем лучший диапазон цен " + JSON.stringify(bestPriceRangeBySKU[sku]));

  // Теперь для каждого SKU вычисляем лучший диапазон цен
  for (var sku in bestPriceRangeBySKU) {
    var minPrice = bestPriceRangeBySKU[sku].minPrice;
    var maxPrice = bestPriceRangeBySKU[sku].maxPrice;
    var bestProfit = 0;
    var bestRange = null;
    console.log(" SKU " + sku ,minPrice ,maxPrice );
    for (var price = minPrice; price <= maxPrice; price += (maxPrice - minPrice) / 10) {
      var profit = 0;
      var skuData = data[sku];

      if (skuData) { // Проверяем, существует ли skuData
        for (var i = 0; i < skuData.length; i++) {
          var item = skuData[i];
          if (item.revenue / item.ordered_units >= price && item.revenue / item.ordered_units < price + (maxPrice - minPrice) / 10) {
            var j = percent_fboBH.indexOf(sku);
            profit += (price - price*(percent_fboBH[j]/100) - deliveryPLAN[j] - acquiringBI[j] - drrT[j] - price*NALOG/100) * (1-OBNAL/100) * (1-FF/100) - sebesN[j];
          }
        }

        if (profit > bestProfit) {
          bestProfit = profit;
          bestRange = { start: price, end: price + (maxPrice - minPrice) / 10 };
        }
      }

      bestPriceRangeBySKU[sku].bestRange = bestRange;
    }

    // If there is no best range for the SKU, set it to the range from minPrice to maxPrice
    if (!bestPriceRangeBySKU[sku].bestRange) {
      bestPriceRangeBySKU[sku].bestRange = { start: minPrice, end: maxPrice };
    }
  }

  console.log("Starting writing results to Google Sheet...");

  for (var sku in bestPriceRangeBySKU) {
    if (bestPriceRangeBySKU[sku] && bestPriceRangeBySKU[sku].bestRange) { 
      var range = bestPriceRangeBySKU[sku].bestRange;
      var averagePrice = (range.start + range.end) / 2;
      var minPrice = bestPriceRangeBySKU[sku].minPrice;
      var maxPrice = bestPriceRangeBySKU[sku].maxPrice; 

      var row = IDSKU.indexOf(Number(sku)) + 1 + onerow; 
      var cell = sheetOZON.getRange(row, columnIndex); 
      cell.setValue(averagePrice); 
      cell.setNote("Best range: " + range.start + " - " + range.end + 
                   ", Min price: " + minPrice + 
                   ", Max price: " + maxPrice +
                   ", SKU: " + sku);
    }
  }

  console.log("Finished writing results to Google Sheet.");
}
