'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getAdvaMngrCount = function(userName, serv, carr, depaPort, destPort, creator, user, advaType, booking,
                                           freight, qing, shipSpace, isPush, callback) {
  var param = [];
  var sql = 'SELECT COUNT(ta.adva) AS totalRows FROM wm_adva AS ta '+
    'LEFT JOIN wm_pushAdva AS tk ON ta.adva = tk.adva '+
    'AND DATEDIFF(NOW(),tk.startTime) >= 0 AND DATEDIFF(NOW(),tk.endTime) <= 0 AND tk.checked = 1 '+
    'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tj '+
    'ON (ta.comp = tj.comp AND tj.comp > 0) OR ta.creator = tj.`user` WHERE ta.enab = 1 ';
  param.push(userName, userName);
  if (advaType == 1) {
    sql += ' AND ta.advaType = 1 ';
  }
  else {
    sql += ' AND (ta.advaType IS NULL OR ta.advaType = 0) ';
  }
  if (serv && serv != '0') {
    sql += ' AND ta.serv = ? ';
    param.push(serv);
  }
  if (carr && carr != '0') {
    sql += ' AND ta.carr = ? ';
    param.push(carr);
  }
  if (depaPort && depaPort != '0') {
    sql += ' AND ta.depaPort = ? ';
    param.push(depaPort);
  }
  if (destPort && destPort != '0') {
    sql += ' AND ta.destPort = ? ';
    param.push(destPort);
  }
  if (creator && creator != '0') {
    sql += ' AND ta.creator = ? ';
    param.push(creator);
  }
  if (user && user != '0') {
    sql += ' AND ta.user = ? ';
    param.push(user);
  }
  if (booking == '1' || booking == true || booking == 'true') {
    sql += ' AND ta.booking = 1 ';
  }
  if (freight == '1' || freight == true || freight == 'true') {
    sql += ' AND ta.freight = 1 ';
  }
  if (qing == '1' || qing == true || qing == 'true') {
    sql += ' AND ta.qing = 1 ';
  }
  if (shipSpace == '1' || shipSpace == true || shipSpace == 'true') {
    sql += ' AND ta.shipSpace = 1 ';
  }
  if (isPush == '1' || isPush == true || isPush == 'true') {
    sql += ' AND tk.adva > 0 ';
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getAdvaMngrs = function(rowCount, pageIndex, userName, serv, carr, depaPort, destPort, creator, user, advaType, booking,
                                       freight, qing, shipSpace, isPush, callback) {
  var param = [];
  var sql = 'SELECT ta.adva, ta.serv, tb.servName, ta.carr, tc.carrName, ta.depaPort, td.portName AS depaPortName, '+
    'ta.destPort, te.portName AS destPortName, tf.`name` AS user, tg.`name` AS creator, ta.labe, '+
    'IF(th.adva > 0, 1, 0) isPlat, IF(ti.adva > 0, 1, 0) isVIP, IF(tk.adva > 0, 1, 0) isPush, ' +
    'ta.booking, ta.freight, ta.qing, ta.shipSpace FROM wm_adva AS ta '+
    'LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv LEFT JOIN wm_carr AS tc ON ta.carr = tc.carr '+
    'LEFT JOIN wm_port AS td ON ta.depaPort = td.`port` LEFT JOIN wm_port AS te ON ta.destPort = te.`port` '+
    'LEFT JOIN wm_user AS tf ON ta.`user` = tf.`user` LEFT JOIN wm_user AS tg ON ta.creator = tg.`user` '+
    'LEFT JOIN wm_platAdva AS th ON ta.adva = th.adva '+
    'AND DATEDIFF(NOW(),th.startTime) >= 0 AND DATEDIFF(NOW(),th.endTime) <= 0 AND th.checked = 1 '+
    'LEFT JOIN wm_pushAdva AS tk ON ta.adva = tk.adva '+
    'AND DATEDIFF(NOW(),tk.startTime) >= 0 AND DATEDIFF(NOW(),tk.endTime) <= 0 AND tk.checked = 1 '+
    'LEFT JOIN (SELECT ta.adva, tb.startTime FROM wm_VIPadva AS ta '+
    'INNER JOIN wm_VIP AS tb ON ta.memb = tb.memb '+
    'AND DATEDIFF(NOW(),tb.startTime) >= 0 AND DATEDIFF(NOW(),tb.endTime) <= 0 '+
    'AND tb.checked = 1 ) AS ti ON ta.adva = ti.adva '+
    'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tj '+
    'ON (ta.comp = tj.comp AND tj.comp > 0) OR ta.creator = tj.`user` WHERE ta.enab = 1 ';
  param.push(userName, userName);
  if (advaType == 1) {
    sql += ' AND ta.advaType = 1 ';
  }
  else {
    sql += ' AND (ta.advaType IS NULL OR ta.advaType = 0) ';
  }
  if (serv && serv != '0') {
    sql += ' AND ta.serv = ? ';
    param.push(serv);
  }
  if (carr && carr != '0') {
    sql += ' AND ta.carr = ? ';
    param.push(carr);
  }
  if (depaPort && depaPort != '0') {
    sql += ' AND ta.depaPort = ? ';
    param.push(depaPort);
  }
  if (destPort && destPort != '0') {
    sql += ' AND ta.destPort = ? ';
    param.push(destPort);
  }
  if (creator && creator != '0') {
    sql += ' AND ta.creator = ? ';
    param.push(creator);
  }
  if (user && user != '0') {
    sql += ' AND ta.user = ? ';
    param.push(user);
  }
  if (booking == '1' || booking == true || booking == 'true') {
    sql += ' AND ta.booking = 1 ';
  }
  if (freight == '1' || freight == true || freight == 'true') {
    sql += ' AND ta.freight = 1 ';
  }
  if (qing == '1' || qing == true || qing == 'true') {
    sql += ' AND ta.qing = 1 ';
  }
  if (shipSpace == '1' || shipSpace == true || shipSpace == 'true') {
    sql += ' AND ta.shipSpace = 1 ';
  }
  if (isPush == '1' || isPush == true || isPush == 'true') {
    sql += ' AND tk.adva > 0 ';
  }
  sql += 'ORDER BY ISNULL(th.adva), ISNULL(ti.adva), th.startTime, ti.startTime ';
  if (rowCount && rowCount != '0') {
    sql += 'LIMIT ?, ? ';
    if (!pageIndex || pageIndex == '0') {
      pageIndex = 1;
    }
    param.push((pageIndex - 1) * rowCount);
    param.push(parseInt(rowCount));
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//详情
module.exports.getAdvaMngr = function(userName, adva, callback) {
  mysql_query('SELECT ta.adva, ta.serv, tb.servName, ta.carr, tc.carrName, ta.depaPort, td.portName AS depaPortName, '+
    'ta.destPort, te.portName AS destPortName, tf.`name` AS user, tg.`name` AS creator, ta.labe, ta.user AS userId, '+
    'IF(th.adva > 0, 1, 0) isPlat, IF(ti.adva > 0, 1, 0) isVIP, IF(tk.adva > 0, 1, 0) isPush, '+
    'ta.creator AS creatorId, ta.booking, ta.freight, ta.qing, ta.shipSpace  FROM wm_adva AS ta '+
    'LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv '+
    'LEFT JOIN wm_carr AS tc ON ta.carr = tc.carr '+
    'LEFT JOIN wm_port AS td ON ta.depaPort = td.`port` '+
    'LEFT JOIN wm_port AS te ON ta.destPort = te.`port` '+
    'LEFT JOIN wm_user AS tf ON ta.`user` = tf.`user` '+
    'LEFT JOIN wm_user AS tg ON ta.creator = tg.`user` '+
    'LEFT JOIN wm_platAdva AS th ON ta.adva = th.adva '+
    'AND DATEDIFF(NOW(),th.startTime) >= 0 AND DATEDIFF(NOW(),th.endTime) <= 0 AND th.checked = 1 '+
    'LEFT JOIN wm_pushAdva AS tk ON ta.adva = tk.adva '+
    'AND DATEDIFF(NOW(),tk.startTime) >= 0 AND DATEDIFF(NOW(),tk.endTime) <= 0 AND tk.checked = 1 '+
    'LEFT JOIN (SELECT ta.adva, tb.startTime FROM wm_VIPadva AS ta '+
    'INNER JOIN wm_VIP AS tb ON ta.memb = tb.memb '+
    'AND DATEDIFF(NOW(),tb.startTime) >= 0 AND DATEDIFF(NOW(),tb.endTime) <= 0 '+
    'AND tb.checked = 1 ) AS ti ON ta.adva = ti.adva '+
    'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tj '+
    'ON (ta.comp = tj.comp AND tj.comp > 0) OR ta.creator = tj.`user` '+
    'WHERE ta.enab = 1 AND ta.adva = ? LIMIT 1;', [userName, userName, adva], callback);
};

//验证存在性
module.exports.existsAdvaMngr = function(userName, adva, callback) {
  mysql_query('SELECT CASE WHEN ISNULL(ti.adva) THEN 0 ELSE 1 END AS isVIP '+
    'FROM wm_adva AS ta '+
    'LEFT JOIN (SELECT ta.adva, tb.startTime FROM wm_VIPadva AS ta '+
    'INNER JOIN wm_VIP AS tb ON ta.memb = tb.memb '+
    'AND DATEDIFF(NOW(),tb.startTime) >= 0 AND DATEDIFF(NOW(),tb.endTime) <= 0 '+
    'AND tb.checked = 1 ) AS ti ON ta.adva = ti.adva '+
    'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tj '+
    'ON (ta.comp = tj.comp AND tj.comp > 0) OR ta.creator = tj.`user` '+
    'WHERE ta.enab = 1 AND ta.adva = ? LIMIT 1;',
    [userName, userName, adva], callback);
};

//获取会员ID
module.exports.getVIPid = function(userName, callback) {
  mysql_query('SELECT ta.memb, COUNT(tc.memb) AS usedCount, ta.advaCount FROM wm_VIP AS ta '+
    'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tb '+
    'ON (ta.comp = tb.comp AND tb.comp > 0)OR ta.`user` = tb.`user` '+
    'LEFT JOIN wm_VIPadva AS tc ON ta.memb = tc.memb WHERE '+
    'DATEDIFF(NOW(),ta.startTime) >= 0 AND DATEDIFF(NOW(),ta.endTime) <= 0 AND ta.checked = 1 GROUP BY tc.memb ;',
    [userName, userName], callback);
};

//新建
module.exports.newAdvaMngr = function(adva, memb, callback) {
  mysql_query('INSERT INTO wm_VIPadva (adva, memb) values (?, ?);',
    [adva, memb], callback);
};

//修改
module.exports.editAdvaMngr = function(userName, adva, labe, booking, freight, qing, shipSpace, callback) {
  mysql_query('UPDATE wm_adva SET labe = ?, booking = ?, freight = ?, qing = ?, shipSpace = ? WHERE adva = ? '+
    'AND (creator = (SELECT `user` FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) '+
    'OR (comp = (SELECT comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) AND comp > 0 LIMIT 1)));',
    [labe, booking, freight, qing, shipSpace, adva, userName, userName, userName, userName], callback);
};
