'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getAdvaCount = function(lgUser, lgComp, serv, carr, depaPort, destPort, creator, user,
                                       enab, advaType, booking, freight, qing, shipSpace, callback) {
  var param = [];
  var sql = 'SELECT COUNT(ta.adva) AS totalRows FROM wm_adva AS ta WHERE (ta.`user` = ? OR (ta.comp = ? AND ta.comp > 0)) ';
  param.push(lgUser, lgComp);
  if (advaType == '1') {
    sql += ' AND ta.advaType = 1 ';
  }
  else if (advaType == '0'){
    sql += ' AND ta.advaType = 0 ';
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
  if (enab == '1') {
    sql += ' AND ta.enab = 1 ';
  }
  else if (enab == '0') {
    sql += ' AND ta.enab = 0 ';
  }
  if (booking == '1') {
    sql += ' AND ta.booking = 1 ';
  }
  if (freight == '1') {
    sql += ' AND ta.freight = 1 ';
  }
  if (qing == '1') {
    sql += ' AND ta.qing = 1 ';
  }
  if (shipSpace == '1') {
    sql += ' AND ta.shipSpace = 1 ';
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getAdvas = function(rowCount, pageIndex, lgUser, lgComp, serv, carr, depaPort, destPort, creator, user,
                                   enab, advaType, booking, freight, qing, shipSpace, callback) {
  var param = [];
  var sql = 'SELECT ta.adva, tb.servName, tc.carrName, td.portName depaPortName, te.portName destPortName, ta.enab, ' +
    'ta.`user`, tf.`name` userName, ta.creator, tg.`name` creatName, ta.booking, ta.freight, ta.qing, ta.shipSpace, ' +
    'IF(DATEDIFF(NOW(),ta.platTime) <= 0,1,0) isPlat, IF(DATEDIFF(NOW(),ta.vipTime) <= 0,1,0) isVip, ' +
    'IF(DATEDIFF(NOW(),ta.pushTime) <= 0,1,0) isPush ' +
    'FROM wm_adva AS ta ' +
    'LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv ' +
    'LEFT JOIN wm_carr AS tc ON ta.carr = tc.carr ' +
    'LEFT JOIN wm_port AS td ON ta.depaPort = td.`port` ' +
    'LEFT JOIN wm_port AS te ON ta.destPort = te.`port` ' +
    'LEFT JOIN wm_user AS tf ON ta.`user` = tf.`user` ' +
    'LEFT JOIN wm_user AS tg ON ta.creator = tg.`user` ' +
    'WHERE (ta.`user` = ? OR (ta.comp = ? AND ta.comp > 0)) ';
  param.push(lgUser, lgComp);
  if (advaType == '1') {
    sql += ' AND ta.advaType = 1 ';
  }
  else if (advaType == '0'){
    sql += ' AND ta.advaType = 0 ';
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
  if (enab == '1') {
    sql += ' AND ta.enab = 1 ';
  }
  else if (enab == '0') {
    sql += ' AND ta.enab = 0 ';
  }
  if (booking == '1') {
    sql += ' AND ta.booking = 1 ';
  }
  if (freight == '1') {
    sql += ' AND ta.freight = 1 ';
  }
  if (qing == '1') {
    sql += ' AND ta.qing = 1 ';
  }
  if (shipSpace == '1') {
    sql += ' AND ta.shipSpace = 1 ';
  }
  sql += 'ORDER BY ta.platTime DESC, ta.vipTime DESC, ta.pushTime DESC, ta.adva DESC ';
  if (rowCount && rowCount != 0) {
    sql += 'LIMIT ?, ? ';
    if (!pageIndex) {
      pageIndex = 1;
    }
    param.push((pageIndex - 1) * rowCount);
    param.push(parseInt(rowCount));
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//获取已用vip优势数
module.exports.getVipAdva = function(user, comp, callback) {
  mysql_query('SELECT IFNULL(SUM(IF(DATEDIFF(NOW(),vipTime) <= 0,1,0)),0) vipCount, ' +
    'IFNULL(SUM(IF(DATEDIFF(NOW(),platTime) <= 0,1,0)),0) platCount, ' +
    'IFNULL(SUM(IF(DATEDIFF(NOW(),pushTime) <= 0,1,0)),0) pushCount FROM wm_adva ' +
    'WHERE creator = ? OR (comp = ? AND comp > 0);',
    [user, comp], callback);
};

//详情
module.exports.getAdva = function(adva, callback) {
  mysql_query('SELECT ta.adva, tb.servName, tc.carrName, td.portName depaPortName, te.portName destPortName, ta.enab, ' +
    'ta.`user`, tf.`name` userName, ta.creator, tg.`name` creatName, ta.booking, ta.freight, ta.qing, ta.shipSpace, ' +
    'ta.labe, ta.inLabe, IF(DATEDIFF(NOW(),ta.platTime) <= 0,1,0) isPlat, ta.platTime, '+
    'IF(DATEDIFF(NOW(),ta.vipTime) <= 0,1,0) isVip, ta.vipTime, ' +
    'IF(DATEDIFF(NOW(),ta.pushTime) <= 0,1,0) isPush, ta.pushTime ' +
    'FROM wm_adva AS ta ' +
    'LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv ' +
    'LEFT JOIN wm_carr AS tc ON ta.carr = tc.carr ' +
    'LEFT JOIN wm_port AS td ON ta.depaPort = td.`port` ' +
    'LEFT JOIN wm_port AS te ON ta.destPort = te.`port` ' +
    'LEFT JOIN wm_user AS tf ON ta.`user` = tf.`user` ' +
    'LEFT JOIN wm_user AS tg ON ta.creator = tg.`user` ' +
    'WHERE ta.adva = ? LIMIT 1;',
    [adva], callback);
};

//验证存在性
module.exports.existsAdva = function(serv, carr, depaPort, destPort, user, callback) {
  mysql_query('SELECT 1 FROM wm_adva WHERE serv = ? AND carr = ? AND depaPort = ? AND destPort = ? AND `user` = ? '+
    'AND advaType = 0;',
    [serv, carr, depaPort, destPort, user], callback);
};

//验证存在性 特种
module.exports.existsAdvaSpec = function(serv, depaPort, user, callback) {
  mysql_query('SELECT 1 FROM wm_adva WHERE serv = ? AND depaPort = ? AND `user` = ? AND advaType = 1;',
    [serv, depaPort, user], callback);
};

//新建
module.exports.newAdva = function(lgUser, lgComp, serv, carr, depaPort, destPort, user, labe, inLabe, booking, freight,
                                  qing, shipSpace, callback) {
  mysql_query('INSERT INTO wm_adva (creator, comp, serv, carr, depaPort, destPort, enab, `user`, advaType, labe, inLabe, booking, ' +
    'freight, qing, shipSpace) VALUES(?, ?, ?, ?, ?, ?, 1, ?, 0, ?, ?, ?, ?, ?, ?);',
    [lgUser, lgComp, serv, carr, depaPort, destPort, user, labe, inLabe, booking, freight, qing, shipSpace], callback);
};

//新建 特种
module.exports.newAdvaSpec = function(lgUser, lgComp, serv, depaPort, user, labe, inLabe, callback) {
  mysql_query('INSERT INTO wm_adva (creator, comp, serv,  depaPort, enab, `user`, advaType, labe, inLabe) '+
    'VALUES(?, ?, ?, ?, 1, ?, 1, ?, ?);',
    [lgUser, lgComp, serv, depaPort, user, labe, inLabe], callback);
};

//验证vip
module.exports.chkUserVipAdva = function(user, callback) {
  mysql_query('SELECT IF(tb.memb > 0, 1, 0) isVip, tb.advaCount ' +
    'FROM wm_user ta LEFT JOIN wm_VIP tb ON (ta.`user` = tb.`user` OR (ta.comp = tb.comp AND ta.comp > 0)) ' +
    'AND DATEDIFF(NOW(),tb.endTime) <= 0 WHERE ta.`user` = ?;',
    [user], callback);
};

//创建vip优势
module.exports.newVipAdva = function(adva, user, comp, callback) {
  mysql_query('UPDATE wm_adva ta ' +
    'INNER JOIN wm_user tb ON ta.creator = tb.`user`' +
    'INNER JOIN wm_VIP tc ON tc.comp = tb.comp ' +
    'AND tc.memb IN (select max(memb) memb  from wm_VIP where DATEDIFF(NOW(),startTime) >=0 and DATEDIFF(NOW(),endTime) <=0 GROUP BY comp ) ' +
    'SET ta.vipTime = tc.endTime WHERE ta.enab = 1 AND ta.adva = ? AND (ta.creator = ? OR ta.creator in (SELECT user from  wm_user where comp = ? ));',
    [adva, user, comp], callback);
};

//修改
module.exports.editAdva = function(lgUser, lgComp, adva, enab, labe, inLabe, booking, freight, qing, shipSpace, callback) {
  enab = enab == '1' ? 1 : 0;
  mysql_query('UPDATE wm_adva SET enab = ?, labe = ?, inLabe = ?, booking = ?, freight = ?, qing = ?, shipSpace = ? ' +
    'WHERE adva = ? AND (creator = ? OR ta.creator in (SELECT user from  wm_user where comp = ? ));',
    [enab, labe, inLabe, booking, freight, qing, shipSpace, adva, lgUser, lgComp], callback);
};

//批量修改
module.exports.editAdvas = function(lgUser, lgComp, advas, labe, inLabe, booking, freight, qing, shipSpace, callback) {
  mysql_query('UPDATE wm_adva SET labe = ?, inLabe = ?, booking = ?, freight = ?, qing = ?, shipSpace = ? ' +
    'WHERE adva IN (?) AND (creator = ? OR (comp = ? AND comp > 0));',
    [labe, inLabe, booking, freight, qing, shipSpace, JSON.parse(advas), lgUser, lgComp], callback);
};

//批量修改状态
module.exports.editAdvaStats = function(lgUser, lgComp, advas, enab, callback) {
  enab = enab == '1' ? 1 : 0;
  mysql_query('UPDATE wm_adva SET enab = ? WHERE adva IN (?) AND (creator = ? OR (comp = ? AND comp > 0));',
    [enab, JSON.parse(advas), lgUser, lgComp], callback);
};

