'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getwarningCount = function(callback) {
  var param = [];
  var sql = 'SELECT COUNT(warning) AS totalRows FROM wm_warning;';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getwarnings = function(rowCount, pageIndex, callback) {
  var param = [];
  var sql = 'SELECT ta.warning, ta.comp, ta.reason, ta.date, ta.source, ta.enable ' +
    'FROM wm_warning ta ' +
    'WHERE ta.enable = 1 ';

  if (rowCount && rowCount != 0) {
    sql += 'limit ?, ? ';
    if (!pageIndex) {
      pageIndex = 1;
    }
    param.push((pageIndex - 1) * rowCount);
    param.push(parseInt(rowCount));
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//详情
module.exports.getwarning = function(warning, callback) {
  mysql_query('SELECT ta.warning, ta.comp, ta.reason, ta.date, ta.source, ta.enable ' +
    'FROM wm_warning ta ' +
    'WHERE warning= ? LIMIT 1;',
    [warning], callback);
};
