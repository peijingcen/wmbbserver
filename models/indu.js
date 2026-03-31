'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.getInduCount = function(callback) {
  var param = [];
  var sql = 'SELECT COUNT(indu) AS totalRows FROM wm_indu;';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getIndus = function(rowCount, pageIndex, callback) {
  var param = [];
  var sql = 'SELECT indu, `name` AS induName FROM wm_indu ';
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
module.exports.getIndu = function(indu, callback) {
  mysql_query('SELECT indu, `name` AS induName FROM wm_indu WHERE indu= ? LIMIT 1;', [indu], callback);
};


//验证存在性
module.exports.existsIndu = function(induName, callback) {
  mysql_query('SELECT 1 FROM wm_indu WHERE `name` = ?;', [induName], callback);
};

//新建
module.exports.newIndu = function(induName, callback) {
  mysql_query('INSERT INTO wm_indu (`name`) VALUES (?);', [induName], callback);
};

//修改
module.exports.editIndu = function(indu, induName, callback) {
  mysql_query('UPDATE wm_indu SET `name`=? WHERE indu=?;', [induName, indu], callback);
};