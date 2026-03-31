'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getContMngrCount = function(userName, serv, servOpti, port, creator, user, isPush, callback) {
  var param = [];
  var sql = 'SELECT COUNT(ta.cont) AS totalRows FROM wm_cont AS ta '+
    'LEFT JOIN wm_pushCont AS tk ON ta.cont = tk.cont '+
    'AND DATEDIFF(NOW(),tk.startTime) >= 0 AND DATEDIFF(NOW(),tk.endTime) <= 0 AND tk.checked = 1 '+
    'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tj '+
    'ON (ta.comp = tj.comp AND tj.comp > 0) OR ta.creator = tj.`user` WHERE ta.enab = 1 ';
  param.push(userName, userName);
  if (serv && serv != '0') {
    sql += ' AND ta.serv = ? ';
    param.push(serv);
  }
  if (servOpti && servOpti != '0') {
    sql += ' AND ta.servOpti = ? ';
    param.push(servOpti);
  }
  if (port && port != '0') {
    sql += ' AND ta.port = ? ';
    param.push(port);
  }
  if (creator && creator != '0') {
    sql += ' AND ta.creator = ? ';
    param.push(creator);
  }
  if (user && user != '0') {
    sql += ' AND ta.user = ? ';
    param.push(user);
  }
  if (isPush == '1' || isPush == true || isPush == 'true') {
    sql += ' AND tk.cont > 0 ';
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getContMngrs = function(rowCount, pageIndex, userName, serv, servOpti, port, creator, user, isPush, callback) {
  var param = [];
  var sql = 'SELECT ta.cont, ta.serv, tb.servName, ta.servOpti, tc.`name` AS servOptiName, ta.`port`, td.portName, '+
    'tf.`name` AS user, tg.`name` AS creator, ta.labe, IF(th.cont >0, 1, 0) isPlat, IF(te.cont >0, 1, 0) isProv, '+
    'IF(tk.cont >0, 1, 0) isPush, IF(ti.cont >0, 1, 0) isVIP '+
    'FROM wm_cont AS ta LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv '+
    'LEFT JOIN wm_servOpti AS tc ON ta.servOpti = tc.servOpti LEFT JOIN wm_port AS td ON ta.`port` = td.`port` '+
    'LEFT JOIN wm_user AS tf ON ta.`user` = tf.`user` LEFT JOIN wm_user AS tg ON ta.creator = tg.`user` '+
    'LEFT JOIN wm_platProv AS te ON ta.cont = te.cont '+
    'AND DATEDIFF(NOW(),te.startTime) >= 0 AND DATEDIFF(NOW(),te.endTime) <= 0 AND te.checked = 1 '+
    'LEFT JOIN wm_platCont AS th ON ta.cont = th.cont '+
    'AND DATEDIFF(NOW(),th.startTime) >= 0 AND DATEDIFF(NOW(),th.endTime) <= 0 AND th.checked = 1 '+
    'LEFT JOIN wm_pushCont AS tk ON ta.cont = tk.cont '+
    'AND DATEDIFF(NOW(),tk.startTime) >= 0 AND DATEDIFF(NOW(),tk.endTime) <= 0 AND tk.checked = 1 '+
    'LEFT JOIN (SELECT ta.cont, tb.startTime FROM wm_VIPcont AS ta '+
    'INNER JOIN wm_VIP AS tb ON ta.memb = tb.memb '+
    'AND DATEDIFF(NOW(),tb.startTime) >= 0 AND DATEDIFF(NOW(),tb.endTime) <= 0 '+
    'AND tb.checked = 1 ) AS ti ON ta.cont = ti.cont '+
    'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tj '+
    'ON (ta.comp = tj.comp AND tj.comp > 0) OR ta.creator = tj.`user` WHERE ta.enab = 1 ';
  param.push(userName, userName);
  if (serv && serv != '0') {
    sql += ' AND ta.serv = ? ';
    param.push(serv);
  }
  if (servOpti && servOpti != '0') {
    sql += ' AND ta.servOpti = ? ';
    param.push(servOpti);
  }
  if (port && port != '0') {
    sql += ' AND ta.port = ? ';
    param.push(port);
  }
  if (creator && creator != '0') {
    sql += ' AND ta.creator = ? ';
    param.push(creator);
  }
  if (user && user != '0') {
    sql += ' AND ta.user = ? ';
    param.push(user);
  }
  if (isPush == '1' || isPush == true || isPush == 'true') {
    sql += ' AND tk.cont > 0 ';
  }
  sql += 'ORDER BY ISNULL(th.cont), ISNULL(ti.cont), th.startTime, ti.startTime ';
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
module.exports.getContMngr = function(userName, cont, callback) {
  mysql_query('SELECT ta.cont, ta.serv, tb.servName, ta.servOpti, tc.`name` AS servOptiName, ta.`port`, td.portName, '+
    'tf.`name` AS user, tg.`name` AS creator, ta.labe, IF(th.cont >0, 1, 0) isPlat, IF(te.cont >0, 1, 0) isProv, '+
    'IF(tk.cont >0, 1, 0) isPush, IF(ti.cont >0, 1, 0) isVIP, '+
    'ta.user AS userId, ta.creator AS creatorId '+
    'FROM wm_cont AS ta LEFT JOIN wm_serv AS tb ON ta.serv = tb.serv '+
    'LEFT JOIN wm_servOpti AS tc ON ta.servOpti = tc.servOpti LEFT JOIN wm_port AS td ON ta.`port` = td.`port` '+
    'LEFT JOIN wm_user AS tf ON ta.`user` = tf.`user` LEFT JOIN wm_user AS tg ON ta.creator = tg.`user` '+
    'LEFT JOIN wm_platProv AS te ON ta.cont = te.cont '+
    'AND DATEDIFF(NOW(),te.startTime) >= 0 AND DATEDIFF(NOW(),te.endTime) <= 0 AND te.checked = 1 '+
    'LEFT JOIN wm_platCont AS th ON ta.cont = th.cont '+
    'AND DATEDIFF(NOW(),th.startTime) >= 0 AND DATEDIFF(NOW(),th.endTime) <= 0 AND th.checked = 1 '+
    'LEFT JOIN wm_pushCont AS tk ON ta.cont = tk.cont '+
    'AND DATEDIFF(NOW(),tk.startTime) >= 0 AND DATEDIFF(NOW(),tk.endTime) <= 0 AND tk.checked = 1 '+
    'LEFT JOIN (SELECT ta.cont, tb.startTime FROM wm_VIPcont AS ta '+
    'INNER JOIN wm_VIP AS tb ON ta.memb = tb.memb '+
    'AND DATEDIFF(NOW(),tb.startTime) >= 0 AND DATEDIFF(NOW(),tb.endTime) <= 0 '+
    'AND tb.checked = 1 ) AS ti ON ta.cont = ti.cont '+
    'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tj '+
    'ON (ta.comp = tj.comp AND tj.comp > 0) OR ta.creator = tj.`user` WHERE ta.enab = 1 AND ta.cont = ? LIMIT 1;',
    [userName, userName, cont], callback);
};

//验证存在性
module.exports.existsContMngr = function(userName, cont, callback) {
  mysql_query('SELECT CASE WHEN ISNULL(ti.cont) THEN 0 ELSE 1 END AS isVIP '+
    'FROM wm_cont AS ta '+
    'LEFT JOIN (SELECT ta.cont, tb.startTime FROM wm_VIPcont AS ta '+
    'INNER JOIN wm_VIP AS tb ON ta.memb = tb.memb '+
    'AND DATEDIFF(NOW(),tb.startTime) >= 0 AND DATEDIFF(NOW(),tb.endTime) <= 0 '+
    'AND tb.checked = 1 ) AS ti ON ta.cont = ti.cont '+
    'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tj '+
    'ON (ta.comp = tj.comp AND tj.comp > 0) OR ta.creator = tj.`user` '+
    'WHERE ta.enab = 1 AND ta.cont = ? LIMIT 1;',
    [userName, userName, cont], callback);
};

//获取会员ID
module.exports.getVIPid = function(userName, callback) {
  mysql_query('SELECT ta.memb, COUNT(tc.memb) AS usedCount, ta.contCount FROM wm_VIP AS ta '+
    'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tb '+
    'ON (ta.comp = tb.comp AND tb.comp > 0)OR ta.`user` = tb.`user` '+
    'LEFT JOIN wm_VIPcont AS tc ON ta.memb = tc.memb WHERE '+
    'DATEDIFF(NOW(),ta.startTime) >= 0 AND DATEDIFF(NOW(),ta.endTime) <= 0 AND ta.checked = 1 GROUP BY tc.memb ;',
    [userName, userName], callback);
};

//获取会员平台展示
module.exports.getProvCount = function(userName, callback) {
  mysql_query('SELECT COUNT(ta.cont) AS provCount FROM wm_platProv AS ta '+
    'INNER JOIN (SELECT `user`, comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AS tb '+
    'ON (ta.comp = tb.comp AND tb.comp > 0)OR ta.`user` = tb.`user` '+
    'WHERE DATEDIFF(NOW(),ta.startTime) >= 0 AND DATEDIFF(NOW(),ta.endTime) <= 0 AND ta.checked = 1 ;',
    [userName, userName], callback);
};

//新建
module.exports.newContMngr = function(cont, memb, callback) {
  mysql_query('INSERT INTO wm_VIPcont (cont, memb) values (?, ?);',
    [cont, memb], callback);
};

//修改
module.exports.editContMngr = function(userName, cont, labe, callback) {
  mysql_query('UPDATE wm_cont SET labe = ? WHERE cont = ? '+
    'AND (creator = (SELECT `user` FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) '+
    'OR (comp = (SELECT comp FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) AND comp > 0 LIMIT 1)));',
    [labe, cont, userName, userName, userName, userName], callback);
};

