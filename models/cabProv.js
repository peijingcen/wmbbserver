'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getCabProvCount = function(servCons, serv, depaPort, callback) {
  var param = [];
  var sql = 'SELECT COUNT(ta.cabProv) AS totalRows ' +
    'FROM wm_cabProv ta LEFT JOIN wm_user tb ON ta.`user` = tb.`user` LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
    'WHERE DATEDIFF(NOW(),ta.startTime) >= 0 AND DATEDIFF(NOW(),ta.endTime) <= 0 AND ta.checked = 1 ';
  if (servCons && servCons != '0') {
    sql += ' AND ta.servCons = ? ';
    param.push(servCons);
  }
  if (serv && serv != '0') {
    sql += ' AND ta.serv = ? ';
    param.push(serv);
  }
  if (depaPort && depaPort != '0') {
    sql += ' AND ta.port = ? ';
    param.push(depaPort);
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getCabProvs = function(rowCount, pageIndex, servCons, serv, depaPort, callback) {
  var param = [];
  var sql = 'SELECT ta.cabProv, ta.`user`, tb.userAcco, tb.`name`, IFNULL(tc.compAlia,tb.compAlia) compAlia ' +
    'FROM wm_cabProv ta LEFT JOIN wm_user tb ON ta.`user` = tb.`user` LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
    'WHERE DATEDIFF(NOW(),ta.startTime) >= 0 AND DATEDIFF(NOW(),ta.endTime) <= 0 AND ta.checked = 1 ';
  if (servCons && servCons != '0') {
    sql += ' AND ta.servCons = ? ';
    param.push(servCons);
  }
  if (serv && serv != '0') {
    sql += ' AND ta.serv = ? ';
    param.push(serv);
  }
  if (depaPort && depaPort != '0') {
    sql += ' AND ta.port = ? ';
    param.push(depaPort);
  }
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