'use strict';

var mysql_query = require('../mysql/mysql_query');

//总行数
module.exports.gethiringCount = function(callback) {
  var param = [];
  var sql = 'SELECT COUNT(hiring) AS totalRows FROM wm_hiring;';
  mysql_query(sql, param, callback);
};

//列表
module.exports.gethirings = function(rowCount, pageIndex, callback) {
  var param = [];
  var sql = 'SELECT hiring, hiringName FROM wm_hiring ';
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
module.exports.gethiring = function(hiring, callback) {
  mysql_query('SELECT hiring, hiringName FROM wm_hiring WHERE hiring= ? LIMIT 1;', [hiring], callback);
};


//验证存在性
module.exports.existshiring = function(hiringName, callback) {
  mysql_query('SELECT 1 FROM wm_hiring WHERE hiringname = ?;', [hiringName], callback);
};

//新建
module.exports.newhiring = function(hiringName, callback) {
  mysql_query('INSERT INTO wm_hiring (hiringname) VALUES (?);', [hiringName], callback);
};

//修改
module.exports.edithiring = function(hiring, hiringName, callback) {
  mysql_query('UPDATE wm_hiring SET hiringname=? WHERE hiring=?;', [hiringName, hiring], callback);
};