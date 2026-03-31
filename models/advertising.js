'use strict';

var mysql_query = require('../mysql/mysql_query');

//列表行数
module.exports.getadvertisingCount = function(callback) {
  var param = [];
  var sql = 'SELECT COUNT(advertising) AS totalRows FROM wm_advertising; ';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getadvertisings = function(rowCount, pageIndex, callback) {
  var param = [];
  var sql = 'SELECT advertising, content, url FROM wm_advertising WHERE enable = 1 ';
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

